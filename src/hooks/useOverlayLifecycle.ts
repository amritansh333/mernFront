import { useEffect } from "react";

let activeOverlayCount = 0;
let previousHtmlOverflow = "";
let previousBodyOverflow = "";
let previousBodyPaddingRight = "";

const enterOverlay = () => {
  if (activeOverlayCount === 0) {
    previousHtmlOverflow = document.documentElement.style.overflow;
    previousBodyOverflow = document.body.style.overflow;
    previousBodyPaddingRight = document.body.style.paddingRight;

    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    document.body.setAttribute("data-overlay-open", "true");
  }

  activeOverlayCount += 1;
};

const exitOverlay = () => {
  activeOverlayCount = Math.max(0, activeOverlayCount - 1);

  if (activeOverlayCount === 0) {
    document.documentElement.style.overflow = previousHtmlOverflow;
    document.body.style.overflow = previousBodyOverflow;
    document.body.style.paddingRight = previousBodyPaddingRight;
    document.body.removeAttribute("data-overlay-open");
  }
};

export default function useOverlayLifecycle(open: boolean) {
  useEffect(() => {
    if (!open) return;

    enterOverlay();
    return exitOverlay;
  }, [open]);
}
