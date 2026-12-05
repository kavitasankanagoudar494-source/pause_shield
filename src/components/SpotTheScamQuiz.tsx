import { useState } from "react";
import { ArrowRight, Check, HelpCircle, RotateCcw } from "lucide-react";
import { SPOT_THE_SCAM_QUIZ } from "../shared/scamRules";
import { ReadAloudButton } from "./ReadAloudButton";
import { ScreenNav } from "./ScreenNav";

interface SpotTheScamQuizProps {
  onBack: () => void;
  onHome: () => void;
}

export function SpotTheScamQuiz({ onBack, onHome }: SpotTheScamQuizProps) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showSummary, setShowSummary] = useState(false);

  const currentQuestion = SPOT_THE_SCAM_QUIZ[questionIndex];
  const selected = answers[currentQuestion.id];
  const hasAnswered = selected !== undefined;
  const isCorrect = selected === currentQuestion.correctIndex;

  const totalScore = SPOT_THE_SCAM_QUIZ.reduce((score, q) => {
    return answers[q.id] === q.correctIndex ? score + 1 : score;
  }, 0);

  function handleSelectOption(optionIdx: number) {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionIdx,
    }));
  }

  function handleQuestionBack() {
    if (showSummary) {
      setShowSummary(false);
      setQuestionIndex(SPOT_THE_SCAM_QUIZ.length - 1);
      return;
    }
    if (questionIndex > 0) {
      setQuestionIndex((prev) => prev - 1);
      return;
    }
    onBack();
  }

  function handleNext() {
    if (questionIndex < SPOT_THE_SCAM_QUIZ.length - 1) {
      setQuestionIndex((prev) => prev + 1);
    } else {
      setShowSummary(true);
    }
  }

  function handleRestart() {
    setAnswers({});
    setQuestionIndex(0);
    setShowSummary(false);
  }

  return (
    <div className="max-w-3xl mx-auto">
      <ScreenNav
        onBack={handleQuestionBack}
        onHome={onHome}
        backLabel={questionIndex === 0 && !showSummary ? "Back to More Help" : "Previous Question"}
      />

      {!showSummary ? (
        <section
          aria-labelledby="quiz-single-heading"
          className="rounded-2xl border-2 border-[#0F294A] bg-white p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#0F294A] text-white flex items-center justify-center shrink-0">
                <HelpCircle className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <h1 id="quiz-single-heading" className="text-2xl font-bold text-slate-950">
                  Spot the Scam Quiz
                </h1>
                <p className="text-base font-semibold text-slate-700 tabular-nums">
                  Question {questionIndex + 1} of {SPOT_THE_SCAM_QUIZ.length}
                </p>
              </div>
            </div>

            <ReadAloudButton
              text={`${currentQuestion.scenario} ${hasAnswered ? currentQuestion.explanation : ""}`}
              label="Read Aloud"
              stopLabel="Stop"
            />
          </div>

          <p className="text-2xl sm:text-[1.65rem] font-bold text-slate-950 leading-snug">
            {currentQuestion.scenario}
          </p>

          <div className="grid grid-cols-1 gap-4">
            {currentQuestion.options.map((optionLabel, optionIdx) => {
              const isPicked = selected === optionIdx;
              return (
                <button
                  key={optionLabel}
                  type="button"
                  aria-pressed={isPicked}
                  onClick={() => handleSelectOption(optionIdx)}
                  className={`min-h-[64px] rounded-xl border-2 px-5 py-4 text-xl font-bold text-left inline-flex items-center justify-between gap-3 transition-colors ${
                    isPicked
                      ? optionIdx === currentQuestion.correctIndex
                        ? "border-[#0F294A] bg-[#0F294A] text-white"
                        : "border-red-700 bg-red-700 text-white"
                      : "border-slate-300 bg-slate-50 text-slate-950 hover:border-slate-500 hover:bg-slate-100"
                  }`}
                >
                  <span>{optionLabel}</span>
                  {isPicked && <Check className="w-6 h-6 shrink-0" aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          {hasAnswered && (
            <div
              role="status"
              aria-live="polite"
              className={`rounded-xl border-2 p-5 text-lg font-semibold leading-relaxed ${
                isCorrect
                  ? "border-emerald-700 bg-emerald-50 text-emerald-950"
                  : "border-amber-700 bg-amber-50 text-slate-950"
              }`}
            >
              <strong className="block text-xl mb-1">
                {isCorrect ? "Good catch!" : "Be careful:"}
              </strong>
              {currentQuestion.explanation}
            </div>
          )}

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleNext}
              className="min-h-[58px] w-full sm:w-auto sm:min-w-[220px] ml-auto inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-6 py-3.5 text-xl font-bold text-slate-950 hover:bg-amber-400 transition-colors"
            >
              <span>
                {questionIndex < SPOT_THE_SCAM_QUIZ.length - 1
                  ? "Next Question"
                  : "See My Score"}
              </span>
              <ArrowRight className="w-6 h-6 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border-2 border-[#0F294A] bg-white p-6 sm:p-8 space-y-6 text-center">
          <h1 className="text-3xl font-extrabold text-slate-950">
            Quiz Finished!
          </h1>
          <p className="text-2xl font-bold text-[#0F294A] tabular-nums">
            You scored {totalScore} out of {SPOT_THE_SCAM_QUIZ.length}
          </p>
          <p className="text-lg text-slate-800 max-w-xl mx-auto leading-relaxed">
            Remember: real police, CBI, or courts never arrest anyone on a phone or video call, and never ask for money or secrecy. Always check with your family or call 1930.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleRestart}
              className="min-h-[56px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F294A] px-6 py-3 text-lg font-bold text-white hover:bg-[#163a68] transition-colors"
            >
              <RotateCcw className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Try Quiz Again</span>
            </button>
            <button
              type="button"
              onClick={onHome}
              className="min-h-[56px] inline-flex items-center justify-center gap-2 rounded-xl border-2 border-slate-900 bg-white px-6 py-3 text-lg font-bold text-slate-950 hover:bg-slate-100 transition-colors"
            >
              <span>Back to Home</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
