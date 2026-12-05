import { useEffect, useState } from "react";
import { Square, Volume2 } from "lucide-react";

interface ReadAloudButtonProps {
  text: string;
  label?: string;
  stopLabel?: string;
  className?: string;
}

export function ReadAloudButton({
  text,
  label = "Read aloud",
  stopLabel = "Stop reading",
  className = "",
}: ReadAloudButtonProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [unsupported, setUnsupported] = useState(false);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [text]);

  function handleToggleSpeech() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setUnsupported(true);
      return;
    }

    const synth = window.speechSynthesis;
    if (isSpeaking) {
      synth.cancel();
      setIsSpeaking(false);
      return;
    }

    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-IN";
    utterance.rate = 0.92;
    utterance.pitch = 1;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setUnsupported(false);
    setIsSpeaking(true);
    synth.speak(utterance);
  }

  return (
    <div className="inline-flex flex-col items-start gap-1.5">
      <button
        type="button"
        onClick={handleToggleSpeech}
        aria-pressed={isSpeaking}
        className={`min-h-[50px] inline-flex items-center justify-center gap-2.5 rounded-xl border-2 px-5 py-2.5 text-base sm:text-lg font-bold transition-colors ${
          isSpeaking
            ? "border-amber-600 bg-amber-500 text-slate-950 hover:bg-amber-400"
            : "border-[#0F294A] bg-white text-[#0F294A] hover:bg-slate-100"
        } ${className}`}
      >
        {isSpeaking ? (
          <>
            <Square className="w-5 h-5 shrink-0 fill-current" aria-hidden="true" />
            <span>{stopLabel}</span>
          </>
        ) : (
          <>
            <Volume2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>{label}</span>
          </>
        )}
      </button>

      {unsupported && (
        <p role="status" className="text-sm font-semibold text-amber-950">
          Voice reading is not available in this browser.
        </p>
      )}
    </div>
  );
}
