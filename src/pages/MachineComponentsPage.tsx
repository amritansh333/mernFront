import { useCallback, useEffect, useState } from "react";
import { Menu, Search, ArrowRight, Boxes } from "lucide-react";
import { useLocation } from "react-router-dom";
import MachineSidebar from "@/components/machine-components/MachineSidebar";
import type { MachineSidebarNode } from "@/types/machineComponent";
import ProductRenderer from "@/components/machine-components/ProductRenderer";
import DocumentationCTA from "@/components/machine-components/DocumentationCTA";
import { BrochureModal, BrochureUnavailablePopup } from "@/components/brochure";
import type { BrochureProductContext } from "@/components/brochure/types";
import LoadingState from "@/components/machine-components/LoadingState";
import EmptyState from "@/components/machine-components/EmptyState";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from "@/components/ui/sheet";
import SidebarSearch from "@/components/machine-components/SidebarSearch";
import { useMachineComponents } from "@/hooks/useMachineComponents";
import { Link } from "react-router-dom";
import { buildMachineComponentBreadcrumbs } from "@/lib/machineComponentBreadcrumbs";

import PCClearBasePlateLouversSection from "@/components/machine-components/PCClearBasePlateLouversSection";

import { resolveApiAssetUrl } from "@/lib/assetUrl";
import StickyProductActions from "@/components/product/StickyProductActions";
import { getMachineComponentsRootPath } from "@/lib/product-experience/machineComponentRoutes";
import { normalizeProductPath } from "@/lib/product-experience/paths";
import useOverlayLifecycle from "@/hooks/useOverlayLifecycle";

const MACHINE_COMPONENTS_WHATSAPP_MESSAGE =
  "Hello Polyrib Team, I would like to know more about your products and services.";
const MACHINE_COMPONENTS_WHATSAPP_URL = `https://wa.me/919936794816?text=${encodeURIComponent(MACHINE_COMPONENTS_WHATSAPP_MESSAGE)}`;

