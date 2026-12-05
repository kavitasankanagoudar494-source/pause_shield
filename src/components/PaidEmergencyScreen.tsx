import { useState } from "react";
import { Check, ExternalLink, FileText, PhoneCall, ShieldAlert, Users } from "lucide-react";
import { MONEY_SENT_CHECKLIST } from "../shared/scamRules";
import { ReadAloudButton } from "./ReadAloudButton";
import { ScreenNav } from "./ScreenNav";

interface PaidEmergencyScreenProps {
  onBack: () => void;
  onHome: () => void;
  onOpenFamilyAlert: () => void;
  onGoToEvidence: () => void;
}

const PAID_SPEECH_TEXT =
  "If you already paid or shared bank details, act right away. Step 1: Call 1930 immediately so cyber police can try to freeze the money. Step 2: Call your bank right away to block your UPI, card, or account. Step 3: Save screenshots of the payment ID, chats, and call logs. Step 4: Report online at cybercrime dot gov dot in.";

export function PaidEmergencyScreen({
  onBack,
  onHome,
  onOpenFamilyAlert,
  onGoToEvidence,
}: PaidEmergencyScreenProps) {
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  function toggleStep(id: string) {
    setCheckedSteps((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }

  return (
    <div className="max-w-3xl mx-auto">
      <ScreenNav onBack={onBack} onHome={onHome} />

      <div className="rounded-2xl border-2 border-amber-600 bg-white p-5 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-red-700 text-white flex items-center justify-center shrink-0">
              <ShieldAlert className="w-7 h-7" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
                Money Already Sent or Details Shared?
              </h1>
              <p className="mt-1.5 text-lg text-slate-800 leading-relaxed">
                Do not blame yourself. Act quickly to protect your account and try to freeze the money.
              </p>
            </div>
          </div>

          <ReadAloudButton
            text={PAID_SPEECH_TEXT}
            label="Read Steps Aloud"
            stopLabel="Stop Reading"
          />
        </div>

        {/* Immediate 1930 Call Box */}
        <div className="rounded-xl border-2 border-red-700 bg-red-50 p-5 space-y-3">
          <p className="text-lg sm:text-xl font-bold text-slate-950">
            First: Call India&apos;s Cyber Crime Helpline right now
          </p>
          <a
            href="tel:1930"
            className="min-h-[64px] w-full inline-flex items-center justify-center gap-3 rounded-xl bg-red-700 px-6 py-4 text-2xl font-extrabold text-white hover:bg-red-800 transition-colors"
          >
            <PhoneCall className="w-7 h-7 shrink-0" aria-hidden="true" />
            <span>
              Call <span className="font-mono tabular-nums">1930</span> Now
            </span>
          </a>
        </div>

        {/* 4-Step Checklist */}
        <div className="space-y-3">
          <h2 className="text-xl font-bold text-slate-950">
            Follow these 4 steps (tap each box as you finish it):
          </h2>

          <ul className="space-y-3">
            {MONEY_SENT_CHECKLIST.map((step, index) => {
              const checked = Boolean(checkedSteps[step.id]);
              return (
                <li key={step.id}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => toggleStep(step.id)}
                    className={`w-full text-left rounded-xl border-2 p-4 sm:p-5 flex items-start gap-4 transition-colors ${
                      checked
                        ? "border-[#0F294A] bg-slate-100"
                        : "border-slate-300 bg-amber-50 hover:border-amber-600"
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-8 h-8 rounded-lg border-2 flex items-center justify-center shrink-0 transition-colors ${
                        checked
                          ? "border-[#0F294A] bg-[#0F294A] text-white"
                          : "border-slate-600 bg-white text-transparent"
                      }`}
                    >
                      <Check className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span>
                      <strong className="block text-xl font-bold text-slate-950">
                        {index + 1}. {step.title}
                      </strong>
                      <span className="block mt-1 text-lg text-slate-800 leading-relaxed">
                        {step.detail}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <a
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[58px] inline-flex items-center justify-center gap-2 rounded-xl border-2 border-slate-900 bg-white px-5 py-3 text-lg font-bold text-slate-950 hover:bg-slate-100 transition-colors"
          >
            <span>Open cybercrime.gov.in</span>
            <ExternalLink className="w-5 h-5 shrink-0" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={onGoToEvidence}
            className="min-h-[58px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F294A] px-5 py-3 text-lg font-bold text-white hover:bg-[#163a68] transition-colors"
          >
            <FileText className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Write Evidence for Police</span>
          </button>

          <button
            type="button"
            onClick={onOpenFamilyAlert}
            className="sm:col-span-2 min-h-[58px] inline-flex items-center justify-center gap-2 rounded-xl border-2 border-[#0F294A] bg-amber-50 px-5 py-3 text-lg font-bold text-[#0F294A] hover:bg-amber-100 transition-colors"
          >
            <Users className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Tell My Family (Ready Message)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
