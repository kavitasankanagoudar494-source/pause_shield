import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Pause,
  PhoneCall,
  PhoneOff,
  Play,
  PlayCircle,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Users,
  Wind,
} from "lucide-react";
import {
  CHECKLIST_QUESTIONS,
  EMPTY_ANSWERS,
  MAX_CALLER_TEXT_LENGTH,
  SAFE_HANGUP_LINE,
  SAMPLE_SCAM_DEMO,
  evaluateRuleBasedAssessment,
  formatAssessmentForSpeech,
  validateAssessmentInput,
  type AnswerChoice,
  type AssessmentResult,
  type RiskLevel,
  type ScamAnswers,
  type ValidatedAssessmentInput,
} from "../shared/scamRules";
import { ReadAloudButton } from "./ReadAloudButton";
import { ScreenNav } from "./ScreenNav";

interface CheckCallSectionProps {
  callerText: string;
  onCallerTextChange: (text: string) => void;
  onOpenFamilyAlert: () => void;
  onGoToEvidence: () => void;
  onBackHome: () => void;
}

const RISK_METER_SEGMENTS: Array<{
  level: RiskLevel;
  shortLabel: string;
  activeClass: string;
}> = [
  {
    level: "BE CAREFUL — STAY ALERT",
    shortLabel: "Be Careful",
    activeClass: "border-[#0F294A] bg-[#0F294A] text-white",
  },
  {
    level: "HIGH RISK",
    shortLabel: "High Risk",
    activeClass: "border-amber-700 bg-amber-500 text-slate-950",
  },
  {
    level: "VERY HIGH RISK",
    shortLabel: "Very High Risk",
    activeClass: "border-red-800 bg-red-700 text-white",
  },
];

const TOTAL_STEPS = CHECKLIST_QUESTIONS.length + 1; // 5 questions + 1 optional text step
const PAUSE_SECONDS = 30;

