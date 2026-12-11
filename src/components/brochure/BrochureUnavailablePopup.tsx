import { useEffect, useRef } from "react";
import { Download, X } from "lucide-react";
import OverlayPortal from "@/components/overlay/OverlayPortal";
import useOverlayLifecycle from "@/hooks/useOverlayLifecycle";

interface BrochureUnavailablePopupProps {
  open: boolean;
  productName: string;
  onClose: () => void;
}

export default function BrochureUnavailablePopup({
  open,
  productName,
  onClose,
}: BrochureUnavailablePopupProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useOverlayLifecycle(open);

  useEffect(() => {
    if (!open) return;

    closeRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <OverlayPortal>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="brochure-unavailable-title"
        className="fixed inset-0 z-[120] flex items-center justify-center px-4"
        onClick={onClose}
      >
        <div className="absolute inset-0 bg-slate-950/45 backdrop-blur-sm" />
        <div
          className="relative w-full max-w-md rounded-2xl border border-[#279ECE]/25 bg-white p-6 text-center shadow-[0_20px_60px_rgba(31,127,168,0.25)]"
          onClick={(event) => event.stopPropagation()}
        >
          <button
            ref={closeRef}
            type="button"
            aria-label="Close brochure unavailable message"
            onClick={onClose}
            className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-[#F3FAFD] hover:text-[#1F7FA8]"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#279ECE]/30 bg-[#F3FAFD] text-[#1F7FA8]">
            <Download className="h-6 w-6" />
          </div>
          <h2
            id="brochure-unavailable-title"
            className="pr-6 text-lg font-semibold text-slate-900"
          >
            {productName} Brochure not available!
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="mt-5 h-11 w-full rounded-xl border border-[#279ECE] bg-gradient-to-r from-[#279ECE] to-[#1F7FA8] px-4 text-sm font-semibold text-white transition-all hover:shadow-md"
          >
            Close
          </button>
        </div>
      </div>
    </OverlayPortal>
  );
}
