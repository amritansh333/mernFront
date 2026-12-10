import { createPortal } from "react-dom";
import type { ReactNode } from "react";

interface OverlayPortalProps {
  children: ReactNode;
  className?: string;
}

export default function OverlayPortal({
  children,
  className = "",
}: OverlayPortalProps) {
  return createPortal(
    <div className={`overlay-root ${className}`}>{children}</div>,
    document.body,
  );
}
