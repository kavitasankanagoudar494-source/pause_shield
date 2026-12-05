export type AnswerChoice = "yes" | "no" | null;

export interface ScamAnswers {
  claimsPolice: AnswerChoice;
  threatensArrest: AnswerChoice;
  asksSecret: AnswerChoice;
  asksStayOnCall: AnswerChoice;
  asksMoneyOrOtp: AnswerChoice;
}

export type RiskLevel =
  | "VERY HIGH RISK"
  | "HIGH RISK"
  | "BE CAREFUL — STAY ALERT";

export interface AssessmentResult {
  riskLevel: RiskLevel;
  headline: string;
  warningSigns: string[];
  actions: [string, string, string];
  neverSafeNote: string;
  source: "ai" | "rule_based";
}

export interface QuestionDefinition {
  id: keyof ScamAnswers;
  label: string;
  helper: string;
}

export const CHECKLIST_QUESTIONS: QuestionDefinition[] = [
  {
    id: "claimsPolice",
    label: "1. Do they claim to be police, CBI, customs, or a court?",
    helper: "Or say they are from cyber crime, RBI, TRAI, or a courier company.",
  },
  {
    id: "threatensArrest",
    label: "2. Do they threaten arrest or say you are under 'digital arrest'?",
    helper: "They may mention an arrest warrant, illegal parcel, or court case.",
  },
  {
    id: "asksSecret",
    label: "3. Do they ask you to keep this call secret?",
    helper: "For example: 'Don't tell your family, children, or bank.'",
  },
  {
    id: "asksStayOnCall",
    label: "4. Do they ask you to stay on the call and not hang up?",
    helper: "They may demand you keep your camera on or stay on WhatsApp/Skype.",
  },
  {
    id: "asksMoneyOrOtp",
    label: "5. Do they ask for money, an OTP, or bank details?",
    helper: "Or ask you to move money for 'verification' or share Aadhaar/PAN.",
  },
];

export const EMPTY_ANSWERS: ScamAnswers = {
  claimsPolice: null,
  threatensArrest: null,
  asksSecret: null,
  asksStayOnCall: null,
  asksMoneyOrOtp: null,
};

export const NEVER_SAFE_NOTE =
  "Important: No tool can say a call is definitely safe. Real police, CBI, or courts never arrest anyone on a phone or video call, and never ask for money, OTPs, or secrecy.";

export const MAX_CALLER_TEXT_LENGTH = 2000;

export interface ValidatedAssessmentInput {
  answers: ScamAnswers;
  callerText: string;
}

export function sanitizePlainText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") {
    return "";
  }
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLength);
}

function normalizeChoice(value: unknown): AnswerChoice | "invalid" {
  if (value === "yes" || value === "no" || value === null || value === undefined) {
    return value ?? null;
  }
  return "invalid";
}

export function validateAssessmentInput(
  payload: unknown
): { ok: true; data: ValidatedAssessmentInput } | { ok: false; error: string } {
  if (!payload || typeof payload !== "object") {
    return { ok: false, error: "Please answer at least one question or type what the caller said." };
  }

  const record = payload as Record<string, unknown>;
  const rawAnswers = record.answers;
  if (!rawAnswers || typeof rawAnswers !== "object") {
    return { ok: false, error: "Please answer the Yes/No questions above." };
  }

  const ansObj = rawAnswers as Record<string, unknown>;
  const keys: Array<keyof ScamAnswers> = [
    "claimsPolice",
    "threatensArrest",
    "asksSecret",
    "asksStayOnCall",
    "asksMoneyOrOtp",
  ];

  const answers: ScamAnswers = { ...EMPTY_ANSWERS };
  for (const key of keys) {
    const normalized = normalizeChoice(ansObj[key]);
    if (normalized === "invalid") {
      return { ok: false, error: "Each question must be Yes, No, or unanswered." };
    }
    answers[key] = normalized;
  }

  if (
    record.callerText !== undefined &&
    record.callerText !== null &&
    typeof record.callerText !== "string"
  ) {
    return { ok: false, error: "Caller message must be plain text." };
  }

  if (typeof record.callerText === "string" && record.callerText.trim().length > MAX_CALLER_TEXT_LENGTH) {
    return {
      ok: false,
      error: `Please keep what the caller said under ${MAX_CALLER_TEXT_LENGTH} characters.`,
    };
  }

  const callerText = sanitizePlainText(record.callerText ?? "", MAX_CALLER_TEXT_LENGTH);

  const hasAnyAnswer = keys.some((k) => answers[k] !== null);
  if (!hasAnyAnswer && callerText.length === 0) {
    return {
      ok: false,
      error: "Please tap Yes or No on at least one question, or paste what the caller said.",
    };
  }

  return { ok: true, data: { answers, callerText } };
}

