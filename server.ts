import "dotenv/config";
import express from "express";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import {
  CHECKLIST_QUESTIONS,
  NEVER_SAFE_NOTE,
  evaluateRuleBasedAssessment,
  sanitizeAssessmentResult,
  validateAssessmentInput,
  type AssessmentResult,
  type RiskLevel,
  type ScamAnswers,
} from "./src/shared/scamRules.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const GEMINI_TIMEOUT_MS = 12000;

function formatAnswersForPrompt(answers: ScamAnswers): string {
  return CHECKLIST_QUESTIONS.map((q) => {
    const val = answers[q.id];
    const label = val === "yes" ? "YES" : val === "no" ? "NO" : "Not answered";
    return `- ${q.label} -> ${label}`;
  }).join("\n");
}

function normalizeRiskLevel(raw: unknown, fallback: RiskLevel): RiskLevel {
  if (raw === "VERY HIGH RISK" || raw === "HIGH RISK" || raw === "BE CAREFUL — STAY ALERT") {
    return raw;
  }
  return fallback;
}

async function assessWithGemini(
  answers: ScamAnswers,
  callerText: string,
  ruleFallback: AssessmentResult
): Promise<AssessmentResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return ruleFallback;
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });

  const prompt = [
    "Analyze this phone/video call checklist and optional caller message for signs of a 'digital arrest' or fake police/CBI/customs/court scam.",
    "",
    "Checklist answers:",
    formatAnswersForPrompt(answers),
    "",
    "What the caller said (optional):",
    callerText ? callerText : "(Nothing pasted or typed)",
  ].join("\n");

  const systemInstruction = [
    "You are helping a frightened, non-technical or elderly person in India decide whether a call is a 'digital arrest' or fake police/CBI/customs scam.",
    "Write in very simple, calm, plain English with short sentences.",
    "CRITICAL SAFETY RULES:",
    "1. NEVER say or imply that a call is 'safe', 'definitely safe', '100% safe', or 'not a scam'.",
    "2. Choose riskLevel strictly from: 'VERY HIGH RISK', 'HIGH RISK', or 'BE CAREFUL — STAY ALERT'.",
    "3. If any answer is YES to threatening arrest, asking for secrecy, asking to stay on the call, or asking for money/OTP/bank details, riskLevel MUST be 'HIGH RISK' or 'VERY HIGH RISK'.",
    "4. Provide 2 to 4 short warningSigns explaining the red flags in plain words.",
    "5. Provide exactly 3 short, direct actions (each 1 sentence). Always advise hanging up if threatened, checking with family, and calling 1930 or cybercrime.gov.in if money/details are at risk.",
    "6. Never store, repeat unnecessary sensitive numbers, or give legal jargon.",
  ].join(" ");

  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error("Gemini request timed out")), GEMINI_TIMEOUT_MS);
  });

  const apiPromise = ai.models.generateContent({
    model: "gemini-4-hydrogen",
    contents: prompt,
    config: {
      systemInstruction,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          riskLevel: {
            type: Type.STRING,
            description: "One of: VERY HIGH RISK, HIGH RISK, BE CAREFUL — STAY ALERT",
          },
          headline: {
            type: Type.STRING,
            description: "One calm, clear 1-sentence summary for the caller.",
          },
          warningSigns: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "2 to 4 short warning signs in simple English.",
          },
          actions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Exactly 3 short action steps.",
          },
        },
        required: ["riskLevel", "headline", "warningSigns", "actions"],
      },
    },
  });

  const response = await Promise.race([apiPromise, timeoutPromise]);
  const rawText = (response.text ?? "").trim();
  if (!rawText) {
    return ruleFallback;
  }

  const parsed = JSON.parse(rawText) as Record<string, unknown>;
  const riskLevel = normalizeRiskLevel(parsed.riskLevel, ruleFallback.riskLevel);

  // Never downgrade a rule-based VERY HIGH RISK or HIGH RISK down to BE CAREFUL
  const severityRank: Record<RiskLevel, number> = {
    "BE CAREFUL — STAY ALERT": 1,
    "HIGH RISK": 2,
    "VERY HIGH RISK": 3,
  };
  const finalRiskLevel =
    severityRank[ruleFallback.riskLevel] > severityRank[riskLevel]
      ? ruleFallback.riskLevel
      : riskLevel;

  const headline =
    typeof parsed.headline === "string" && parsed.headline.trim().length > 0
      ? parsed.headline.trim().slice(0, 220)
      : ruleFallback.headline;

  const warningSigns = Array.isArray(parsed.warningSigns)
    ? parsed.warningSigns
        .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
        .map((item) => item.trim().slice(0, 220))
        .slice(0, 5)
    : ruleFallback.warningSigns;

  const parsedActions = Array.isArray(parsed.actions)
    ? parsed.actions
        .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
        .map((item) => item.trim().slice(0, 220))
    : [];

  const actions: [string, string, string] =
    parsedActions.length >= 3
      ? [parsedActions[0], parsedActions[1], parsedActions[2]]
      : ruleFallback.actions;

  return sanitizeAssessmentResult({
    riskLevel: finalRiskLevel,
    headline,
    warningSigns: warningSigns.length > 0 ? warningSigns : ruleFallback.warningSigns,
    actions,
    neverSafeNote: NEVER_SAFE_NOTE,
    source: "ai",
  });
}

async function startServer() {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "16kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  // Stateless assessment endpoint — no personal data is logged or persisted.
  app.post("/api/assess", async (req, res) => {
    const validation = validateAssessmentInput(req.body);
    if (!validation.ok) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const { answers, callerText } = validation.data;
    const ruleFallback = evaluateRuleBasedAssessment(answers, callerText);

    try {
      const result = await assessWithGemini(answers, callerText, ruleFallback);
      res.json(result);
    } catch {
      // Seamless rule-based fallback if AI is unavailable or times out.
      res.json(ruleFallback);
    }
  });

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: { server: httpServer },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*path}", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Pause Shield server listening on port ${PORT}`);
  });
}

startServer();