export default function MachineComponentsPage() {
  const {
    machineData,
    selectedSlug,
    selectedProduct,
    setSelectedSlug,
    loading,
    error,
  } = useMachineComponents();
  const location = useLocation();
  const isOverviewPage =
    normalizeProductPath(location.pathname) ===
    getMachineComponentsRootPath(machineData);
  const productInterest = selectedProduct
    ? {
        category: selectedProduct.hierarchy?.category?.name,
        ...(isOverviewPage
          ? {}
          : {
              subcategory: selectedProduct.hierarchy?.subCategory?.name,
              brand: selectedProduct.hierarchy?.brand?.name,
              product: selectedProduct.name,
            }),
      }
    : undefined;
  const quoteState =
    productInterest &&
    Object.values(productInterest).some(
      (value) => typeof value === "string" && value.trim(),
    )
      ? { productInterest }
      : undefined;
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  // Brochure modal state for Ripla direct-route handling
  const [isBrochureOpen, setIsBrochureOpen] = useState(false);
  const [brochureProductContext, setBrochureProductContext] =
    useState<BrochureProductContext | null>(null);
  const [isBrochureUnavailableOpen, setIsBrochureUnavailableOpen] =
    useState(false);
  const [search, setSearch] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useOverlayLifecycle(isDrawerOpen || isSearchOpen);
  const filteredCount = Object.values(machineData?.products ?? {}).filter(
    (product) => product.name.toLowerCase().includes(search.toLowerCase()),
  ).length;

  const relatedProducts = (() => {
    if (!selectedProduct || !machineData?.sidebar || !machineData?.products) {
      return [];
    }

    // Find the subcategory that contains the selected product
    let siblingSlugs: string[] = [];

    const findSubcategory = (nodes: MachineSidebarNode[]): boolean => {
      for (const node of nodes) {
        if (!node.children?.length) continue;

        // Check if this subcategory directly contains the selected product
        const hasSelected = node.children.some(
          (child: MachineSidebarNode) => child.slug === selectedProduct.slug,
        );

        if (hasSelected) {
          siblingSlugs = node.children
            .map((child: MachineSidebarNode) => child.slug)
            .filter((slug): slug is string => Boolean(slug));

          return true;
        }

        if (findSubcategory(node.children)) {
          return true;
        }
      }

      return false;
    };

    findSubcategory(machineData.sidebar);

    return siblingSlugs
      .filter((slug) => slug !== selectedProduct.slug)
      .map((slug) => machineData.products[slug])
      .filter(Boolean);
  })();

  useEffect(() => {
    const seo = selectedProduct?.seo ?? machineData?.seo;
    const title = seo?.title || selectedProduct?.name;
    const description = seo?.description;
    const keywords = Array.isArray(seo?.keywords)
      ? seo.keywords.filter(Boolean).join(", ")
      : seo?.keywords;
    const canonical = seo?.canonical;
    const previousTitle = document.title;
    const previousDescription = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]',
    );
    const previousDescriptionContent = previousDescription?.content;
    const previousKeywords = document.querySelector<HTMLMetaElement>(
      'meta[name="keywords"]',
    );
    const previousKeywordsContent = previousKeywords?.content;
    const previousCanonical = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );
    const previousCanonicalHref = previousCanonical?.href;
    let createdDescription = false;
    let createdKeywords = false;
    let createdCanonical = false;

    if (title) {
      document.title = title;
    }

    if (description) {
      let metaDescription = previousDescription;

      if (!metaDescription) {
        metaDescription = document.createElement("meta");
        metaDescription.name = "description";
        document.head.appendChild(metaDescription);
        createdDescription = true;
      }

      metaDescription.content = description;
    }

    if (keywords) {
      let metaKeywords = previousKeywords;

      if (!metaKeywords) {
        metaKeywords = document.createElement("meta");
        metaKeywords.name = "keywords";
        document.head.appendChild(metaKeywords);
        createdKeywords = true;
      }

      metaKeywords.content = keywords;
    }

    if (canonical) {
      let canonicalLink = previousCanonical;

      if (!canonicalLink) {
        canonicalLink = document.createElement("link");
        canonicalLink.rel = "canonical";
        document.head.appendChild(canonicalLink);
        createdCanonical = true;
      }

      canonicalLink.href = canonical;
    }

    return () => {
      document.title = previousTitle;

      if (createdDescription) {
        document
          .querySelector<HTMLMetaElement>('meta[name="description"]')
          ?.remove();
      } else if (
        previousDescription &&
        previousDescriptionContent !== undefined
      ) {
        previousDescription.content = previousDescriptionContent;
      }

      if (createdKeywords) {
        document
          .querySelector<HTMLMetaElement>('meta[name="keywords"]')
          ?.remove();
      } else if (previousKeywords && previousKeywordsContent !== undefined) {
        previousKeywords.content = previousKeywordsContent;
      }

      if (createdCanonical) {
        document
          .querySelector<HTMLLinkElement>('link[rel="canonical"]')
          ?.remove();
      } else if (previousCanonical && previousCanonicalHref !== undefined) {
        previousCanonical.href = previousCanonicalHref;
      }
    };
  }, [machineData?.seo, selectedProduct?.name, selectedProduct?.seo]);

  useEffect(() => {
    if (!selectedSlug) return;

    window.scrollTo({ top: 0, behavior: "smooth" });

    setIsDrawerOpen(false);
    setIsSearchOpen(false);
    setIsBrochureOpen(false);
    setIsBrochureUnavailableOpen(false);
    setBrochureProductContext(null);
  }, [selectedSlug]);

  // When routed directly to a Ripla product URL, ensure brochure modal opens
  // and the canonical productId is taken from the global machineData.products entry.
  // Use effect so this logic runs on navigation.
  const slugLower = String(selectedProduct?.slug || "").toLowerCase();
  const subCategorySlug = selectedProduct?.hierarchy?.subCategory?.slug;
  const isRiplaBrochureProduct =
    (slugLower.includes("ripla") ||
      slugLower.includes("cutrite") ||
      slugLower.includes("pop") ||
      slugLower.includes("pads")) &&
    (subCategorySlug === "cutting-board" ||
      subCategorySlug === "chopping-board" ||
      subCategorySlug === "pop" ||
      subCategorySlug === "pads");

  const canonicalSelectedProduct =
    machineData?.products?.[selectedProduct?.slug || ""];
  const assignedBrochureId =
    typeof canonicalSelectedProduct?.brochureId === "string"
      ? canonicalSelectedProduct.brochureId.trim()
      : typeof selectedProduct?.brochureId === "string"
        ? selectedProduct.brochureId.trim()
        : "";
  const brochureAvailable =
    assignedBrochureId.length > 0 &&
    canonicalSelectedProduct?.hasBrochure !== false &&
    selectedProduct?.hasBrochure !== false;

  const handleOpenBrochure = useCallback(() => {
    if (!selectedProduct) return;

    const canonical = machineData?.products?.[selectedProduct.slug || ""];
    const brochureId =
      typeof canonical?.brochureId === "string"
        ? canonical.brochureId.trim()
        : typeof selectedProduct.brochureId === "string"
          ? selectedProduct.brochureId.trim()
          : "";
    const hasAssignedBrochure =
      brochureId.length > 0 &&
      canonical?.hasBrochure !== false &&
      selectedProduct.hasBrochure !== false;

    if (!hasAssignedBrochure) {
      setIsBrochureOpen(false);
      setIsBrochureUnavailableOpen(true);
      return;
    }

    const canonicalId =
      canonical?._id ||
      selectedProduct._id ||
      (canonical as unknown as { id?: string })?.id ||
      (selectedProduct as unknown as { id?: string })?.id ||
      undefined;
    const breadcrumbs = buildMachineComponentBreadcrumbs(
      machineData,
      selectedProduct.slug || "",
      location.pathname,
    )
      .map((breadcrumb) => breadcrumb.label)
      .filter((label) => label && label !== "Home");
    const currentRoute = `${location.pathname}${location.search}${location.hash}`;

    setBrochureProductContext({
      productId: canonicalId,
      productSlug: selectedProduct.slug,
      productName: selectedProduct.name,
      breadcrumbLabels:
        breadcrumbs.length > 0 ? breadcrumbs : [selectedProduct.name || ""],
      currentRoute,
    });
    setIsBrochureUnavailableOpen(false);
    setIsBrochureOpen(true);
  }, [
    location.hash,
    location.pathname,
    location.search,
    machineData,
    selectedProduct,
  ]);

  useEffect(() => {
    if (!isRiplaBrochureProduct) return;
    handleOpenBrochure();
  }, [handleOpenBrochure, isRiplaBrochureProduct, selectedProduct?.slug]);

  if (loading) return <LoadingState />;
  if (error)
    return (
      <EmptyState title="Unable to load Machine Components" message={error} />
    );

  if (machineData?.experience !== "machine_components") {
    return (
      <EmptyState
        title="Machine Components unavailable"
        message="The requested product experience is not available."
      />
    );
  }

  if (!selectedProduct) {
    return (
      <EmptyState
        title="No Machine Component selected"
        message="Product information is not available for this selection."
      />
    );
  }

  if (isRiplaBrochureProduct) {
    // Render the page shell but do not render the detailed ProductRenderer or DocumentationCTA.
    // The BrochureModal will be open and takes care of the OTP/brochure flow.
    return (
      <main className="pt-16">
        <div className="flex min-h-[calc(100vh-4rem)]">
          <div className="hidden w-72 shrink-0 lg:block xl:w-80">
            <div className="sticky top-16 h-[calc(100vh-4rem)]">
              <MachineSidebar
                sidebar={machineData?.sidebar}
                products={machineData?.products}
                selectedSlug={selectedSlug}
                setSelectedSlug={setSelectedSlug}
                search={search}
                setSearch={setSearch}
              />
            </div>
          </div>

          <section className="min-w-0 flex-1">
            {/* Keep header and controls consistent */}
            <div className="mx-auto max-w-7xl px-5 pb-6 lg:px-10">
              {/* Brochure modal used for Ripla direct-route */}
              <BrochureModal
                open={isBrochureOpen}
                onOpenChange={setIsBrochureOpen}
                productContext={
                  brochureProductContext || { currentRoute: location.pathname }
                }
              />
              <BrochureUnavailablePopup
                open={isBrochureUnavailableOpen}
                productName={selectedProduct.name || "Product"}
                onClose={() => setIsBrochureUnavailableOpen(false)}
              />
            </div>
          </section>
        </div>
        <StickyProductActions
          productType="machine-components"
          quoteUrl="/contact"
          quoteState={quoteState}
          whatsAppUrl={MACHINE_COMPONENTS_WHATSAPP_URL}
          downloadTarget="downloads"
          brochureAvailable={brochureAvailable}
          onBrochureClick={handleOpenBrochure}
          layout="sidebar"
        />
      </main>
    );
  }

  const pageTexture = {
    backgroundColor: "#FFFFFF",
    backgroundImage: `
    linear-gradient(
      90deg,
      #FFFFFF 0%,
      #FDFEFF 25%,
      #F5FAFC 55%,
      #EAF5F9 80%,
      #E3F1F7 100%
    )
  `,
  };

  return (
    <main className="min-h-screen bg-white pt-16" style={pageTexture}>
      <div className="flex min-h-[calc(100vh-4rem)]">
        <div className="hidden w-72 shrink-0 lg:block xl:w-80">
          <div className="sticky top-16 h-[calc(100vh-4rem)]">
            <MachineSidebar
              sidebar={machineData?.sidebar}
              products={machineData?.products}
              selectedSlug={selectedSlug}
              setSelectedSlug={setSelectedSlug}
              search={search}
              setSearch={setSearch}
            />
          </div>
        </div>

        <section className="min-w-0 flex-1">
          <div className="sticky top-16 z-20 border-b border-divider px-4 py-3 lg:hidden backdrop-blur-md">
            {/* ================= TABLET ================= */}
            <div className="hidden sm:flex items-center justify-between">
              {/* Explore */}

              <Sheet open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    className="h-11 px-5 whitespace-nowrap border-[#A9D8EB] hover:border-[#A9D8EB] rounded-xl"
                  >
                    <Menu className="mr-2 h-4 w-4" />
                    Explore Our Range
                  </Button>
                </SheetTrigger>

                <SheetContent side="left" className="w-[88vw] max-w-sm p-0">
                  <SheetHeader className="sr-only">
                    <SheetTitle>Machine Components Navigation</SheetTitle>
                  </SheetHeader>

                  <MachineSidebar
                    sidebar={machineData?.sidebar}
                    products={machineData?.products}
                    selectedSlug={selectedSlug}
                    setSelectedSlug={setSelectedSlug}
                    search={search}
                    setSearch={setSearch}
                  />
                </SheetContent>
              </Sheet>

              {/* Search */}

              <Sheet open={isSearchOpen} onOpenChange={setIsSearchOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    className="h-11 px-5 whitespace-nowrap border-[#A9D8EB] hover:border-[#A9D8EB] rounded-xl"
                  >
                    <Search className="mr-2 h-4 w-4" />
                    Search Products
                  </Button>
                </SheetTrigger>

                <SheetContent side="top">
                  <SheetHeader className="mb-4">
                    <SheetTitle>Search Products</SheetTitle>
                  </SheetHeader>

                  <SidebarSearch
                    value={search}
                    onChange={setSearch}
                    totalProducts={filteredCount}
                    onSearch={() => {
                      setIsSearchOpen(false);
                      setIsDrawerOpen(true);
                    }}
                  />
                </SheetContent>
              </Sheet>
            </div>

            {/* ================= MOBILE L + MOBILE M ================= */}

            <div className="hidden min-[360px]:flex sm:hidden items-center gap-2">
              {/* Explore */}

              <Sheet open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    className="
                      h-11
                      flex-1
                      min-w-0
                      justify-center
                      border-[#A9D8EB]
                      hover:border-[#A9D8EB]
                      rounded-xl
                  "
                  >
                    <Menu className="mr-2 h-4 w-4" />
                    Explore Our Range
                  </Button>
                </SheetTrigger>

                <SheetContent side="left" className="w-[88vw] max-w-sm p-0">
                  <SheetHeader className="sr-only">
                    <SheetTitle>Machine Components Navigation</SheetTitle>
                  </SheetHeader>

                  <MachineSidebar
                    sidebar={machineData?.sidebar}
                    products={machineData?.products}
                    selectedSlug={selectedSlug}
                    setSelectedSlug={setSelectedSlug}
                    search={search}
                    setSearch={setSearch}
                  />
                </SheetContent>
              </Sheet>
              {/* Search */}

              <Sheet open={isSearchOpen} onOpenChange={setIsSearchOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    className="
                      h-11
                      flex-1
                      min-w-0
                      justify-center
                      border-[#A9D8EB]
                      hover:border-[#A9D8EB]
                      rounded-xl
                    "
                  >
                    <Search className="mr-2 h-4 w-4" />
                    Search Products
                  </Button>
                </SheetTrigger>

                <SheetContent side="top">
                  <SheetHeader className="mb-4">
                    <SheetTitle>Search Products</SheetTitle>

                    <SheetDescription>
                      Search Thermoplastics Engineered Products.
                    </SheetDescription>
                  </SheetHeader>

                  <SidebarSearch
                    value={search}
                    onChange={setSearch}
                    totalProducts={filteredCount}
                    onSearch={() => {
                      setIsSearchOpen(false);
                      setIsDrawerOpen(true);
                    }}
                  />
                </SheetContent>
              </Sheet>
            </div>

            {/* ================= MOBILE S (keep existing behaviour) ================= */}

            <div className="flex min-[360px]:hidden items-center gap-2">
              <Sheet open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    className="
                      h-11
                      flex-1
                      min-w-0
                      justify-center
                      border-[#A9D8EB]
                      hover:border-[#A9D8EB]
                      rounded-xl
                    "
                  >
                    <Menu className="mr-2 h-4 w-4" />
                    Explore Our Range
                  </Button>
                </SheetTrigger>

                <SheetContent side="left" className="w-[88vw] max-w-sm p-0">
                  <SheetHeader className="sr-only">
                    <SheetTitle>Machine Components Navigation</SheetTitle>
                  </SheetHeader>

                  <MachineSidebar
                    sidebar={machineData?.sidebar}
                    products={machineData?.products}
                    selectedSlug={selectedSlug}
                    setSelectedSlug={setSelectedSlug}
                    search={search}
                    setSearch={setSearch}
                  />
                </SheetContent>
              </Sheet>

              <Sheet open={isSearchOpen} onOpenChange={setIsSearchOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-11 w-11 shrink-0 border-[#A9D8EB] hover:border-[#A9D8EB] rounded-xl"
                  >
                    <Search className="h-5 w-5" />
                  </Button>
                </SheetTrigger>

                <SheetContent side="top">
                  <SheetHeader className="mb-4">
                    <SheetTitle>Search Products</SheetTitle>

                    <SheetDescription>
                      Search Thermoplastics Engineered Products.
                    </SheetDescription>
                  </SheetHeader>

                  <SidebarSearch
                    value={search}
                    onChange={setSearch}
                    totalProducts={filteredCount}
                    onSearch={() => {
                      setIsSearchOpen(false);
                      setIsDrawerOpen(true);
                    }}
                  />
                </SheetContent>
              </Sheet>
            </div>
          </div>

          <div>
            <ProductRenderer
              product={selectedProduct}
              products={machineData?.products}
              sidebar={machineData?.sidebar}
              quoteState={quoteState}
            />

            {/* ============================================================
    PCCLEAR BASE PLATE / LOUVERS
    Displayed AFTER ProductRenderer so it appears after the
    Applications / Where It's Used section.
    ============================================================ */}
            {(selectedProduct?.slug === "pcclear-base-plate" ||
              selectedProduct?.slug === "pcclear-louvers") && (
              <PCClearBasePlateLouversSection
                productSlug={selectedProduct?.slug}
              />
            )}

            {selectedProduct?.slug !== "thermoplastics-machine-components" && (
              <div
                id="downloads"
                className="mx-auto max-w-7xl scroll-mt-24 px-5 pb-6 lg:px-10"
              >
                <DocumentationCTA
                  title={selectedProduct?.name}
                  productId={selectedProduct?._id}
                  productSlug={selectedProduct?.slug}
                  productName={selectedProduct?.name}
                  onBrochureClick={handleOpenBrochure}
                />
              </div>
            )}
          </div>
        </section>
      </div>
      {selectedProduct && (
        <BrochureModal
          open={isBrochureOpen}
          onOpenChange={setIsBrochureOpen}
          productContext={
            brochureProductContext || {
              productId: canonicalSelectedProduct?._id || selectedProduct._id,
              productSlug: selectedProduct.slug,
              productName: selectedProduct.name,
              breadcrumbLabels: [selectedProduct.name || ""],
              currentRoute: `${location.pathname}${location.search}${location.hash}`,
            }
          }
        />
      )}
      {selectedProduct && (
        <BrochureUnavailablePopup
          open={isBrochureUnavailableOpen}
          productName={selectedProduct.name || "Product"}
          onClose={() => setIsBrochureUnavailableOpen(false)}
        />
      )}
      {!isOverviewPage && (
        <StickyProductActions
          productType="machine-components"
          quoteUrl="/contact"
          quoteState={quoteState}
          whatsAppUrl={MACHINE_COMPONENTS_WHATSAPP_URL}
          downloadTarget="downloads"
          brochureAvailable={brochureAvailable}
          onBrochureClick={handleOpenBrochure}
          layout="sidebar"
        />
      )}
    </main>
  );
}
