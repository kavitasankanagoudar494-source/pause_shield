import { ExternalLink, PhoneCall, ShieldCheck, Users } from "lucide-react";

interface EmergencyActionsProps {
  onOpenFamilyAlert: () => void;
  onOpenEvidence: () => void;
  activeTab: "check" | "evidence";
}

export function EmergencyActions({
  onOpenFamilyAlert,
  onOpenEvidence,
  activeTab,
}: EmergencyActionsProps) {
  return (
    <aside aria-label="Immediate help and safety rules" className="space-y-6">
      <section className="rounded-2xl border border-slate-300 bg-white p-6">
        <h2 className="text-xl font-bold text-slate-950 tracking-tight">
          Need Urgent Help Right Now?
        </h2>
        <p className="mt-1.5 text-base text-slate-700 leading-relaxed">
          Hang up first. Real police never arrest you on a phone or video call.
        </p>

        <div className="mt-5 space-y-3">
          <a
            href="tel:1930"
            className="min-h-[56px] w-full inline-flex items-center justify-center gap-3 rounded-xl bg-red-700 px-5 py-3.5 text-lg font-bold text-white hover:bg-red-800 active:scale-[0.99] transition-all"
          >
            <PhoneCall className="w-6 h-6 shrink-0" aria-hidden="true" />
            <span>
              Call <span className="font-mono tabular-nums">1930</span> (Cyber Helpline)
            </span>
          </a>

          <button
            type="button"
            onClick={onOpenFamilyAlert}
            className="min-h-[54px] w-full inline-flex items-center justify-center gap-3 rounded-xl bg-blue-800 px-5 py-3.5 text-lg font-bold text-white hover:bg-blue-900 active:scale-[0.99] transition-all"
          >
            <Users className="w-6 h-6 shrink-0" aria-hidden="true" />
            <span>Alert a Family Member</span>
          </button>

          <a
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[54px] w-full inline-flex items-center justify-center gap-2.5 rounded-xl border-2 border-slate-900 bg-white px-5 py-3 text-base font-bold text-slate-950 hover:bg-slate-100 transition-colors"
          >
            <span>Report at cybercrime.gov.in</span>
            <ExternalLink className="w-5 h-5 shrink-0" aria-hidden="true" />
          </a>

          {activeTab === "check" && (
            <button
              type="button"
              onClick={onOpenEvidence}
              className="min-h-[52px] w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-100 px-5 py-3 text-base font-bold text-slate-900 hover:bg-slate-200 transition-colors"
            >
              <span>Prepare Evidence for Police</span>
            </button>
          )}
        </div>
      </section>

      <section
        id="safety-rules"
        className="rounded-2xl border border-slate-300 bg-slate-100 p-6"
      >
        <div className="flex items-center gap-2.5 mb-3">
          <ShieldCheck className="w-6 h-6 text-blue-900 shrink-0" aria-hidden="true" />
          <h2 className="text-xl font-bold text-slate-950">3 Facts Scammers Hide</h2>
        </div>

        <ul className="space-y-4 text-base text-slate-900 leading-relaxed">
          <li>
            <strong className="font-bold block text-slate-950">
              1. There is NO &ldquo;digital arrest&rdquo; in Indian law.
            </strong>
            Police, CBI, customs, and courts never hold people hostage on WhatsApp, Skype, or phone calls.
          </li>
          <li>
            <strong className="font-bold block text-slate-950">
              2. Government officers never ask for money or OTPs.
            </strong>
            Nobody ever asks you to transfer money to a &ldquo;safe&rdquo; or &ldquo;verification&rdquo; account.
          </li>
          <li>
            <strong className="font-bold block text-slate-950">
              3. Nothing on this website is saved.
            </strong>
            Pause Shield never tracks you and never stores your phone number, answers, or messages.
          </li>
        </ul>
      </section>
    </aside>
  );
}
