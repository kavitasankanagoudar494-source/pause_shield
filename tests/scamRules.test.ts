import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  EMPTY_ANSWERS,
  MONEY_SENT_CHECKLIST,
  NEVER_SAFE_NOTE,
  POLICE_VS_SCAMMER_ROWS,
  SAFE_HANGUP_LINE,
  SAMPLE_SCAM_DEMO,
  SPOT_THE_SCAM_QUIZ,
  buildPoliceComplaintSummary,
  buildSummaryFilename,
  evaluateRuleBasedAssessment,
  formatAssessmentForSpeech,
  sanitizeAssessmentResult,
  validateAssessmentInput,
  validateEvidenceInput,
} from "../src/shared/scamRules.ts";

describe("validateAssessmentInput", () => {
  it("rejects completely empty input", () => {
    const res = validateAssessmentInput({
      answers: { ...EMPTY_ANSWERS },
      callerText: "   ",
    });
    assert.equal(res.ok, false);
  });

  it("rejects invalid answer values", () => {
    const res = validateAssessmentInput({
      answers: { ...EMPTY_ANSWERS, claimsPolice: "maybe" },
      callerText: "",
    });
    assert.equal(res.ok, false);
  });

  it("rejects callerText longer than 2000 characters", () => {
    const res = validateAssessmentInput({
      answers: { ...EMPTY_ANSWERS, claimsPolice: "yes" },
      callerText: "a".repeat(2001),
    });
    assert.equal(res.ok, false);
  });

  it("accepts valid answers and strips control characters", () => {
    const res = validateAssessmentInput({
      answers: { ...EMPTY_ANSWERS, claimsPolice: "yes", asksMoneyOrOtp: "no" },
      callerText: "CBI officer\u0000 on video call",
    });
    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.data.callerText, "CBI officer on video call");
    }
  });
});

describe("evaluateRuleBasedAssessment", () => {
  it("returns VERY HIGH RISK when caller asks for money/OTP or threatens arrest with police claim", () => {
    const res = evaluateRuleBasedAssessment(
      {
        claimsPolice: "yes",
        threatensArrest: "yes",
        asksSecret: "yes",
        asksStayOnCall: "yes",
        asksMoneyOrOtp: "yes",
      },
      ""
    );
    assert.equal(res.riskLevel, "VERY HIGH RISK");
    assert.equal(res.actions.length, 3);
    assert.equal(res.source, "rule_based");
    assert.equal(res.neverSafeNote, NEVER_SAFE_NOTE);
  });

  it("detects scam keywords in callerText even if checklist answers are null", () => {
    const res = evaluateRuleBasedAssessment(
      { ...EMPTY_ANSWERS },
      "FedEx parcel with drugs, CBI digital arrest warrant, transfer via UPI"
    );
    assert.equal(res.riskLevel, "VERY HIGH RISK");
    assert.ok(res.warningSigns.length >= 2);
  });

  it("never says a call is definitely safe even when all answers are NO", () => {
    const res = evaluateRuleBasedAssessment(
      {
        claimsPolice: "no",
        threatensArrest: "no",
        asksSecret: "no",
        asksStayOnCall: "no",
        asksMoneyOrOtp: "no",
      },
      ""
    );
    assert.equal(res.riskLevel, "BE CAREFUL — STAY ALERT");
    const headlineAndWarnings = `${res.headline} ${res.warningSigns.join(" ")}`.toLowerCase();
    assert.equal(headlineAndWarnings.includes("definitely safe"), false);
    assert.equal(headlineAndWarnings.includes("100% safe"), false);
    assert.ok(res.neverSafeNote.includes("No tool can say a call is definitely safe"));
  });

  it("sanitizes unsafe AI claims if returned", () => {
    const sanitized = sanitizeAssessmentResult({
      riskLevel: "BE CAREFUL — STAY ALERT",
      headline: "This call is definitely safe for you.",
      warningSigns: ["Everything looks 100% safe."],
      actions: ["Stay calm.", "Verify independently.", "Call 1930 if worried."],
      neverSafeNote: "override",
      source: "ai",
    });
    assert.equal(sanitized.headline.toLowerCase().includes("definitely safe"), false);
    assert.equal(sanitized.warningSigns[0].toLowerCase().includes("100% safe"), false);
    assert.equal(sanitized.neverSafeNote, NEVER_SAFE_NOTE);
  });
});

