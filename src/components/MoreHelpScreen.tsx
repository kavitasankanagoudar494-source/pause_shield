import {
  ChevronRight,
  FileText,
  HelpCircle,
  Scale,
  ShieldCheck,
  Users,
} from "lucide-react";
import { POLICE_VS_SCAMMER_ROWS } from "../shared/scamRules";
import { EvidenceSection } from "./EvidenceSection";
import { PauseQuickTools } from "./PauseQuickTools";
import { ReadAloudButton } from "./ReadAloudButton";
import { ScreenNav } from "./ScreenNav";
import { SpotTheScamQuiz } from "./SpotTheScamQuiz";

export type MoreHelpSubScreen = "menu" | "evidence" | "quiz" | "comparison" | "rules";

interface MoreHelpScreenProps {
  subScreen: MoreHelpSubScreen;
  onSelectSubScreen: (sub: MoreHelpSubScreen) => void;
  onHome: () => void;
  onOpenFamilyAlert: () => void;
  callerNumber: string;
  onCallerNumberChange: (val: string) => void;
  internationalNumber: string;
  onInternationalNumberChange: (val: string) => void;
  dateTime: string;
  onDateTimeChange: (val: string) => void;
  whatWasSaid: string;
  onWhatWasSaidChange: (val: string) => void;
  paymentOrLink: string;
  onPaymentOrLinkChange: (val: string) => void;
}

const COMPARISON_SPEECH = POLICE_VS_SCAMMER_ROWS.map(
  (row) => `${row.topic}. Real police: ${row.realPolice} Scammer: ${row.scammer}`
).join(" ");

const RULES_SPEECH =
  "3 facts scammers hide. Fact 1: There is no digital arrest in Indian law. Police, CBI, and courts never arrest people on video calls. Fact 2: Government officers never ask for money or OTPs. Fact 3: Nothing on Pause Shield is saved or tracked.";

