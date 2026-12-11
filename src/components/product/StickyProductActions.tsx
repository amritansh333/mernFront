import { Download, PenLine } from "lucide-react";
import { Link } from "react-router-dom";
import type { MouseEvent } from "react";
import useFooterAwareSticky from "@/hooks/useFooterAwareSticky";
import type { ProductInterestContext } from "@/types/product";
import whatsappBg from "@/assets/whatsapp-bg.png";
import whatsappLogo from "@/assets/whatsapp-logo.svg";

interface StickyProductActionsProps {
  productType: "semi-finished" | "machine-components";
  onBrochureClick?: () => void;
  brochureAvailable?: boolean;
  quoteUrl?: string;
  quoteState?: { productInterest: ProductInterestContext };
  whatsAppUrl: string;
  downloadTarget?: "pdf" | "downloads";
  layout?: "full" | "sidebar";
  sidebarOffset?: number;
}

export default function StickyProductActions({
  productType,
  onBrochureClick,
  brochureAvailable,
  quoteUrl = "/contact",
  quoteState,
  whatsAppUrl,
  downloadTarget = productType === "machine-components" ? "downloads" : "pdf",
  layout = "full",
  sidebarOffset,
}: StickyProductActionsProps) {
  const { visible } = useFooterAwareSticky();
  if (!visible) return null;

  const scrollToDownloads = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    document.getElementById("downloads")?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  const widthClasses =
    layout === "sidebar"
      ? "left-0 right-0 w-full lg:left-72 lg:right-auto lg:w-[calc(100%-18rem)] xl:left-80 xl:w-[calc(100%-20rem)]"
      : "inset-x-0 w-full";

  return (
    <div
      data-product-actions
      className={`fixed bottom-0 z-[60] border-t border-white/30 px-3 pb-[calc(env(safe-area-inset-bottom)+0.65rem)] pt-3 shadow-[0_-8px_28px_rgba(31,127,168,0.12)] backdrop-blur-md ${widthClasses}`}
      style={
        sidebarOffset && layout === "sidebar"
          ? { left: sidebarOffset, width: `calc(100% - ${sidebarOffset}px)` }
          : undefined
      }
      role="region"
      aria-label="Product actions"
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-3 gap-2 sm:gap-4">
        <Link
          to={quoteUrl}
          state={quoteState}
          className="group inline-flex h-11 w-full items-center justify-center gap-1 rounded-2xl border border-[#279ECE] bg-gradient-to-r from-[#279ECE] to-[#1F7FA8] px-1 text-center text-[10px] font-semibold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#279ECE]/20 active:scale-[0.99] sm:h-12 sm:gap-1.5 sm:px-2 sm:text-sm"
        >
          <span>Request a Quote</span>
          <PenLine className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
        </Link>

        {onBrochureClick ? (
          <button
            type="button"
            onClick={onBrochureClick}
            aria-label={
              brochureAvailable === false
                ? "Brochure unavailable"
                : "Get Product Brochure"
            }
            className="group inline-flex h-11 w-full items-center justify-center gap-1 rounded-2xl border border-[#279ECE] bg-white/80 px-1 text-center text-[10px] font-semibold text-[#1F7FA8] shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-md active:scale-[0.99] sm:h-12 sm:gap-1.5 sm:px-2 sm:text-sm"
          >
            <span>Get Product Brochure</span>
            <Download className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
          </button>
        ) : downloadTarget === "downloads" ? (
          <a
            href="#downloads"
            onClick={scrollToDownloads}
            className="group inline-flex h-11 w-full items-center justify-center gap-1 rounded-2xl border border-[#279ECE] bg-white/80 px-1 text-center text-[10px] font-semibold text-[#1F7FA8] shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-md active:scale-[0.99] sm:h-12 sm:gap-1.5 sm:px-2 sm:text-sm"
          >
            <span>Get Product Brochure</span>
            <Download className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
          </a>
        ) : (
          <div aria-hidden="true" />
        )}

        <a
          href={whatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with Polyrib on WhatsApp"
          className="group inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-[#25D366]/70 bg-white px-1 text-center text-[10px] font-bold text-[#15803d] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#25D366]/30 hover:bg-[rgba(37,211,102,0.08)] hover:shadow-md active:scale-[0.99] sm:h-12 sm:gap-2 sm:px-2 sm:text-sm"
          style={{
            backgroundImage: `url(${whatsappBg})`,
            backgroundSize: "200%",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        >
          <span className="min-w-0 text-center leading-tight">
            Chat on WhatsApp
          </span>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#25D366]/35 bg-[#25D366] sm:h-8 sm:w-8">
            <img
              src={whatsappLogo}
              alt=""
              aria-hidden="true"
              className="h-full w-full object-cover"
            />
          </span>
        </a>
      </div>
    </div>
  );
}