describe("Evidence for Police validation and summary", () => {
  it("rejects empty evidence form", () => {
    const res = validateEvidenceInput({
      callerNumber: "",
      internationalNumber: "",
      dateTime: "",
      whatWasSaid: "",
      paymentOrLink: "",
    });
    assert.equal(res.ok, false);
  });

  it("rejects non-digit characters or numbers shorter/longer than 10 digits in callerNumber", () => {
    const nonDigits = validateEvidenceInput({
      callerNumber: "+91 9876543210",
      dateTime: "",
      whatWasSaid: "",
      paymentOrLink: "",
    });
    assert.equal(nonDigits.ok, false);

    const tooShort = validateEvidenceInput({
      callerNumber: "987654",
      dateTime: "",
      whatWasSaid: "",
      paymentOrLink: "",
    });
    assert.equal(tooShort.ok, false);
    if (!tooShort.ok) {
      assert.ok(tooShort.error.includes("6 of 10 digits"));
    }

    const tooLong = validateEvidenceInput({
      callerNumber: "98765432101",
      dateTime: "",
      whatWasSaid: "",
      paymentOrLink: "",
    });
    assert.equal(tooLong.ok, false);
  });

  it("accepts a 10-digit Indian number and optional international number", () => {
    const valid = validateEvidenceInput({
      callerNumber: "9876543210",
      internationalNumber: "+44 7700 900077",
      dateTime: "",
      whatWasSaid: "",
      paymentOrLink: "",
    });
    assert.equal(valid.ok, true);

    const intlOnly = validateEvidenceInput({
      callerNumber: "",
      internationalNumber: "+1 415 555 0199",
      dateTime: "",
      whatWasSaid: "",
      paymentOrLink: "",
    });
    assert.equal(intlOnly.ok, true);

    const invalidIntl = validateEvidenceInput({
      callerNumber: "",
      internationalNumber: "call me <script>",
      dateTime: "",
      whatWasSaid: "",
      paymentOrLink: "",
    });
    assert.equal(invalidIntl.ok, false);
  });

  it("puts Caller's Mobile Number first and includes international number, spoof warning, and Sanchar Saathi Chakshu", () => {
    const summary = buildPoliceComplaintSummary({
      callerNumber: "9876543210",
      internationalNumber: "+44 7700 900077",
      dateTime: "04 Dec 2026, 2:15 PM",
      whatWasSaid: "Claimed to be CBI officer and asked for Rs 50,000.",
      paymentOrLink: "scammer@upi",
    });

    const callerLineIndex = summary.indexOf("Caller's Mobile Number: 9876543210");
    const intlLineIndex = summary.indexOf("Other / International Number: +44 7700 900077");
    const dateLineIndex = summary.indexOf("Date and Time of Call:");
    assert.ok(callerLineIndex !== -1);
    assert.ok(intlLineIndex !== -1);
    assert.ok(dateLineIndex !== -1);
    assert.ok(callerLineIndex < intlLineIndex);
    assert.ok(intlLineIndex < dateLineIndex);
    assert.ok(summary.includes("spoofed or fake"));
    assert.ok(summary.includes("do not call this number back"));
    assert.ok(summary.includes("Sanchar Saathi (Chakshu)"));
    assert.ok(summary.includes("1930"));
    assert.ok(summary.includes("cybercrime.gov.in"));
    assert.ok(summary.includes("screenshots"));
  });
});

describe("Upgraded Pause Shield features", () => {
  it("provides a safe hang-up line and valid sample scam demo", () => {
    assert.ok(SAFE_HANGUP_LINE.includes("hanging up"));
    const demoValidation = validateAssessmentInput(SAMPLE_SCAM_DEMO);
    assert.equal(demoValidation.ok, true);
    const demoResult = evaluateRuleBasedAssessment(
      SAMPLE_SCAM_DEMO.answers,
      SAMPLE_SCAM_DEMO.callerText
    );
    assert.equal(demoResult.riskLevel, "VERY HIGH RISK");
  });

  it("includes all 4 money-already-sent steps and police vs scammer comparison", () => {
    const combined = MONEY_SENT_CHECKLIST.map((s) => `${s.title} ${s.detail}`).join(" ");
    assert.equal(MONEY_SENT_CHECKLIST.length, 4);
    assert.ok(combined.includes("1930"));
    assert.ok(combined.toLowerCase().includes("bank"));
    assert.ok(combined.toLowerCase().includes("screenshots"));
    assert.ok(combined.includes("cybercrime.gov.in"));
    assert.ok(POLICE_VS_SCAMMER_ROWS.length >= 4);
  });

  it("provides a 5-question Spot the Scam quiz that never calls a call safe", () => {
    assert.equal(SPOT_THE_SCAM_QUIZ.length, 5);
    for (const q of SPOT_THE_SCAM_QUIZ) {
      assert.equal(q.options.length, 2);
      assert.ok(q.correctIndex === 0 || q.correctIndex === 1);
      assert.equal(q.explanation.toLowerCase().includes("definitely safe"), false);
    }
  });

  it("formats assessment advice for read-aloud and generates a safe .txt filename", () => {
    const res = evaluateRuleBasedAssessment(SAMPLE_SCAM_DEMO.answers, SAMPLE_SCAM_DEMO.callerText);
    const spoken = formatAssessmentForSpeech(res);
    assert.ok(spoken.includes("VERY HIGH RISK"));
    assert.ok(spoken.includes("Step 1:"));
    assert.ok(spoken.includes(NEVER_SAFE_NOTE));

    const filename = buildSummaryFilename(new Date(2026, 11, 4));
    assert.equal(filename, "pause-shield-complaint-2026-12-04.txt");
  });
});
