import { useState } from "react";
import { FileText, PhoneCall, Shield, ShieldCheck } from "lucide-react";
import { CheckCallSection } from "./components/CheckCallSection";
import { EmergencyActions } from "./components/EmergencyActions";
import { EvidenceSection } from "./components/EvidenceSection";
import { FamilyAlertDialog } from "./components/FamilyAlertDialog";

type ActiveTab = "check" | "evidence";

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("check");
  const [callerText, setCallerText] = useState("");
  const [evidenceCallerNumber, setEvidenceCallerNumber] = useState("");
  const [evidenceInternationalNumber, setEvidenceInternationalNumber] = useState("");
  const [evidenceDateTime, setEvidenceDateTime] = useState("");
  const [evidenceWhatWasSaid, setEvidenceWhatWasSaid] = useState("");
  const [evidencePaymentOrLink, setEvidencePaymentOrLink] = useState("");
  const [familyDialogOpen, setFamilyDialogOpen] = useState(false);

  function goToEvidence() {
    if (!evidenceWhatWasSaid.trim() && callerText.trim()) {
      setEvidenceWhatWasSaid(callerText);
    }
    setActiveTab("evidence");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-950">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-blue-800 focus:px-4 focus:py-2 focus:text-white focus:font-bold"
      >
        Skip to main content
      </a>

      {/* Clean 3-zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-300 bg-white/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab("check");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="text-xl font-extrabold tracking-tight text-slate-950 whitespace-nowrap shrink-0"
          >
            Pause Shield
          </a>

          <nav
            aria-label="Main sections"
            className="hidden md:flex items-center gap-6 text-base font-semibold text-slate-700"
          >
            <button
              type="button"
              onClick={() => setActiveTab("check")}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors ${
                activeTab === "check"
                  ? "text-slate-950 underline decoration-2 underline-offset-4"
                  : "hover:text-slate-950"
              }`}
            >
              Check a Call
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("evidence")}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors ${
                activeTab === "evidence"
                  ? "text-slate-950 underline decoration-2 underline-offset-4"
                  : "hover:text-slate-950"
              }`}
            >
              Evidence for Police
            </button>
            <a
              href="#safety-rules"
              className="py-1 hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              Safety Rules
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <a
              href="tel:1930"
              className="min-h-[40px] inline-flex items-center gap-2 rounded-xl bg-red-700 px-4 py-2 text-sm sm:text-base font-bold text-white hover:bg-red-800 transition-colors whitespace-nowrap shrink-0"
            >
              <PhoneCall className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                Call <span className="font-mono tabular-nums">1930</span>
              </span>
            </a>
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {/* Calming Home Banner */}
        <section
          id="top"
          className="rounded-2xl border-2 border-slate-900 bg-white p-6 sm:p-8 mb-6 sm:mb-8"
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                <span>Digital Arrest Scam Help</span>
                <span aria-hidden="true">·</span>
                <span>Nothing is saved or tracked</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold text-slate-950 leading-[1.15] tracking-tight text-balance">
                Pause. Don&apos;t pay or share anything yet.
              </h1>
              <p className="mt-3 text-lg sm:text-xl text-slate-800 leading-relaxed">
                Take one deep breath. Real police, CBI, or courts never arrest people on a phone or video call. Answer a few quick questions below or prepare details for the police.
              </p>
            </div>

            {/* Primary Mode Switcher (Thumb & Keyboard Friendly) */}
            <div
              role="tablist"
              aria-label="Choose what you want to do"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 shrink-0 lg:w-72"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "check"}
                onClick={() => setActiveTab("check")}
                className={`min-h-[54px] inline-flex items-center justify-center gap-2.5 rounded-xl border-2 px-5 py-3 text-lg font-bold whitespace-nowrap shrink-0 transition-colors ${
                  activeTab === "check"
                    ? "border-blue-800 bg-blue-800 text-white"
                    : "border-slate-300 bg-slate-50 text-slate-950 hover:bg-slate-100"
                }`}
              >
                <Shield className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Check a Call</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "evidence"}
                onClick={() => setActiveTab("evidence")}
                className={`min-h-[54px] inline-flex items-center justify-center gap-2.5 rounded-xl border-2 px-5 py-3 text-lg font-bold whitespace-nowrap shrink-0 transition-colors ${
                  activeTab === "evidence"
                    ? "border-blue-800 bg-blue-800 text-white"
                    : "border-slate-300 bg-slate-50 text-slate-950 hover:bg-slate-100"
                }`}
              >
                <FileText className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Evidence for Police</span>
              </button>
            </div>
          </div>
        </section>

        {/* Main 2-Column Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          <div className="lg:col-span-7">
            {activeTab === "check" ? (
              <CheckCallSection
                callerText={callerText}
                onCallerTextChange={setCallerText}
                onOpenFamilyAlert={() => setFamilyDialogOpen(true)}
                onGoToEvidence={goToEvidence}
              />
            ) : (
              <EvidenceSection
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
          </div>

          <div className="lg:col-span-5 lg:sticky lg:top-20">
            <EmergencyActions
              activeTab={activeTab}
              onOpenFamilyAlert={() => setFamilyDialogOpen(true)}
              onOpenEvidence={goToEvidence}
            />
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-300 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-slate-700">
          <div className="flex items-center gap-2 font-semibold text-slate-900">
            <ShieldCheck className="w-5 h-5 text-blue-800 shrink-0" aria-hidden="true" />
            <span>Pause Shield — Privacy-first scam check. No data is stored or tracked.</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-semibold">
            <a href="tel:1930" className="hover:text-slate-950 underline underline-offset-2">
              Helpline 1930
            </a>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-950 underline underline-offset-2"
            >
              cybercrime.gov.in
            </a>
            <a
              href="https://sancharsaathi.gov.in/sfc/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-950 underline underline-offset-2"
            >
              Sanchar Saathi (Chakshu)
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