export function MoreHelpScreen({
  subScreen,
  onSelectSubScreen,
  onHome,
  onOpenFamilyAlert,
  callerNumber,
  onCallerNumberChange,
  internationalNumber,
  onInternationalNumberChange,
  dateTime,
  onDateTimeChange,
  whatWasSaid,
  onWhatWasSaidChange,
  paymentOrLink,
  onPaymentOrLinkChange,
}: MoreHelpScreenProps) {
  if (subScreen === "evidence") {
    return (
      <div className="max-w-3xl mx-auto">
        <ScreenNav
          onBack={() => onSelectSubScreen("menu")}
          onHome={onHome}
          backLabel="Back to More Help"
        />
        <EvidenceSection
          callerNumber={callerNumber}
          onCallerNumberChange={onCallerNumberChange}
          internationalNumber={internationalNumber}
          onInternationalNumberChange={onInternationalNumberChange}
          dateTime={dateTime}
          onDateTimeChange={onDateTimeChange}
          whatWasSaid={whatWasSaid}
          onWhatWasSaidChange={onWhatWasSaidChange}
          paymentOrLink={paymentOrLink}
          onPaymentOrLinkChange={onPaymentOrLinkChange}
        />
      </div>
    );
  }

  if (subScreen === "quiz") {
    return (
      <SpotTheScamQuiz
        onBack={() => onSelectSubScreen("menu")}
        onHome={onHome}
      />
    );
  }

  if (subScreen === "comparison") {
    return (
      <div className="max-w-3xl mx-auto">
        <ScreenNav
          onBack={() => onSelectSubScreen("menu")}
          onHome={onHome}
          backLabel="Back to More Help"
        />

        <section
          aria-labelledby="comparison-screen-heading"
          className="rounded-2xl border-2 border-[#0F294A] bg-white p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-xl bg-amber-100 border border-amber-400 text-[#0F294A] flex items-center justify-center shrink-0">
                <Scale className="w-7 h-7" aria-hidden="true" />
              </div>
              <div>
                <h1
                  id="comparison-screen-heading"
                  className="text-2xl sm:text-3xl font-extrabold text-slate-950"
                >
                  Real Police vs Scammer
                </h1>
                <p className="mt-1 text-lg text-slate-700">
                  See how real officers behave compared to scammers.
                </p>
              </div>
            </div>

            <ReadAloudButton
              text={COMPARISON_SPEECH}
              label="Read Aloud"
              stopLabel="Stop"
            />
          </div>

          <div className="space-y-4">
            {POLICE_VS_SCAMMER_ROWS.map((row) => (
              <div
                key={row.topic}
                className="rounded-xl border border-slate-300 bg-slate-50 p-4 sm:p-5 space-y-3"
              >
                <h2 className="text-xl font-bold text-[#0F294A]">{row.topic}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-300 bg-white p-4">
                    <span className="block text-base font-extrabold text-[#0F294A] mb-1">
                      Real Police &amp; Courts
                    </span>
                    <p className="text-lg text-slate-900 leading-relaxed">{row.realPolice}</p>
                  </div>
                  <div className="rounded-xl border border-red-300 bg-red-50 p-4">
                    <span className="block text-base font-extrabold text-red-900 mb-1">
                      Fake Scammer
                    </span>
                    <p className="text-lg text-slate-950 leading-relaxed">{row.scammer}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  if (subScreen === "rules") {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <ScreenNav
          onBack={() => onSelectSubScreen("menu")}
          onHome={onHome}
          backLabel="Back to More Help"
        />

        <section
          aria-labelledby="safety-rules-heading"
          className="rounded-2xl border-2 border-[#0F294A] bg-white p-6 sm:p-8 space-y-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-8 h-8 text-[#0F294A] shrink-0" aria-hidden="true" />
              <h1 id="safety-rules-heading" className="text-2xl sm:text-3xl font-extrabold text-slate-950">
                Safety Rules
              </h1>
            </div>
            <ReadAloudButton text={RULES_SPEECH} label="Read Rules Aloud" stopLabel="Stop" />
          </div>

          <ul className="space-y-4 text-lg text-slate-900 leading-relaxed">
            <li className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <strong className="font-extrabold block text-slate-950">
                1. There is NO &ldquo;digital arrest&rdquo; in Indian law.
              </strong>
              Police, CBI, customs, and courts never hold people hostage on WhatsApp, Skype, or phone calls.
            </li>
            <li className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <strong className="font-extrabold block text-slate-950">
                2. Government officers never ask for money or OTPs.
              </strong>
              Nobody ever asks you to transfer money to a &ldquo;safe&rdquo; or &ldquo;verification&rdquo; account.
            </li>
            <li className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <strong className="font-extrabold block text-slate-950">
                3. Nothing on this website is saved.
              </strong>
              Pause Shield never tracks you and never stores your phone number, answers, or messages.
            </li>
          </ul>

          <button
            type="button"
            onClick={onOpenFamilyAlert}
            className="min-h-[58px] w-full inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#0F294A] px-5 py-3 text-xl font-bold text-white hover:bg-[#163a68] transition-colors"
          >
            <Users className="w-6 h-6 shrink-0" aria-hidden="true" />
            <span>Tell My Family (Ready Message)</span>
          </button>
        </section>

        <PauseQuickTools />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <ScreenNav onBack={onHome} onHome={onHome} backLabel="Back to Home" />

      <section
        aria-labelledby="more-help-heading"
        className="rounded-2xl border-2 border-[#0F294A] bg-white p-6 sm:p-8 space-y-6"
      >
        <div>
          <h1 id="more-help-heading" className="text-2xl sm:text-3xl font-extrabold text-slate-950">
            More Help
          </h1>
          <p className="mt-1 text-lg text-slate-700">
            Choose what you want to open.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <button
            type="button"
            onClick={() => onSelectSubScreen("evidence")}
            className="min-h-[82px] w-full rounded-2xl border-2 border-[#0F294A] bg-slate-50 p-5 text-left flex items-center justify-between gap-4 hover:bg-slate-100 transition-colors"
          >
            <span className="flex items-start gap-4">
              <span className="w-12 h-12 rounded-xl bg-[#0F294A] text-white flex items-center justify-center shrink-0">
                <FileText className="w-6 h-6" aria-hidden="true" />
              </span>
              <span>
                <strong className="block text-xl font-extrabold text-slate-950">
                  Evidence for Police
                </strong>
                <span className="block text-base sm:text-lg text-slate-700">
                  Write, copy, or download a police complaint summary
                </span>
              </span>
            </span>
            <ChevronRight className="w-7 h-7 text-[#0F294A] shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onSelectSubScreen("quiz")}
            className="min-h-[82px] w-full rounded-2xl border-2 border-[#0F294A] bg-slate-50 p-5 text-left flex items-center justify-between gap-4 hover:bg-slate-100 transition-colors"
          >
            <span className="flex items-start gap-4">
              <span className="w-12 h-12 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
                <HelpCircle className="w-6 h-6" aria-hidden="true" />
              </span>
              <span>
                <strong className="block text-xl font-extrabold text-slate-950">
                  Spot the Scam Quiz (5 Questions)
                </strong>
                <span className="block text-base sm:text-lg text-slate-700">
                  Practice one question at a time
                </span>
              </span>
            </span>
            <ChevronRight className="w-7 h-7 text-[#0F294A] shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onSelectSubScreen("comparison")}
            className="min-h-[82px] w-full rounded-2xl border-2 border-[#0F294A] bg-slate-50 p-5 text-left flex items-center justify-between gap-4 hover:bg-slate-100 transition-colors"
          >
            <span className="flex items-start gap-4">
              <span className="w-12 h-12 rounded-xl bg-[#0F294A] text-white flex items-center justify-center shrink-0">
                <Scale className="w-6 h-6" aria-hidden="true" />
              </span>
              <span>
                <strong className="block text-xl font-extrabold text-slate-950">
                  Real Police vs Scammer
                </strong>
                <span className="block text-base sm:text-lg text-slate-700">
                  See how real officers behave compared to scammers
                </span>
              </span>
            </span>
            <ChevronRight className="w-7 h-7 text-[#0F294A] shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onSelectSubScreen("rules")}
            className="min-h-[82px] w-full rounded-2xl border-2 border-[#0F294A] bg-slate-50 p-5 text-left flex items-center justify-between gap-4 hover:bg-slate-100 transition-colors"
          >
            <span className="flex items-start gap-4">
              <span className="w-12 h-12 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" aria-hidden="true" />
              </span>
              <span>
                <strong className="block text-xl font-extrabold text-slate-950">
                  Safety Rules &amp; Pause Tools
                </strong>
                <span className="block text-base sm:text-lg text-slate-700">
                  Safe hang-up line, 30-second timer, and family alert
                </span>
              </span>
            </span>
            <ChevronRight className="w-7 h-7 text-[#0F294A] shrink-0" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
