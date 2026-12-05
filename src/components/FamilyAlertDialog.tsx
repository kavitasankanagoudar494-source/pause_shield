import { useEffect, useRef, useState } from "react";
import { Check, Copy, MessageSquare, Share2, X } from "lucide-react";

interface FamilyAlertDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

const DEFAULT_FAMILY_MESSAGE =
  "Please call me right now. Someone called me claiming to be police or CBI and told me not to hang up or to pay money. I have paused and need your help to check this.";

export function FamilyAlertDialog({ isOpen, onClose }: FamilyAlertDialogProps) {
  const [message, setMessage] = useState(DEFAULT_FAMILY_MESSAGE);
  const [copied, setCopied] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    setCopied(false);
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const trimmedMessage = message.trim() || DEFAULT_FAMILY_MESSAGE;
  const encodedMessage = encodeURIComponent(trimmedMessage);
  const whatsappUrl = `https://wa.me/?text=${encodedMessage}`;
  const smsUrl = `sms:?&body=${encodedMessage}`;
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(trimmedMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      setCopied(false);
    }
  }

  async function handleNativeShare() {
    if (!canShare) {
      return;
    }
    try {
      await navigator.share({
        title: "Need help checking a suspicious call",
        text: trimmedMessage,
      });
    } catch {
      // User cancelled share sheet
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="family-dialog-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2
              id="family-dialog-title"
              className="text-2xl font-bold text-slate-950 tracking-tight"
            >
              Alert a Family Member
            </h2>
            <p className="mt-1 text-base text-slate-700">
              Send this ready message to someone you trust so they can call you right away.
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close family alert dialog"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-slate-900 hover:bg-slate-100 transition-colors shrink-0"
          >
            <X className="w-6 h-6" aria-hidden="true" />
          </button>
        </div>

        <label
          htmlFor="family-alert-message"
          className="block text-base font-semibold text-slate-900 mb-2"
        >
          Message to send (you can edit it)
        </label>
        <textarea
          id="family-alert-message"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value.slice(0, 600))}
          className="w-full rounded-xl border-2 border-slate-300 bg-slate-50 p-4 text-lg leading-relaxed text-slate-950 focus:border-blue-700 focus:bg-white transition-colors"
        />

        <div className="mt-5 grid grid-cols-1 gap-3">
          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[52px] w-full inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#0F294A] px-5 py-3 text-lg font-bold text-white hover:bg-[#163a68] active:scale-[0.99] transition-all"
          >
            {copied ? (
              <>
                <Check className="w-5 h-5" aria-hidden="true" />
                <span>Message Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-5 h-5" aria-hidden="true" />
                <span>Copy Message</span>
              </>
            )}
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[52px] inline-flex items-center justify-center gap-2 rounded-xl border-2 border-slate-900 bg-white px-4 py-3 text-base font-bold text-slate-950 hover:bg-slate-100 transition-colors"
            >
              <MessageSquare className="w-5 h-5" aria-hidden="true" />
              <span>Send on WhatsApp</span>
            </a>

            <a
              href={smsUrl}
              className="min-h-[52px] inline-flex items-center justify-center gap-2 rounded-xl border-2 border-slate-900 bg-white px-4 py-3 text-base font-bold text-slate-950 hover:bg-slate-100 transition-colors"
            >
              <MessageSquare className="w-5 h-5" aria-hidden="true" />
              <span>Send as SMS</span>
            </a>
          </div>

          {canShare && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-100 px-4 py-2.5 text-base font-semibold text-slate-900 hover:bg-slate-200 transition-colors"
            >
              <Share2 className="w-5 h-5" aria-hidden="true" />
              <span>Share Using Another App</span>
            </button>
          )}
        </div>

        <p className="sr-only" aria-live="polite">
          {copied ? "Family alert message copied to clipboard." : ""}
        </p>
      </div>
    </div>
  );
}
