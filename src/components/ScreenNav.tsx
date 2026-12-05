import { ArrowLeft, Home } from "lucide-react";

interface ScreenNavProps {
  onBack: () => void;
  onHome: () => void;
  backLabel?: string;
}

export function ScreenNav({ onBack, onHome, backLabel = "Back" }: ScreenNavProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
      <button
        type="button"
        onClick={onBack}
        className="min-h-[52px] inline-flex items-center justify-center gap-2 rounded-xl border-2 border-slate-400 bg-white px-5 py-2.5 text-lg font-bold text-slate-950 hover:bg-slate-100 transition-colors"
      >
        <ArrowLeft className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span>{backLabel}</span>
      </button>

      <button
        type="button"
        onClick={onHome}
        className="min-h-[52px] inline-flex items-center justify-center gap-2 rounded-xl border-2 border-[#0F294A] bg-white px-5 py-2.5 text-lg font-bold text-[#0F294A] hover:bg-slate-100 transition-colors"
      >
        <Home className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span>Home</span>
      </button>
    </div>
  );
}
