import { useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  PhoneCall,
  RotateCcw,
} from "lucide-react";
import {
  MAX_CALLER_TEXT_LENGTH,
  buildPoliceComplaintSummary,
  buildSummaryFilename,
  validateEvidenceInput,
} from "../shared/scamRules";

interface EvidenceSectionProps {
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

function getReadableNow(): string {
  const now = new Date();
  return now.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function EvidenceSection({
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
}: EvidenceSectionProps) {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [callerNumberTouched, setCallerNumberTouched] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);

  function handleClear() {
    onCallerNumberChange("");
    onInternationalNumberChange("");
    onDateTimeChange("");
    onWhatWasSaidChange("");
    onPaymentOrLinkChange("");
    setCallerNumberTouched(false);
    setErrorMessage(null);
    setSummary(null);
    setCopied(false);
  }

  function handleGenerate(event: React.FormEvent) {
    event.preventDefault();
    setErrorMessage(null);
    setCopied(false);
    setCallerNumberTouched(true);

    const validation = validateEvidenceInput({
      callerNumber,
      internationalNumber,
      dateTime,
      whatWasSaid,
      paymentOrLink,
    });

    if (!validation.ok) {
      setErrorMessage(validation.error);
      return;
    }

    const formatted = buildPoliceComplaintSummary(validation.data);
    setSummary(formatted);
    setTimeout(() => {
      summaryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  }

  async function handleCopySummary() {
    if (!summary) {
      return;
    }
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      setCopied(false);
    }
  }

  function handleDownloadSummary() {
    if (!summary) {
      return;
    }
    const blob = new Blob([summary], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = buildSummaryFilename();
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleGenerate}
        noValidate
        className="rounded-2xl border border-slate-300 bg-white p-5 sm:p-8 space-y-6"
      >
        <div className="border-b border-slate-200 pb-4">
          <h2 className="text-2xl font-bold text-slate-950 tracking-tight">
            Evidence for Police
          </h2>
          <p className="mt-1 text-base text-slate-700 leading-relaxed">
            Fill in whatever details you have to create a clear complaint summary. Nothing is saved or tracked.
          </p>
        </div>

        {/* 1. Caller's mobile number MUST be the first field */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5 space-y-3">
          <div className="flex items-baseline justify-between gap-3">
            <label
              htmlFor="evidence-caller-number"
              className="block text-lg font-bold text-slate-950"
            >
              Caller&apos;s mobile number (10-digit Indian number)
            </label>
            <span className="text-sm font-semibold text-slate-700 tabular-nums shrink-0">
              {callerNumber.length} / 10 digits
            </span>
          </div>
          <input
            id="evidence-caller-number"
            type="text"
            inputMode="numeric"
            pattern="\d{10}"
            autoComplete="off"
            maxLength={10}
            aria-invalid={callerNumberTouched && callerNumber.length > 0 && callerNumber.length < 10}
            aria-describedby="caller-number-hint"
            value={callerNumber}
            onChange={(e) => {
              setErrorMessage(null);
              const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);
              onCallerNumberChange(digitsOnly);
            }}
            onBlur={() => setCallerNumberTouched(true)}
            placeholder="Example: 9876543210 (digits only)"
            className={`w-full min-h-[54px] rounded-xl border-2 bg-white px-4 py-3 text-lg font-mono text-slate-950 placeholder:font-sans placeholder:text-slate-500 transition-colors ${
              callerNumberTouched && callerNumber.length > 0 && callerNumber.length < 10
                ? "border-red-700 focus:border-red-800"
                : "border-slate-300 focus:border-blue-700"
            }`}
          />
          {callerNumberTouched && callerNumber.length > 0 && callerNumber.length < 10 && (
            <p role="alert" className="text-base font-bold text-red-800">
              Please enter all 10 digits (currently {callerNumber.length} of 10 digits).
            </p>
          )}
          <p id="caller-number-hint" className="flex items-start gap-2 text-base font-semibold text-amber-950">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Reminder: This number may be fake or spoofed. Do not call it back. Report it on the government&apos;s Sanchar Saathi (Chakshu) portal.
            </span>
          </p>
        </div>

        {/* Optional separate field for overseas / non-10-digit callers */}
        <div>
          <label
            htmlFor="evidence-international-number"
            className="block text-lg font-bold text-slate-950 mb-1"
          >
            Other or international number (Optional)
          </label>
          <p id="intl-number-help" className="text-base text-slate-700 mb-2">
            Use this if the caller rang from abroad or with a country code (for example, +44 or +1).
          </p>
          <input
            id="evidence-international-number"
            type="tel"
            inputMode="tel"
            autoComplete="off"
            maxLength={40}
            aria-describedby="intl-number-help"
            value={internationalNumber}
            onChange={(e) => {
              setErrorMessage(null);
              onInternationalNumberChange(e.target.value);
            }}
            placeholder="Example: +44 7700 900077"
            className="w-full min-h-[54px] rounded-xl border-2 border-slate-300 bg-white px-4 py-3 text-lg font-mono text-slate-950 placeholder:font-sans placeholder:text-slate-500 focus:border-blue-700 transition-colors"
          />
        </div>

        {/* 2. Date and time */}
        <div>
          <label
            htmlFor="evidence-date-time"
            className="block text-lg font-bold text-slate-950 mb-2"
          >
            Date and time of the call
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="evidence-date-time"
              type="text"
              autoComplete="off"
              maxLength={80}
              value={dateTime}
              onChange={(e) => onDateTimeChange(e.target.value)}
              placeholder="Example: Today around 2:15 PM"
              className="flex-1 min-h-[54px] rounded-xl border-2 border-slate-300 bg-white px-4 py-3 text-lg text-slate-950 placeholder:text-slate-500 focus:border-blue-700 transition-colors"
            />
            <button
              type="button"
              onClick={() => onDateTimeChange(getReadableNow())}
              className="min-h-[54px] inline-flex items-center justify-center gap-2 rounded-xl border-2 border-slate-300 bg-slate-100 px-4 py-3 text-base font-bold text-slate-900 hover:bg-slate-200 transition-colors shrink-0"
            >
              <Clock className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Use Current Time</span>
            </button>
          </div>
        </div>

        {/* 3. What was said */}
        <div>
          <div className="flex items-baseline justify-between gap-3 mb-2">
            <label
              htmlFor="evidence-what-said"
              className="block text-lg font-bold text-slate-950"
            >
              What the caller said
            </label>
            <span className="text-sm text-slate-600 tabular-nums">
              {whatWasSaid.length} / {MAX_CALLER_TEXT_LENGTH}
            </span>
          </div>
          <textarea
            id="evidence-what-said"
            rows={4}
            maxLength={MAX_CALLER_TEXT_LENGTH}
            value={whatWasSaid}
            onChange={(e) => {
              setErrorMessage(null);
              onWhatWasSaidChange(e.target.value);
            }}
            placeholder="Example: Said they were from CBI Mumbai, claimed my Aadhaar was linked to a parcel, and threatened digital arrest..."
            className="w-full rounded-xl border-2 border-slate-300 bg-white p-4 text-lg leading-relaxed text-slate-950 placeholder:text-slate-500 focus:border-blue-700 transition-colors"
          />
        </div>

        {/* 4. Any UPI ID, bank account, or link */}
        <div>
          <label
            htmlFor="evidence-payment-link"
            className="block text-lg font-bold text-slate-950 mb-2"
          >
            UPI ID, bank account, or link the caller gave (if any)
          </label>
          <input
            id="evidence-payment-link"
            type="text"
            autoComplete="off"
            maxLength={300}
            value={paymentOrLink}
            onChange={(e) => {
              setErrorMessage(null);
              onPaymentOrLinkChange(e.target.value);
            }}
            placeholder="Example: verify123@upi or bank account number or website link"
            className="w-full min-h-[54px] rounded-xl border-2 border-slate-300 bg-white px-4 py-3 text-lg text-slate-950 placeholder:text-slate-500 focus:border-blue-700 transition-colors"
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
            className="min-h-[58px] flex-1 inline-flex items-center justify-center rounded-xl bg-blue-800 px-6 py-3.5 text-xl font-bold text-white hover:bg-blue-900 active:scale-[0.99] transition-all"
          >
            Create Complaint Summary
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="min-h-[58px] inline-flex items-center justify-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-5 py-3.5 text-base font-bold text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <RotateCcw className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Clear Form</span>
          </button>
        </div>
      </form>

      <div ref={summaryRef} aria-live="polite">
        {summary && (
          <section
            aria-labelledby="complaint-summary-heading"
            className="rounded-2xl border-2 border-slate-900 bg-white p-6 sm:p-8 space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3
                id="complaint-summary-heading"
                className="text-2xl font-bold text-slate-950"
              >
                Your Police Complaint Summary
              </h3>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="min-h-[50px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F294A] px-5 py-2.5 text-base sm:text-lg font-bold text-white hover:bg-[#163a68] transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-5 h-5 shrink-0" aria-hidden="true" />
                      <span>Summary Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-5 h-5 shrink-0" aria-hidden="true" />
                      <span>Copy Summary</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadSummary}
                  className="min-h-[50px] inline-flex items-center justify-center gap-2 rounded-xl border-2 border-[#0F294A] bg-amber-50 px-5 py-2.5 text-base sm:text-lg font-bold text-[#0F294A] hover:bg-amber-100 transition-colors"
                >
                  <Download className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>Download Summary (.txt)</span>
                </button>
              </div>
            </div>

            <pre className="whitespace-pre-wrap break-words rounded-xl border border-slate-300 bg-slate-50 p-5 text-base sm:text-lg leading-relaxed text-slate-950 font-sans">
              {summary}
            </pre>

            <div className="rounded-xl border border-amber-700 bg-amber-50 p-5 space-y-2.5">
              <h4 className="text-lg font-bold text-slate-950">
                Important Things to Keep &amp; Remember
              </h4>
              <ul className="list-disc pl-6 space-y-2 text-base text-slate-950 leading-relaxed">
                <li>
                  <strong>Keep screenshots and call logs:</strong> Save screenshots of any chats, UPI IDs, links, and your phone&apos;s call history.
                </li>
                <li>
                  <strong>Do not call the caller&apos;s number back:</strong> Scammers often use fake or spoofed numbers.
                </li>
                <li>
                  <strong>Report the number on Sanchar Saathi (Chakshu):</strong> Reporting suspected scam callers helps government authorities block those numbers.
                </li>
              </ul>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href="tel:1930"
                className="min-h-[56px] inline-flex items-center justify-center gap-2.5 rounded-xl bg-red-700 px-5 py-3 text-lg font-bold text-white hover:bg-red-800 transition-colors"
              >
                <PhoneCall className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Call 1930</span>
              </a>

              <a
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[56px] inline-flex items-center justify-center gap-2 rounded-xl border-2 border-slate-900 bg-white px-5 py-3 text-base font-bold text-slate-950 hover:bg-slate-100 transition-colors"
              >
                <span>Open cybercrime.gov.in</span>
                <ExternalLink className="w-5 h-5 shrink-0" aria-hidden="true" />
              </a>

              <a
                href="https://sancharsaathi.gov.in/sfc/"
                target="_blank"
                rel="noopener noreferrer"
                className="sm:col-span-2 min-h-[54px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-100 px-5 py-3 text-base font-bold text-slate-950 hover:bg-slate-200 transition-colors"
              >
                <span>Report Number on Sanchar Saathi (Chakshu)</span>
                <ExternalLink className="w-5 h-5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