export function CheckCallSection({
  callerText,
  onCallerTextChange,
  onOpenFamilyAlert,
  onGoToEvidence,
  onBackHome,
}: CheckCallSectionProps) {
  const [answers, setAnswers] = useState<ScamAnswers>(EMPTY_ANSWERS);
  const [stepIndex, setStepIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [demoActive, setDemoActive] = useState(false);

  // Compact optional quick-help panels on the call screen
  const [showSafeLine, setShowSafeLine] = useState(false);
  const [lineCopied, setLineCopied] = useState(false);
  const [showTimer, setShowTimer] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(PAUSE_SECONDS);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) {
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  async function handleCopySafeLine() {
    try {
      await navigator.clipboard.writeText(SAFE_HANGUP_LINE);
      setLineCopied(true);
      setTimeout(() => setLineCopied(false), 3000);
    } catch {
      setLineCopied(false);
    }
  }

  function handleSelectAnswer(id: keyof ScamAnswers, value: AnswerChoice) {
    setErrorMessage(null);
    setDemoActive(false);
    setAnswers((prev) => ({
      ...prev,
      [id]: value,
    }));
    if (stepIndex < TOTAL_STEPS - 1) {
      setStepIndex((prev) => prev + 1);
    }
  }

  function handleBackStep() {
    setErrorMessage(null);
    if (result) {
      setResult(null);
      setStepIndex(CHECKLIST_QUESTIONS.length);
      return;
    }
    if (stepIndex > 0) {
      setStepIndex((prev) => prev - 1);
      return;
    }
    onBackHome();
  }

  function handleClearAll() {
    setAnswers(EMPTY_ANSWERS);
    onCallerTextChange("");
    setErrorMessage(null);
    setResult(null);
    setDemoActive(false);
    setStepIndex(0);
  }

  async function runAssessment(validatedInput: ValidatedAssessmentInput) {
    setIsLoading(true);
    try {
      const response = await fetch("/api/assess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validatedInput),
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
      const fallback = evaluateRuleBasedAssessment(
        validatedInput.answers,
        validatedInput.callerText
      );
      setResult(fallback);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setErrorMessage(null);

    const validation = validateAssessmentInput({ answers, callerText });
    if (!validation.ok) {
      setErrorMessage(validation.error);
      return;
    }

    await runAssessment(validation.data);
  }

  async function handleRunSampleDemo() {
    setErrorMessage(null);
    setDemoActive(true);
    setAnswers({ ...SAMPLE_SCAM_DEMO.answers });
    onCallerTextChange(SAMPLE_SCAM_DEMO.callerText);
    await runAssessment(SAMPLE_SCAM_DEMO);
  }

  const currentQuestion =
    stepIndex < CHECKLIST_QUESTIONS.length ? CHECKLIST_QUESTIONS[stepIndex] : null;
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] : null;
  const hasAnyAnswer = Object.values(answers).some((v) => v !== null);
  const progressPercent = result
    ? 100
    : Math.round(((stepIndex + 1) / TOTAL_STEPS) * 100);

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <ScreenNav
        onBack={handleBackStep}
        onHome={onBackHome}
        backLabel={stepIndex === 0 && !result ? "Back to Home" : "Back"}
      />

      {/* Compact Quick Calm Strip (Safe Line, 30s Pause, Sample Demo) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <button
          type="button"
          aria-expanded={showSafeLine}
          onClick={() => {
            setShowSafeLine((prev) => !prev);
            setShowTimer(false);
          }}
          className={`min-h-[50px] inline-flex items-center justify-center gap-2 rounded-xl border-2 px-4 py-2.5 text-base font-bold transition-colors ${
            showSafeLine
              ? "border-[#0F294A] bg-[#0F294A] text-white"
              : "border-[#0F294A] bg-white text-[#0F294A] hover:bg-slate-100"
          }`}
        >
          <PhoneOff className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>What Do I Say?</span>
        </button>

        <button
          type="button"
          aria-expanded={showTimer}
          onClick={() => {
            setShowTimer((prev) => !prev);
            setShowSafeLine(false);
          }}
          className={`min-h-[50px] inline-flex items-center justify-center gap-2 rounded-xl border-2 px-4 py-2.5 text-base font-bold transition-colors ${
            showTimer
              ? "border-[#0F294A] bg-[#0F294A] text-white"
              : "border-[#0F294A] bg-white text-[#0F294A] hover:bg-slate-100"
          }`}
        >
          <Wind className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>30s Pause Timer</span>
        </button>

        <button
          type="button"
          disabled={isLoading}
          onClick={handleRunSampleDemo}
          className="min-h-[50px] inline-flex items-center justify-center gap-2 rounded-xl border-2 border-amber-500 bg-amber-50 px-4 py-2.5 text-base font-bold text-slate-950 hover:bg-amber-100 disabled:opacity-60 transition-colors"
        >
          <PlayCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>Sample Scam Demo</span>
        </button>
      </div>

      {showSafeLine && (
        <section
          aria-label="Safe line to say before hanging up"
          className="rounded-2xl border-2 border-amber-500 bg-amber-50 p-5 space-y-3"
        >
          <h2 className="text-xl font-bold text-slate-950">
            Read this line aloud, then hang up right away:
          </h2>
          <blockquote className="rounded-xl border border-amber-300 bg-white p-4 text-lg font-bold text-slate-950 leading-relaxed">
            &ldquo;{SAFE_HANGUP_LINE}&rdquo;
          </blockquote>
          <button
            type="button"
            onClick={handleCopySafeLine}
            className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-[#0F294A] px-5 py-2.5 text-base font-bold text-white hover:bg-[#163a68] transition-colors"
          >
            {lineCopied ? (
              <>
                <Check className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Line Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Copy Safe Line</span>
              </>
            )}
          </button>
        </section>
      )}

      {showTimer && (
        <section
          aria-label="30-second pause and breathe timer"
          className="rounded-2xl border-2 border-[#0F294A] bg-[#0F294A] text-white p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold">Pause and Breathe (30 Seconds)</h2>
              <p className="text-base text-slate-200 mt-1">
                {secondsLeft === 0
                  ? "You paused safely. Scammers lose power when you slow down."
                  : timerRunning
                  ? secondsLeft % 8 >= 4
                    ? "Breathe in slowly..."
                    : "Breathe out slowly..."
                  : "Press Start and take slow breaths."}
              </p>
            </div>
            <span
              aria-live="polite"
              className="text-3xl font-extrabold font-mono tabular-nums text-amber-300"
            >
              {secondsLeft}s
            </span>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                if (secondsLeft === 0) {
                  setSecondsLeft(PAUSE_SECONDS);
                  setTimerRunning(true);
                } else {
                  setTimerRunning((prev) => !prev);
                }
              }}
              className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-base font-bold text-slate-950 hover:bg-amber-400 transition-colors"
            >
              {timerRunning ? (
                <>
                  <Pause className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>{secondsLeft === 0 ? "Start Again" : "Start 30s Pause"}</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setTimerRunning(false);
                setSecondsLeft(PAUSE_SECONDS);
              }}
              className="min-h-[48px] inline-flex items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-4 py-2.5 text-base font-bold text-white hover:bg-white/20 transition-colors"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </section>
      )}

      {/* Main Single-Question Card or Result Card */}
      {!result ? (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-2xl border-2 border-[#0F294A] bg-white p-6 sm:p-8 space-y-6"
        >
          {/* Step Progress */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-base font-bold text-[#0F294A] tabular-nums">
              <span>
                {currentQuestion
                  ? `Question ${stepIndex + 1} of ${CHECKLIST_QUESTIONS.length}`
                  : "Optional Step: What Did They Say?"}
              </span>
              <span>Step {stepIndex + 1} of {TOTAL_STEPS}</span>
            </div>
            <div
              role="progressbar"
              aria-label="Call check progress"
              aria-valuemin={1}
              aria-valuemax={TOTAL_STEPS}
              aria-valuenow={stepIndex + 1}
              className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden"
            >
              <div
                className="h-full bg-[#0F294A] transition-all duration-200"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {currentQuestion ? (
            <fieldset className="space-y-5">
              <legend className="text-2xl sm:text-3xl font-extrabold text-slate-950 leading-snug">
                {currentQuestion.label}
              </legend>
              <p className="text-lg text-slate-700 leading-relaxed">
                {currentQuestion.helper}
              </p>

              <ReadAloudButton
                text={`${currentQuestion.label} ${currentQuestion.helper}`}
                label="Read Question Aloud"
                stopLabel="Stop"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <button
                  type="button"
                  aria-pressed={currentAnswer === "yes"}
                  onClick={() => handleSelectAnswer(currentQuestion.id, "yes")}
                  className={`min-h-[76px] rounded-2xl border-2 px-6 py-4 text-2xl font-extrabold inline-flex items-center justify-center gap-3 transition-colors ${
                    currentAnswer === "yes"
                      ? "border-red-800 bg-red-700 text-white"
                      : "border-slate-400 bg-slate-50 text-slate-950 hover:border-red-700 hover:bg-red-50"
                  }`}
                >
                  {currentAnswer === "yes" && (
                    <Check className="w-7 h-7 shrink-0" aria-hidden="true" />
                  )}
                  <span>YES</span>
                </button>

                <button
                  type="button"
                  aria-pressed={currentAnswer === "no"}
                  onClick={() => handleSelectAnswer(currentQuestion.id, "no")}
                  className={`min-h-[76px] rounded-2xl border-2 px-6 py-4 text-2xl font-extrabold inline-flex items-center justify-center gap-3 transition-colors ${
                    currentAnswer === "no"
                      ? "border-[#0F294A] bg-[#0F294A] text-white"
                      : "border-slate-400 bg-slate-50 text-slate-950 hover:border-[#0F294A] hover:bg-slate-100"
                  }`}
                >
                  {currentAnswer === "no" && (
                    <Check className="w-7 h-7 shrink-0" aria-hidden="true" />
                  )}
                  <span>NO</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setStepIndex((prev) => prev + 1)}
                  className="min-h-[48px] inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-base font-bold text-slate-800 hover:bg-slate-100 transition-colors"
                >
                  <span>Skip This Question</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>

                {hasAnyAnswer && (
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2 text-base font-bold text-slate-950 hover:bg-amber-400 transition-colors"
                  >
                    <span>{isLoading ? "Checking..." : "See Result Now"}</span>
                  </button>
                )}
              </div>
            </fieldset>
          ) : (
            <div className="space-y-5">
              <div>
                <div className="flex items-baseline justify-between gap-3 mb-2">
                  <label
                    htmlFor="caller-said-box"
                    className="block text-2xl font-extrabold text-slate-950"
                  >
                    What did the caller say? (Optional)
                  </label>
                  <span className="text-sm font-semibold text-slate-600 tabular-nums">
                    {callerText.length} / {MAX_CALLER_TEXT_LENGTH}
                  </span>
                </div>
                <p id="caller-said-help" className="text-lg text-slate-700 mb-3">
                  You can paste a message or type a few words they told you. Do not enter your PIN or password.
                </p>
                <textarea
                  id="caller-said-box"
                  aria-describedby="caller-said-help"
                  rows={4}
                  maxLength={MAX_CALLER_TEXT_LENGTH}
                  value={callerText}
                  onChange={(e) => {
                    setErrorMessage(null);
                    setDemoActive(false);
                    onCallerTextChange(e.target.value);
                  }}
                  placeholder="Example: They said a parcel with drugs was in my name and I must stay on Skype video call..."
                  className="w-full rounded-xl border-2 border-slate-300 bg-white p-4 text-lg leading-relaxed text-slate-950 placeholder:text-slate-500 focus:border-[#0F294A] transition-colors"
                />
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-xl border-2 border-red-700 bg-red-50 p-4 text-lg font-semibold text-red-950"
                >
                  {errorMessage}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="min-h-[62px] flex-1 inline-flex items-center justify-center rounded-xl bg-[#0F294A] px-6 py-4 text-xl font-extrabold text-white hover:bg-[#163a68] disabled:opacity-70 active:scale-[0.99] transition-all"
                >
                  {isLoading ? "Checking Your Answers..." : "See Call Result"}
                </button>

                <button
                  type="button"
                  onClick={handleClearAll}
                  className="min-h-[62px] inline-flex items-center justify-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-5 py-4 text-lg font-bold text-slate-900 hover:bg-slate-100 transition-colors"
                >
                  <RotateCcw className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>Start Over</span>
                </button>
              </div>
            </div>
          )}
        </form>
      ) : (
        <section
          aria-live="polite"
          aria-labelledby="assessment-result-heading"
          className={`rounded-2xl border-2 p-6 sm:p-8 space-y-6 transition-opacity duration-200 ${
            result.riskLevel === "VERY HIGH RISK"
              ? "border-red-700 bg-red-50"
              : result.riskLevel === "HIGH RISK"
              ? "border-amber-700 bg-amber-50"
              : "border-[#0F294A] bg-slate-100"
          }`}
        >
          {demoActive && (
            <p className="text-base font-bold text-slate-900">
              Sample Scam Demo Result · Tap &ldquo;Check Another Call&rdquo; below to enter your own call.
            </p>
          )}

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div
                className={`w-14 h-14 rounded-xl flex items-center justify-center shrink-0 ${
                  result.riskLevel === "VERY HIGH RISK"
                    ? "bg-red-700 text-white"
                    : result.riskLevel === "HIGH RISK"
                    ? "bg-amber-500 text-slate-950"
                    : "bg-[#0F294A] text-white"
                }`}
              >
                {result.riskLevel === "VERY HIGH RISK" ? (
                  <ShieldAlert className="w-8 h-8" aria-hidden="true" />
                ) : result.riskLevel === "HIGH RISK" ? (
                  <AlertTriangle className="w-8 h-8" aria-hidden="true" />
                ) : (
                  <ShieldCheck className="w-8 h-8" aria-hidden="true" />
                )}
              </div>

              <div>
                <p
                  className={`text-base font-extrabold tracking-wide ${
                    result.riskLevel === "VERY HIGH RISK"
                      ? "text-red-900"
                      : result.riskLevel === "HIGH RISK"
                      ? "text-amber-950"
                      : "text-[#0F294A]"
                  }`}
                >
                  {result.riskLevel}
                </p>
                <h2
                  id="assessment-result-heading"
                  className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-950 leading-tight text-balance"
                >
                  {result.headline}
                </h2>
              </div>
            </div>

            <ReadAloudButton
              text={formatAssessmentForSpeech(result)}
              label="Read Advice Aloud"
              stopLabel="Stop Reading"
            />
          </div>

          {/* Colour-coded risk meter with explicit text labels (never includes a "Safe" tier) */}
          <div
            role="group"
            aria-label={`Risk meter: ${result.riskLevel}`}
            className="rounded-xl border border-slate-300 bg-white p-4 space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-base font-bold text-slate-900">
              <span>Call Risk Meter</span>
              <span>Current Level: {result.riskLevel}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {RISK_METER_SEGMENTS.map((segment) => {
                const isActive = result.riskLevel === segment.level;
                return (
                  <div
                    key={segment.level}
                    className={`rounded-lg border-2 px-2.5 py-2.5 text-center transition-colors ${
                      isActive
                        ? segment.activeClass
                        : "border-slate-200 bg-slate-100 text-slate-700"
                    }`}
                  >
                    <span className="block text-sm sm:text-base font-extrabold leading-tight">
                      {segment.shortLabel}
                    </span>
                    <span className="block text-xs font-semibold mt-0.5">
                      {isActive ? "Current" : "Level"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-300 bg-white p-5 space-y-3">
            <h3 className="text-xl font-bold text-slate-950">Warning Signs Found</h3>
            <ul className="list-disc pl-6 space-y-2 text-lg text-slate-900 leading-relaxed">
              {result.warningSigns.map((sign, index) => (
                <li key={index}>{sign}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-300 bg-white p-5 space-y-3">
            <h3 className="text-xl font-bold text-slate-950">Do These 3 Things Right Now</h3>
            <ol className="space-y-3 text-lg text-slate-950 leading-relaxed">
              {result.actions.map((action, index) => (
                <li key={index} className="flex items-start gap-3">
                  <span className="w-8 h-8 rounded-lg bg-[#0F294A] text-white font-bold text-base inline-flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                    {index + 1}
                  </span>
                  <span className="font-medium">{action}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-xl border border-slate-300 bg-white/95 p-4 text-base sm:text-lg font-semibold text-slate-900 leading-relaxed">
            {result.neverSafeNote}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <a
              href="tel:1930"
              className="min-h-[58px] inline-flex items-center justify-center gap-2.5 rounded-xl bg-red-700 px-5 py-3 text-lg font-bold text-white hover:bg-red-800 transition-colors"
            >
              <PhoneCall className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Call 1930 Now</span>
            </a>

            <button
              type="button"
              onClick={onOpenFamilyAlert}
              className="min-h-[58px] inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#0F294A] px-5 py-3 text-lg font-bold text-white hover:bg-[#163a68] transition-colors"
            >
              <Users className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Tell My Family</span>
            </button>

            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[56px] inline-flex items-center justify-center gap-2 rounded-xl border-2 border-slate-900 bg-white px-5 py-3 text-base sm:text-lg font-bold text-slate-950 hover:bg-slate-100 transition-colors"
            >
              <span>Report at cybercrime.gov.in</span>
              <ExternalLink className="w-5 h-5 shrink-0" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={onGoToEvidence}
              className="min-h-[56px] inline-flex items-center justify-center gap-2 rounded-xl border-2 border-slate-900 bg-white px-5 py-3 text-base sm:text-lg font-bold text-slate-950 hover:bg-slate-100 transition-colors"
            >
              <FileText className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Evidence for Police</span>
            </button>
          </div>

          <div className="pt-2 border-t border-slate-300 flex flex-wrap justify-between gap-3">
            <button
              type="button"
              onClick={handleClearAll}
              className="min-h-[52px] inline-flex items-center justify-center gap-2 rounded-xl border-2 border-slate-400 bg-white px-5 py-2.5 text-base font-bold text-slate-950 hover:bg-slate-100 transition-colors"
            >
              <RotateCcw className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Check Another Call</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
