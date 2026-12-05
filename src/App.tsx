import { useState } from "react";
import {
  ChevronRight,
  HelpCircle,
  Pause,
  PhoneCall,
  Shield,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { CheckCallSection } from "./components/CheckCallSection";
import { FamilyAlertDialog } from "./components/FamilyAlertDialog";
import { MoreHelpScreen, type MoreHelpSubScreen } from "./components/MoreHelpScreen";
import { PaidEmergencyScreen } from "./components/PaidEmergencyScreen";

type Screen = "home" | "calling" | "paid" | "more";

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [moreSubScreen, setMoreSubScreen] = useState<MoreHelpSubScreen>("menu");
  const [callerText, setCallerText] = useState("");
  const [evidenceCallerNumber, setEvidenceCallerNumber] = useState("");
  const [evidenceInternationalNumber, setEvidenceInternationalNumber] = useState("");
  const [evidenceDateTime, setEvidenceDateTime] = useState("");
  const [evidenceWhatWasSaid, setEvidenceWhatWasSaid] = useState("");
  const [evidencePaymentOrLink, setEvidencePaymentOrLink] = useState("");
  const [familyDialogOpen, setFamilyDialogOpen] = useState(false);

  function goHome() {
    setScreen("home");
    setMoreSubScreen("menu");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goToEvidence() {
    if (!evidenceWhatWasSaid.trim() && callerText.trim()) {
      setEvidenceWhatWasSaid(callerText);
    }
    setMoreSubScreen("evidence");
    setScreen("more");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openScreen(nextScreen: Screen) {
    if (nextScreen === "more") {
      setMoreSubScreen("menu");
    }
    setScreen(nextScreen);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-950">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-[#0F294A] focus:px-4 focus:py-2 focus:text-white focus:font-bold"
      >
        Skip to main content
      </a>

      {/* Clean Sticky Header — "Call 1930" is ALWAYS visible */}
      <header className="sticky top-0 z-30 border-b border-slate-300 bg-white/95 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={goHome}
            className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#0F294A] whitespace-nowrap shrink-0 text-left"
          >
            Pause Shield
          </button>

          <a
            href="tel:1930"
            className="min-h-[46px] inline-flex items-center gap-2 rounded-xl bg-red-700 px-4 sm:px-5 py-2.5 text-base sm:text-lg font-extrabold text-white hover:bg-red-800 transition-colors whitespace-nowrap shrink-0"
          >
            <PhoneCall className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>
              Call <span className="font-mono tabular-nums">1930</span>
            </span>
          </a>
        </div>
      </header>

      <main id="main-content" className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {screen === "home" && (
          <div className="max-w-2xl mx-auto space-y-6">
            {/* Calm Navy Shield Banner with Large Pause Symbol */}
            <section
              aria-labelledby="home-pause-heading"
              className="rounded-2xl border-2 border-[#0F294A] bg-[#0F294A] text-white p-6 sm:p-8"
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                <div
                  aria-hidden="true"
                  className="relative w-20 h-24 rounded-2xl border-2 border-amber-400 bg-white/10 flex items-center justify-center shrink-0"
                >
                  <Shield className="w-14 h-14 text-amber-400 stroke-[1.75]" />
                  <Pause className="w-6 h-6 text-white fill-white absolute" />
                </div>

                <div>
                  <h1
                    id="home-pause-heading"
                    className="text-3xl sm:text-4xl font-extrabold text-white leading-[1.15] tracking-tight text-balance"
                  >
                    Pause. Don&apos;t pay or share anything yet.
                  </h1>
                  <p className="mt-2.5 text-lg sm:text-xl text-slate-100 leading-relaxed">
                    Real police never arrest you on a phone or video call. Tap the button that fits right now.
                  </p>
                </div>
              </div>
            </section>

            {/* ONLY 3 Very Large Buttons on Home Screen */}
            <nav aria-label="Choose what you need help with" className="grid grid-cols-1 gap-4">
              <button
                type="button"
                onClick={() => openScreen("calling")}
                className="min-h-[104px] w-full rounded-2xl border-2 border-[#0F294A] bg-white p-5 sm:p-6 text-left flex items-center justify-between gap-4 hover:bg-slate-100 active:scale-[0.99] transition-all"
              >
                <span className="flex items-center gap-4">
                  <span className="w-14 h-14 rounded-2xl bg-[#0F294A] text-amber-400 flex items-center justify-center shrink-0">
                    <PhoneCall className="w-7 h-7" aria-hidden="true" />
                  </span>
                  <span>
                    <strong className="block text-2xl font-extrabold text-slate-950">
                      Someone is calling me
                    </strong>
                    <span className="block mt-1 text-lg text-slate-700">
                      Check the call one simple question at a time
                    </span>
                  </span>
                </span>
                <ChevronRight className="w-8 h-8 text-[#0F294A] shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => openScreen("paid")}
                className="min-h-[104px] w-full rounded-2xl border-2 border-amber-600 bg-amber-50 p-5 sm:p-6 text-left flex items-center justify-between gap-4 hover:bg-amber-100 active:scale-[0.99] transition-all"
              >
                <span className="flex items-center gap-4">
                  <span className="w-14 h-14 rounded-2xl bg-red-700 text-white flex items-center justify-center shrink-0">
                    <ShieldAlert className="w-7 h-7" aria-hidden="true" />
                  </span>
                  <span>
                    <strong className="block text-2xl font-extrabold text-slate-950">
                      I already paid or shared details
                    </strong>
                    <span className="block mt-1 text-lg text-slate-800">
                      Emergency steps and call 1930 right away
                    </span>
                  </span>
                </span>
                <ChevronRight className="w-8 h-8 text-red-800 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => openScreen("more")}
                className="min-h-[104px] w-full rounded-2xl border-2 border-slate-400 bg-white p-5 sm:p-6 text-left flex items-center justify-between gap-4 hover:bg-slate-100 active:scale-[0.99] transition-all"
              >
                <span className="flex items-center gap-4">
                  <span className="w-14 h-14 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
                    <HelpCircle className="w-7 h-7" aria-hidden="true" />
                  </span>
                  <span>
                    <strong className="block text-2xl font-extrabold text-slate-950">
                      More help
                    </strong>
                    <span className="block mt-1 text-lg text-slate-700">
                      Evidence for police, quiz, comparison, safety rules
                    </span>
                  </span>
                </span>
                <ChevronRight className="w-8 h-8 text-slate-800 shrink-0" aria-hidden="true" />
              </button>
            </nav>
          </div>
        )}

        {screen === "calling" && (
          <CheckCallSection
            callerText={callerText}
            onCallerTextChange={setCallerText}
            onOpenFamilyAlert={() => setFamilyDialogOpen(true)}
            onGoToEvidence={goToEvidence}
            onBackHome={goHome}
          />
        )}

        {screen === "paid" && (
          <PaidEmergencyScreen
            onBack={goHome}
            onHome={goHome}
            onOpenFamilyAlert={() => setFamilyDialogOpen(true)}
            onGoToEvidence={goToEvidence}
          />
        )}

        {screen === "more" && (
          <MoreHelpScreen
            subScreen={moreSubScreen}
            onSelectSubScreen={setMoreSubScreen}
            onHome={goHome}
            onOpenFamilyAlert={() => setFamilyDialogOpen(true)}
            callerNumber={evidenceCallerNumber}
            onCallerNumberChange={setEvidenceCallerNumber}
            internationalNumber={evidenceInternationalNumber}
            onInternationalNumberChange={setEvidenceInternationalNumber}
            dateTime={evidenceDateTime}
            onDateTimeChange={setEvidenceDateTime}
            whatWasSaid={evidenceWhatWasSaid}
            onWhatWasSaidChange={setEvidenceWhatWasSaid}
            paymentOrLink={evidencePaymentOrLink}
            onPaymentOrLinkChange={setEvidencePaymentOrLink}
          />
        )}
      </main>

      <footer className="border-t border-slate-300 bg-white mt-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-base text-slate-700">
          <div className="flex items-center gap-2 font-semibold text-slate-900">
            <ShieldCheck className="w-5 h-5 text-[#0F294A] shrink-0" aria-hidden="true" />
            <span>Pause Shield — Nothing you enter is saved or tracked.</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-bold">
            <a href="tel:1930" className="hover:text-slate-950 underline underline-offset-2">
              Call 1930
            </a>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-950 underline underline-offset-2"
            >
              cybercrime.gov.in
            </a>
          </div>
        </div>
      </footer>

      <FamilyAlertDialog
        isOpen={familyDialogOpen}
        onClose={() => setFamilyDialogOpen(false)}
      />
    </div>
  );
}
