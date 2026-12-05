import { useEffect, useState } from "react";
import { Check, Copy, Pause, PhoneOff, Play, RotateCcw, Wind } from "lucide-react";
import { GENERAL_SAFETY_SPEECH, SAFE_HANGUP_LINE } from "../shared/scamRules";
import { ReadAloudButton } from "./ReadAloudButton";

const PAUSE_SECONDS = 30;

export function PauseQuickTools() {
  const [lineCopied, setLineCopied] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(PAUSE_SECONDS);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerCompleted, setTimerCompleted] = useState(false);

  useEffect(() => {
    if (!timerRunning) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setTimerCompleted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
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

  function handleStartOrPause() {
    if (secondsLeft === 0) {
      setSecondsLeft(PAUSE_SECONDS);
      setTimerCompleted(false);
      setTimerRunning(true);
      return;
    }
    setTimerRunning((prev) => !prev);
  }

  function handleResetTimer() {
    setTimerRunning(false);
    setTimerCompleted(false);
    setSecondsLeft(PAUSE_SECONDS);
  }

  const progressPercent = Math.round(((PAUSE_SECONDS - secondsLeft) / PAUSE_SECONDS) * 100);
  const breathCue =
    secondsLeft === 0
      ? "You paused safely. Now hang up or check the call below."
      : timerRunning
      ? secondsLeft % 8 >= 4
        ? "Breathe in slowly..."
        : "Breathe out slowly..."
      : "Take 30 quiet seconds before you answer or pay anything.";

  return (
    <div className="space-y-6">
      {/* 1. "What do I say now?" with one safe line, then hang up */}
      <section
        aria-labelledby="what-to-say-heading"
        className="rounded-2xl border-2 border-[#0F294A] bg-white p-5 sm:p-7 space-y-4"
      >
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-100 border border-amber-400 text-[#0F294A] flex items-center justify-center shrink-0">
            <PhoneOff className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="what-to-say-heading"
              className="text-2xl font-bold text-slate-950 tracking-tight"
            >
              1. What do I say now?
            </h2>
            <p className="mt-1 text-base text-slate-700">
              Read this one safe line aloud, then <strong>hang up right away</strong>.
            </p>
          </div>
        </div>

        <blockquote className="rounded-xl border border-amber-400 bg-amber-50 p-4 sm:p-5 text-lg sm:text-xl font-bold text-slate-950 leading-relaxed">
          &ldquo;{SAFE_HANGUP_LINE}&rdquo;
        </blockquote>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleCopySafeLine}
            className="min-h-[50px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F294A] px-5 py-2.5 text-base sm:text-lg font-bold text-white hover:bg-[#163a68] transition-colors"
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

          <p className="text-base font-bold text-red-800">
            Then press the red End Call button on your phone.
          </p>
        </div>
      </section>

      {/* 2. 30-second "Pause and breathe" timer */}
      <section
        aria-labelledby="pause-breathe-heading"
        className="rounded-2xl border border-slate-300 bg-[#0F294A] text-white p-5 sm:p-7 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
              <Wind className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <h2 id="pause-breathe-heading" className="text-2xl font-bold tracking-tight">
                2. Pause and breathe
              </h2>
              <p className="mt-1 text-base text-slate-200">{breathCue}</p>
            </div>
          </div>

          <div
            aria-live="polite"
            className="min-w-[92px] text-center rounded-xl border border-amber-400/70 bg-white/10 px-4 py-2"
          >
            <span className="block text-3xl sm:text-4xl font-extrabold font-mono tabular-nums text-amber-300">
              {secondsLeft}s
            </span>
          </div>
        </div>

        <div
          role="progressbar"
          aria-label="30-second pause timer progress"
          aria-valuemin={0}
          aria-valuemax={PAUSE_SECONDS}
          aria-valuenow={PAUSE_SECONDS - secondsLeft}
          className="h-3 w-full rounded-full bg-white/20 overflow-hidden"
        >
          <div
            className="h-full bg-amber-400 transition-all duration-500 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleStartOrPause}
            className="min-h-[52px] inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-6 py-3 text-lg font-bold text-slate-950 hover:bg-amber-400 active:scale-[0.99] transition-all"
          >
            {timerRunning ? (
              <>
                <Pause className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Pause Timer</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{timerCompleted ? "Start 30s Pause Again" : "Start 30s Pause"}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleResetTimer}
            className="min-h-[52px] inline-flex items-center justify-center gap-2 rounded-xl border border-white/40 bg-white/10 px-5 py-3 text-base font-bold text-white hover:bg-white/20 transition-colors"
          >
            <RotateCcw className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </section>

      {/* 3. "Read aloud" button for advice */}
      <section
        aria-labelledby="read-aloud-advice-heading"
        className="rounded-2xl border border-slate-300 bg-amber-50 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h2 id="read-aloud-advice-heading" className="text-xl font-bold text-slate-950">
            3. Listen to calm safety advice
          </h2>
          <p className="mt-1 text-base text-slate-800">
            Tap Read aloud to hear the key steps clearly without reading small text.
          </p>
        </div>

        <ReadAloudButton
          text={GENERAL_SAFETY_SPEECH}
          label="Read aloud"
          stopLabel="Stop reading"
        />
      </section>
    </div>
  );
}
