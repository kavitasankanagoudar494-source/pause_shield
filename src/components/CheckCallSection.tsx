import { useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  ExternalLink,
  FileText,
  PhoneCall,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  CHECKLIST_QUESTIONS,
  EMPTY_ANSWERS,
  MAX_CALLER_TEXT_LENGTH,
  evaluateRuleBasedAssessment,
  validateAssessmentInput,
  type AnswerChoice,
  type AssessmentResult,
  type ScamAnswers,
} from "../shared/scamRules";

interface CheckCallSectionProps {
  callerText: string;
  onCallerTextChange: (text: string) => void;
  onOpenFamilyAlert: () => void;
  onGoToEvidence: () => void;
}

export function CheckCallSection({
  callerText,
  onCallerTextChange,
  onOpenFamilyAlert,
  onGoToEvidence,
}: CheckCallSectionProps) {
  const [answers, setAnswers] = useState<ScamAnswers>(EMPTY_ANSWERS);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  function setAnswer(id: keyof ScamAnswers, value: AnswerChoice) {
    setErrorMessage(null);
    setAnswers((prev) => ({
      ...prev,
      [id]: prev[id] === value ? null : value,
    }));
  }

  function handleClearAll() {
    setAnswers(EMPTY_ANSWERS);
    onCallerTextChange("");
    setErrorMessage(null);
    setResult(null);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setErrorMessage(null);

    const validation = validateAssessmentInput({ answers, callerText });
    if (!validation.ok) {
      setErrorMessage(validation.error);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/assess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validation.data),
      });

      if (!response.ok) {
        const errBody = (await response.json().catch(() => null)) as { error?: string } | null;
        if (response.status === 400 && errBody?.error) {
          setErrorMessage(errBody.error);
          setIsLoading(false);
          return;
        }
        throw new Error("Server error");
      }

      const data = (await response.json()) as AssessmentResult;
      setResult(data);
    } catch {
      // Automatic rule-based fallback if network or AI request fails
      const fallback = evaluateRuleBasedAssessment(
        validation.data.answers,
        validation.data.callerText
      );
      setResult(fallback);
    } finally {
      setIsLoading(false);
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    }
  }

  const answeredCount = Object.values(answers).filter((v) => v !== null).length;

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-slate-300 bg-white p-5 sm:p-8 space-y-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-950 tracking-tight">
              Quick Call Check
            </h2>
            <p className="mt-1 text-base text-slate-700">
              Tap Yes or No for the questions that match your call.
            </p>
          </div>
          <span className="text-sm font-semibold text-slate-700 tabular-nums">
            {answeredCount} of {CHECKLIST_QUESTIONS.length} answered
          </span>
        </div>

        <div className="space-y-5">
          {CHECKLIST_QUESTIONS.map((question) => {
            const current = answers[question.id];
            return (
              <fieldset
                key={question.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5"
              >
                <legend className="text-lg sm:text-xl font-bold text-slate-950 leading-snug px-1">
                  {question.label}
                </legend>
                <p className="mt-1 text-base text-slate-700 px-1">{question.helper}</p>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    aria-pressed={current === "yes"}
                    onClick={() => setAnswer(question.id, "yes")}
                    className={`min-h-[56px] rounded-xl border-2 px-4 py-3 text-lg font-bold inline-flex items-center justify-center gap-2 transition-colors ${
                      current === "yes"
                        ? "border-red-800 bg-red-700 text-white"
                        : "border-slate-300 bg-white text-slate-950 hover:border-slate-500 hover:bg-slate-100"
                    }`}
                  >
                    {current === "yes" && <Check className="w-5 h-5 shrink-0" aria-hidden="true" />}
                    <span>YES</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={current === "no"}
                    onClick={() => setAnswer(question.id, "no")}
                    className={`min-h-[56px] rounded-xl border-2 px-4 py-3 text-lg font-bold inline-flex items-center justify-center gap-2 transition-colors ${
                      current === "no"
                        ? "border-slate-950 bg-slate-900 text-white"
                        : "border-slate-300 bg-white text-slate-950 hover:border-slate-500 hover:bg-slate-100"
                    }`}
                  >
                    {current === "no" && <Check className="w-5 h-5 shrink-0" aria-hidden="true" />}
                    <span>NO</span>
                  </button>
                </div>
              </fieldset>
            );
          })}
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-3 mb-2">
            <label
              htmlFor="caller-said-box"
              className="block text-lg font-bold text-slate-950"
            >
              What did the caller say? (Optional)
            </label>
            <span className="text-sm text-slate-600 tabular-nums">
              {callerText.length} / {MAX_CALLER_TEXT_LENGTH}
            </span>
          </div>
          <p id="caller-said-help" className="text-base text-slate-700 mb-3">
            You can paste a message or type a few words they told you. Do not enter your PIN or password.
          </p>
          <textarea
            id="caller-said-box"
            aria-describedby="caller-said-help"
            rows={3}
            maxLength={MAX_CALLER_TEXT_LENGTH}
            value={callerText}
            onChange={(e) => {
              setErrorMessage(null);
              onCallerTextChange(e.target.value);
            }}
            placeholder="Example: They said a parcel with drugs was in my name and I must stay on Skype video call..."
            className="w-full rounded-xl border-2 border-slate-300 bg-white p-4 text-lg leading-relaxed text-slate-950 placeholder:text-slate-500 focus:border-blue-700 transition-colors"
          />
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="rounded-xl border-2 border-red-700 bg-red-50 p-4 text-base font-semibold text-red-950"
          >
            {errorMessage}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <button
            type="submit"
            disabled={isLoading}
            className="min-h-[58px] flex-1 inline-flex items-center justify-center rounded-xl bg-blue-800 px-6 py-3.5 text-xl font-bold text-white hover:bg-blue-900 disabled:opacity-70 active:scale-[0.99] transition-all"
          >
            {isLoading ? "Checking Your Answers..." : "Check This Call Now"}
          </button>

          <button
            type="button"
            onClick={handleClearAll}
            className="min-h-[58px] inline-flex items-center justify-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-5 py-3.5 text-base font-bold text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <RotateCcw className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      </form>

      <div ref={resultRef} aria-live="polite">
        {result && (
          <section
            aria-labelledby="assessment-result-heading"
            className={`rounded-2xl border-2 p-6 sm:p-8 space-y-6 ${
              result.riskLevel === "VERY HIGH RISK"
                ? "border-red-700 bg-red-50"
                : result.riskLevel === "HIGH RISK"
                ? "border-amber-700 bg-amber-50"
                : "border-blue-800 bg-blue-50"
            }`}
          >
            <div className="flex items-start gap-4">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                  result.riskLevel === "VERY HIGH RISK"
                    ? "bg-red-700 text-white"
                    : result.riskLevel === "HIGH RISK"
                    ? "bg-amber-700 text-white"
                    : "bg-blue-800 text-white"
                }`}
              >
                {result.riskLevel === "VERY HIGH RISK" ? (
                  <ShieldAlert className="w-7 h-7" aria-hidden="true" />
                ) : result.riskLevel === "HIGH RISK" ? (
                  <AlertTriangle className="w-7 h-7" aria-hidden="true" />
                ) : (
                  <ShieldCheck className="w-7 h-7" aria-hidden="true" />
                )}
              </div>

              <div>
                <p
                  className={`text-sm font-extrabold tracking-wide ${
                    result.riskLevel === "VERY HIGH RISK"
                      ? "text-red-900"
                      : result.riskLevel === "HIGH RISK"
                      ? "text-amber-950"
                      : "text-blue-950"
                  }`}
                >
                  {result.riskLevel}
                </p>
                <h3
                  id="assessment-result-heading"
                  className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-950 leading-tight text-balance"
                >
                  {result.headline}
                </h3>
              </div>
            </div>

            <div className="rounded-xl border border-slate-300 bg-white p-5 space-y-3">
              <h4 className="text-lg font-bold text-slate-950">Warning Signs Found</h4>
              <ul className="list-disc pl-6 space-y-2 text-lg text-slate-900 leading-relaxed">
                {result.warningSigns.map((sign, index) => (
                  <li key={index}>{sign}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-slate-300 bg-white p-5 space-y-3">
              <h4 className="text-lg font-bold text-slate-950">Do These 3 Things Right Now</h4>
              <ol className="space-y-3 text-lg text-slate-950 leading-relaxed">
                {result.actions.map((action, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="w-8 h-8 rounded-lg bg-slate-900 text-white font-bold text-base inline-flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                      {index + 1}
                    </span>
                    <span className="font-medium">{action}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-xl border border-slate-300 bg-white/90 p-4 text-base font-semibold text-slate-900 leading-relaxed">
              {result.neverSafeNote}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <a
                href="tel:1930"
                className="min-h-[56px] inline-flex items-center justify-center gap-2.5 rounded-xl bg-red-700 px-5 py-3 text-lg font-bold text-white hover:bg-red-800 transition-colors"
              >
                <PhoneCall className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Call 1930 Now</span>
              </a>

              <button
                type="button"
                onClick={onOpenFamilyAlert}
                className="min-h-[56px] inline-flex items-center justify-center gap-2.5 rounded-xl bg-blue-800 px-5 py-3 text-lg font-bold text-white hover:bg-blue-900 transition-colors"
              >
                <Users className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Alert Family Member</span>
              </button>

              <a
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[54px] inline-flex items-center justify-center gap-2 rounded-xl border-2 border-slate-900 bg-white px-5 py-3 text-base font-bold text-slate-950 hover:bg-slate-100 transition-colors"
              >
                <span>Report at cybercrime.gov.in</span>
                <ExternalLink className="w-5 h-5 shrink-0" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onGoToEvidence}
                className="min-h-[54px] inline-flex items-center justify-center gap-2 rounded-xl border-2 border-slate-900 bg-white px-5 py-3 text-base font-bold text-slate-950 hover:bg-slate-100 transition-colors"
              >
                <FileText className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Evidence for Police</span>
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
