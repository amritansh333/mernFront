import ApplicationsSection from "@/components/machine-components/ApplicationsSection";
import SpecificationsSection from "@/components/machine-components/SpecificationsSection";
import HeroSection from "@/components/machine-components/HeroSection";
//import ProductCardsSection from "@/components/machine-components/ProductCardsSection";
import IndustriesMarquee from "@/components/machine-components/IndustriesMarquee";
import type {
  MachineComponentDownload,
  MachineComponentProduct,
  MachineComponentValue,
  MachineSidebarNode,
} from "@/types/machineComponent";
import type { ProductInterestContext } from "@/types/product";

interface ProductRendererProps {
  product?: MachineComponentProduct;
  products?: Record<string, MachineComponentProduct>;
  sidebar?: MachineSidebarNode[];
  quoteState?: { productInterest: ProductInterestContext };
}

function normalizeTextList(value?: string | string[]) {
  if (Array.isArray(value)) {
    return value.filter((item) => typeof item === "string" && item.trim());
  }

  return typeof value === "string" && value.trim() ? [value] : [];
}

function normalizeStringList(value?: string[]) {
  return value?.filter((item) => typeof item === "string" && item.trim()) ?? [];
}

function hasSpecifications(
  specifications?: Record<string, MachineComponentValue>,
) {
  return Boolean(
    specifications &&
    Object.values(specifications).some((value) => {
      if (Array.isArray(value)) return value.some(Boolean);
      return value !== null && value !== undefined && value !== "";
    }),
  );
}

function getDownloads(
  product?: MachineComponentProduct,
): MachineComponentDownload[] {
  return product?.downloads ?? product?.machineComponentData?.downloads ?? [];
}

export default function ProductRenderer({
  product,
  products,
  sidebar,
  quoteState,
}: ProductRendererProps) {
  const description = normalizeTextList(product?.description);

  const machineApplications = normalizeStringList(
    product?.machineComponentData?.applications,
  );

  const applications =
    machineApplications.length > 0
      ? machineApplications
      : normalizeStringList(product?.applications);

  const machineSpecifications = product?.machineComponentData?.specifications;

  const downloads = getDownloads(product);
  //const isLandingPage = product?.slug === "thermoplastics-machine-components";

  const specifications = machineSpecifications ?? product?.specifications;

  const showFullInformation = false;

  return (
    <>
      <HeroSection
        title={product?.name}
        description={description}
        image={product?.image}
        images={product?.images}
        primaryImageId={product?.primaryImageId}
        features={normalizeStringList(product?.keyFeatures)}
        downloads={downloads}
        materials={product.materials ?? []}
        showActionButtons
        quoteState={quoteState}
      />

      <SpecificationsSection specifications={specifications} />

      <ApplicationsSection applications={applications} />

      {/* Related Industries Marquee */}
      <IndustriesMarquee industries={product?.industries} />
    </>
  );
}