const SCAM_PHRASE_PATTERNS: Array<{ pattern: RegExp; warning: string }> = [
  {
    pattern: /\b(digital\s*arrest|house\s*arrest|virtual\s*custody)\b/i,
    warning: "Uses the fake 'digital arrest' threat — Indian law has no such thing.",
  },
  {
    pattern: /\b(cbi|police|ncb|enforcement\s*directorate|customs|narcotics|crime\s*branch|supreme\s*court|high\s*court)\b/i,
    warning: "Claims to be police, CBI, customs, or court staff over the phone.",
  },
  {
    pattern: /\b(warrant|fir|arrest|money\s*laundering|drugs|parcel|fedex|dhl)\b/i,
    warning: "Mentions an urgent warrant, parcel, or criminal case to make you panic.",
  },
  {
    pattern: /\b(secret|don'?t\s*tell|do\s*not\s*tell|nobody|keep\s*this\s*confidential)\b/i,
    warning: "Pushes you to hide the call from family so no one can warn you.",
  },
  {
    pattern: /\b(stay\s*on\s*(the\s*)?(call|line|video)|don'?t\s*hang\s*up|do\s*not\s*disconnect|camera\s*on|skype|zoom)\b/i,
    warning: "Tries to keep you trapped on the call so you cannot verify with others.",
  },
  {
    pattern: /\b(upi|otp|bank|transfer|pay|fine|bail|verification\s*amount|rbi|freeze|aadhaar|pan)\b/i,
    warning: "Asks for money, OTP, bank details, or ID verification.",
  },
];

const UNSAFE_SAFE_CLAIM_REGEX =
  /\b(definitely\s+safe|100%\s+safe|completely\s+safe|totally\s+safe|guaranteed\s+safe|not\s+a\s+scam|no\s+risk|zero\s+risk)\b/i;

export function sanitizeAssessmentResult(result: AssessmentResult): AssessmentResult {
  const safeHeadline = UNSAFE_SAFE_CLAIM_REGEX.test(result.headline)
    ? "Stay alert — never share money, OTP, or secrecy on an unexpected call."
    : result.headline;

  const safeWarnings = result.warningSigns
    .map((item) =>
      UNSAFE_SAFE_CLAIM_REGEX.test(item)
        ? "Always verify unexpected calls independently using an official number."
        : item
    )
    .filter((item) => item.trim().length > 0);

  return {
    ...result,
    headline: safeHeadline,
    warningSigns:
      safeWarnings.length > 0
        ? safeWarnings
        : ["Real police or government officers never demand secrecy or money over a call."],
    neverSafeNote: NEVER_SAFE_NOTE,
  };
}

export function evaluateRuleBasedAssessment(
  answers: ScamAnswers,
  callerText: string
): AssessmentResult {
  const warnings: string[] = [];

  if (answers.claimsPolice === "yes") {
    warnings.push("Caller claims to be police, CBI, customs, or another authority.");
  }
  if (answers.threatensArrest === "yes") {
    warnings.push("Caller threatens arrest, a warrant, or 'digital arrest'.");
  }
  if (answers.asksSecret === "yes") {
    warnings.push("Caller tells you to keep the call secret from your family.");
  }
  if (answers.asksStayOnCall === "yes") {
    warnings.push("Caller pressures you not to hang up or leave the video/phone call.");
  }
  if (answers.asksMoneyOrOtp === "yes") {
    warnings.push("Caller asks for money, an OTP, bank details, or ID documents.");
  }

  let textHits = 0;
  for (const rule of SCAM_PHRASE_PATTERNS) {
    if (rule.pattern.test(callerText)) {
      textHits += 1;
      if (!warnings.includes(rule.warning)) {
        warnings.push(rule.warning);
      }
    }
  }

  const yesCount = [
    answers.claimsPolice,
    answers.threatensArrest,
    answers.asksSecret,
    answers.asksStayOnCall,
    answers.asksMoneyOrOtp,
  ].filter((v) => v === "yes").length;

  let riskLevel: RiskLevel;
  let headline: string;
  let actions: [string, string, string];

  const hasSevereTrap =
    answers.asksMoneyOrOtp === "yes" ||
    yesCount >= 3 ||
    (answers.threatensArrest === "yes" &&
      (answers.claimsPolice === "yes" ||
        answers.asksSecret === "yes" ||
        answers.asksStayOnCall === "yes")) ||
    (yesCount >= 1 && textHits >= 2) ||
    textHits >= 3;

  if (hasSevereTrap) {
    riskLevel = "VERY HIGH RISK";
    headline = "This matches a fake 'digital arrest' scam. Hang up right now.";
    actions = [
      "Cut the call immediately. Do not send money, share any OTP, or show your ID.",
      "Call a trusted family member right away using the button below.",
      "Call 1930 or report on cybercrime.gov.in if you shared any details or money.",
    ];
  } else if (yesCount >= 1 || textHits >= 1) {
    riskLevel = "HIGH RISK";
    headline = "Strong warning signs of a scam call. Stop and hang up now.";
    actions = [
      "Hang up the call. Real police or courts do not conduct inquiries over phone or video.",
      "Talk to a family member before doing anything the caller asked.",
      "Call 1930 if they keep calling or asked for money or bank details.",
    ];
  } else {
    riskLevel = "BE CAREFUL — STAY ALERT";
    headline = "No clear scam signs were marked, but stay careful and do not rush.";
    warnings.push(
      "Even without these signs, unexpected callers asking for urgency or personal details cannot be verified over the phone."
    );
    actions = [
      "Never transfer money, share an OTP, or share bank details on an unexpected call.",
      "Ask a family member to check the caller's claim with you before replying.",
      "If anything feels wrong or threatening, hang up and call 1930.",
    ];
  }

  return sanitizeAssessmentResult({
    riskLevel,
    headline,
    warningSigns: warnings.slice(0, 5),
    actions,
    neverSafeNote: NEVER_SAFE_NOTE,
    source: "rule_based",
  });
}

export interface EvidenceInput {
  callerNumber: string;
  internationalNumber?: string;
  dateTime: string;
  whatWasSaid: string;
  paymentOrLink: string;
}

export function validateEvidenceInput(
  input: EvidenceInput
): { ok: true; data: EvidenceInput } | { ok: false; error: string } {
  const callerNumber = sanitizePlainText(input.callerNumber, 40);
  const internationalNumber = sanitizePlainText(input.internationalNumber ?? "", 40);
  const dateTime = sanitizePlainText(input.dateTime, 80);
  const whatWasSaid = sanitizePlainText(input.whatWasSaid, MAX_CALLER_TEXT_LENGTH);
  const paymentOrLink = sanitizePlainText(input.paymentOrLink, 300);

  if (!callerNumber && !internationalNumber && !whatWasSaid && !paymentOrLink) {
    return {
      ok: false,
      error: "Please enter at least the caller's number or what was said.",
    };
  }

  if (callerNumber) {
    if (!/^\d+$/.test(callerNumber)) {
      return {
        ok: false,
        error: "Caller's mobile number must contain digits only (0–9). Use the field below for international numbers.",
      };
    }
    if (callerNumber.length > 10) {
      return {
        ok: false,
        error: "Caller's mobile number cannot be more than 10 digits.",
      };
    }
    if (callerNumber.length < 10) {
      return {
        ok: false,
        error: `Caller's mobile number is too short (${callerNumber.length} of 10 digits). Please enter all 10 digits.`,
      };
    }
  }

  if (internationalNumber) {
    const digitsOnly = internationalNumber.replace(/\D/g, "");
    if (digitsOnly.length < 4) {
      return {
        ok: false,
        error: "Please enter a valid other or international number (at least 4 digits).",
      };
    }
    if (!/^[+\d\s\-().]+$/.test(internationalNumber)) {
      return {
        ok: false,
        error: "Other or international number can only contain digits, +, spaces, and dashes.",
      };
    }
  }

  return {
    ok: true,
    data: {
      callerNumber,
      internationalNumber,
      dateTime,
      whatWasSaid,
      paymentOrLink,
    },
  };
}

export function buildPoliceComplaintSummary(input: EvidenceInput): string {
  const callerNum = input.callerNumber.trim() || "Not provided";
  const intlNum = (input.internationalNumber ?? "").trim();
  const when = input.dateTime.trim() || "Not noted";
  const said = input.whatWasSaid.trim() || "Not noted";
  const paymentOrLink = input.paymentOrLink.trim() || "None shared / Not noted";

  const lines = [
    "CYBER SCAM / SUSPECTED 'DIGITAL ARREST' COMPLAINT SUMMARY",
    "----------------------------------------------------------",
    `Caller's Mobile Number: ${callerNum}`,
  ];

  if (intlNum) {
    lines.push(`Other / International Number: ${intlNum}`);
  }

  lines.push(
    "(Note: Caller ID numbers can be spoofed or fake — do not call this number back.)",
    `Date and Time of Call: ${when}`,
    `What the Caller Said: ${said}`,
    `UPI ID / Bank Account / Link Given: ${paymentOrLink}`,
    "",
    "Next Steps for Complainant:",
    "1. Call National Cyber Crime Helpline: 1930",
    "2. Report incident online: https://cybercrime.gov.in",
    "3. Report the scam caller number on Sanchar Saathi (Chakshu): https://sancharsaathi.gov.in/sfc/",
    "4. Keep screenshots of messages/UPI IDs/links and your phone call logs."
  );

  return lines.join("\n");
}
