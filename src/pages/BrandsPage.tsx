import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { Brand, SubCategory } from "@/types/catalog";
import api from "@/lib/api";

import PageHeroBanner from "@/components/hero-banner/PageHeroBanner";
import LoadingState from "@/components/machine-components/LoadingState";
import bannerImage from "@/assets/hero-banner.webp";
import CustomisedPlasticSheets from "@/components/custom-design-writeup/CustomisedPlasticSheets";
import { getOrderedApiImages, resolveApiAssetUrl } from "@/lib/assetUrl";

function BrandImageCarousel({
  entity,
  name,
}: {
  entity: {
    images?: { id: string; url: string; order: number }[];
    primaryImageId?: string | null;
    image?: string;
  };
  name: string;
}) {
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);

  // Respect the visitor's motion preference.
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateMotionPreference = () => {
      setReduceMotion(mediaQuery.matches);
    };

    updateMotionPreference();
    mediaQuery.addEventListener("change", updateMotionPreference);

    return () => {
      mediaQuery.removeEventListener("change", updateMotionPreference);
    };
  }, []);

  useEffect(() => {
    const ordered = getOrderedApiImages(entity);
    setGalleryImages(
      ordered.length
        ? ordered.map((image) => resolveApiAssetUrl(image.url))
        : entity.image
          ? [resolveApiAssetUrl(entity.image)]
          : [],
    );
    setActiveIndex(0);
  }, [entity]);

  // Automatically advance through the images.
  useEffect(() => {
    if (reduceMotion || galleryImages.length <= 1) return;

    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % galleryImages.length);
    }, 2000);

    return () => window.clearInterval(interval);
  }, [galleryImages.length, reduceMotion]);

  return (
    <div className="card-image product-gallery relative aspect-[4/3] overflow-hidden">
      {galleryImages.map((src, index) => {
        const isActive = index === activeIndex;

        return (
          <img
            key={src}
            src={src}
            alt={`${name} - image ${index + 1}`}
            aria-hidden={!isActive}
            className={`product-gallery-image absolute inset-0 h-full w-full object-cover ${
              isActive ? "product-gallery-image-active" : ""
            }`}
            style={
              {
                "--gallery-index": index,
              } as React.CSSProperties
            }
            loading={index === 0 ? "eager" : "lazy"}
            decoding="async"
          />
        );
      })}

      {/* Image indicators - matches SubcategoriesPage.tsx */}
      {galleryImages.length > 1 && (
        <div
          className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 gap-1.5"
          role="group"
          aria-label="Brand image selection"
        >
          {galleryImages.map((src, index) => (
            <button
              key={src}
              type="button"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                setActiveIndex(index);
              }}
              aria-label={`Show image ${index + 1} of ${galleryImages.length}`}
              aria-current={index === activeIndex ? "true" : undefined}
              className={`h-2 w-2 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#279ECE] ${
                index === activeIndex ? "bg-[#279ECE]" : "bg-white/80"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function BrandsPage() {
  const { categorySlug, subcategorySlug } = useParams();
  const isCustomisedSheetsPage =
    subcategorySlug === "custom-sized-plastic-sheets";

  const [brands, setBrands] = useState<Brand[]>([]);
  const [subcategory, setSubcategory] = useState<SubCategory | null>(null);
  const [loading, setLoading] = useState(true);

  // Convert slug to readable text
  const formatText = (slug?: string) => {
    if (!slug) return "";

    return slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  };

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);

      // This page uses frontend-only hardcoded content.
      if (subcategorySlug === "custom-sized-plastic-sheets") {
        setBrands([]);
        setSubcategory(null);
        setLoading(false);
        return;
      }

      try {
        const res = await api.get(`/brands/by-subcategory/${subcategorySlug}`);

        if (cancelled) return;

        setBrands(res.data.brands);
        setSubcategory(res.data.subcategory);
      } catch (err) {
        console.error(err);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [subcategorySlug]);

  if (loading) {
    return <LoadingState />;
  }

  const subcategoryHeroImage =
    getOrderedApiImages(subcategory)[0]?.url || subcategory?.image;
  const brandFallback = brands.find(
    (brand) =>
      getOrderedApiImages(brand).some((image) => image.url.trim()) ||
      brand.image?.trim(),
  );
  const fallbackBrandImage = brandFallback
    ? getOrderedApiImages(brandFallback)[0]?.url || brandFallback.image
    : undefined;
  const heroImage = subcategoryHeroImage || fallbackBrandImage;
  const heroImageUrl = heroImage
    ? resolveApiAssetUrl(heroImage) || bannerImage
    : bannerImage;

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
    <div className="min-h-screen bg-white pt-16" style={pageTexture}>
      {/* =====================================================
          REUSABLE PAGE HERO BANNER
          DYNAMIC CATEGORY AND SUBCATEGORY INFORMATION
      ===================================================== */}

      <PageHeroBanner
        eyebrow={`Explore available brands under ${subcategory?.name || formatText(subcategorySlug) || "this"} category. Browse materials, specifications and product ranges offered by this category.`}
        title={
          isCustomisedSheetsPage
            ? "Customised Plastic Sheets"
            : subcategory?.name || formatText(subcategorySlug) || "Products"
        }
        image={heroImageUrl}
        imageAlt="Brand image"
        imagePosition="center center"
        breadcrumbs={[
          { label: "Home", to: "/" },
          { label: "Products", to: "/products" },
          {
            label: formatText(categorySlug) || "Products",
            to: `/products/${categorySlug}`,
          },
          {
            label: subcategory?.name || formatText(subcategorySlug),
          },
        ]}
      />

      {/* =====================================================
    CUSTOMISED PLASTIC SHEETS WRITEUP
    FRONTEND ONLY - NO DATABASE/API DEPENDENCY
===================================================== */}

      {isCustomisedSheetsPage ? (
        <CustomisedPlasticSheets />
      ) : (
        /* =====================================================
     EXISTING BRAND CARDS
  ===================================================== */

        <section className="py-14">
          <div className="container max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {brands.map((brand) => (
                <Link
                  key={brand._id}
                  to={`/products/${categorySlug}/${subcategorySlug}/${brand.slug}`}
                  className="product-card block group rounded-3xl overflow-hidden"
                >
                  <BrandImageCarousel entity={brand} name={brand.name} />

                  <div className="p-5">
                    <h3 className="font-heading font-bold text-charcoal text-md mb-2 group-hover:text-primary transition-colors duration-200">
                      {brand.name}
                    </h3>

                    <p className="text-xs text-muted-foreground mb-4 line-clamp-2">
                      {brand.description?.[0] || "No description available"}
                    </p>

                    <div className="cta-link text-xs pt-3 border-t border-divider">
                      View Products{" "}
                      <ArrowRight className="w-3.5 h-3.5 explore-arrow" />
                    </div>

                    <div className="card-border-bottom mt-3" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
