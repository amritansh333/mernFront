import { useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import PdfViewerOverlay from "@/components/brochure/PdfViewerOverlay";

const formatProductName = (slug: string) =>
  slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

export default function BrochureViewerPage() {
  const { productSlug = "", brochureSlug = "" } = useParams();
  const navigate = useNavigate();
  const productName = useMemo(
    () =>
      brochureSlug
        ? formatProductName(brochureSlug) || "Brochure"
        : formatProductName(productSlug) || "Product",
    [productSlug, brochureSlug],
  );

  useEffect(() => {
    document.title = `${productName} Brochure | Khanna Polyrib`;
  }, [productName]);

  const handleClose = () => {
    window.close();
    window.setTimeout(() => navigate("/", { replace: true }), 50);
  };

  return (
    <PdfViewerOverlay
      productName={productName}
      productSlug={productSlug}
      brochureSlug={brochureSlug || undefined}
      publicLandingUrl={window.location.origin}
      onClose={handleClose}
      onUnauthorized={() => navigate("/", { replace: true })}
    />
  );
}
