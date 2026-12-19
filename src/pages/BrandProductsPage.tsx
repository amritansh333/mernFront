import React, { useEffect, useState } from "react";

import { Link, useParams } from "react-router-dom";

import { ArrowRight } from "lucide-react";

import type { Brand, Product } from "@/types/catalog";

import api from "@/lib/api";

import PageHeroBanner from "@/components/hero-banner/PageHeroBanner";
import LoadingState from "@/components/machine-components/LoadingState";
import bannerImage from "@/assets/hero-banner.webp";
import { getOrderedApiImages, resolveApiAssetUrl } from "@/lib/assetUrl";

interface ProductImageCarouselProps {
  image?: string;
  name: string;
}

const getImageUrl = (src: string) =>
  src.startsWith("//")
    ? `${window.location.protocol}${src}`
    : resolveApiAssetUrl(src);

function ProductImageCarousel({
  entity,
  name,
}: {
  entity: Product & {
    images?: { id: string; url: string; order: number }[];
    primaryImageId?: string | null;
  };
  name: string;
}) {
  const image = entity.image;
  const [galleryImages, setGalleryImages] = useState<string[]>(() =>
    image ? [image] : [],
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);

  // Respect the user's motion preference.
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
        ? ordered.map((item) => getImageUrl(item.url))
        : image
          ? [getImageUrl(image)]
          : [],
    );
    setActiveIndex(0);
  }, [entity, image]);

  // Automatically switch images every 2 seconds.
  useEffect(() => {
    if (reduceMotion || galleryImages.length <= 1) return;

    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % galleryImages.length);
    }, 2000);

    return () => window.clearInterval(interval);
  }, [galleryImages, reduceMotion]);

  if (galleryImages.length === 0) {
    return (
      <div className="card-image product-gallery relative aspect-[4/3] overflow-hidden bg-[#F8FAFC]">
        <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
          No image available
        </div>
      </div>
    );
  }

  return (
    <div className="card-image product-gallery relative aspect-[4/3] overflow-hidden bg-[#F8FAFC]">
      {galleryImages.map((src, index) => (
        <img
          key={src}
          src={getImageUrl(src)}
          alt={`${name} - image ${index + 1}`}
          aria-hidden={index !== activeIndex}
          loading={index === 0 ? "eager" : "lazy"}
          onError={() => {
            setGalleryImages((current) =>
              current.filter((item) => item !== src),
            );
            setActiveIndex((current) =>
              index < current
                ? current - 1
                : index === current
                  ? Math.max(0, current - 1)
                  : current,
            );
          }}
          className={`product-gallery-image absolute inset-0 ${
            index === activeIndex ? "product-gallery-image-active" : ""
          } w-full h-full object-contain`}
          style={
            {
              "--gallery-index": index,
            } as React.CSSProperties
          }
        />
      ))}

      {/* Image indicators - matches SubcategoriesPage.tsx */}
      {galleryImages.length > 1 && (
        <div
          className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 gap-1.5"
          role="group"
          aria-label={`${name} image selection`}
        >
          {galleryImages.map((src, index) => (
            <button
              key={`${src}-progress`}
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

export default function BrandProductsPage() {
  const { categorySlug, subcategorySlug, brandSlug } = useParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [brand, setBrand] = useState<Brand | null>(null);
  const [loading, setLoading] = useState(true);

  // Convert slug to readable text
  const formatText = (slug?: string) => {
    if (!slug) return "";

    return slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  };

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(`/products/by-brand/${brandSlug}`);

        setBrand(res.data.brand);
        setProducts(res.data.products);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [brandSlug]);

  if (loading) {
    return <LoadingState />;
  }

  const heroImage = getOrderedApiImages(brand)[0]?.url || brand?.image;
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
          DYNAMIC CATEGORY, SUBCATEGORY AND BRAND INFORMATION
      ===================================================== */}

      <PageHeroBanner
        eyebrow={`Explore all products under ${brand?.name || formatText(brandSlug) || "this brand"} brand. Browse detailed specifications, applications and available variants offered by this brand.`}
        title={brand?.name || formatText(brandSlug) || "Products"}
        image={heroImageUrl}
        imageAlt="Product image"
        imagePosition="center center"
        breadcrumbs={[
          { label: "Home", to: "/" },
          { label: "Products", to: "/products" },
          {
            label: formatText(categorySlug) || "Products",
            to: `/products/${categorySlug}`,
          },
          {
            label: formatText(subcategorySlug) || "Subcategory",
            to: `/products/${categorySlug}/${subcategorySlug}`,
          },
          {
            label: brand?.name || formatText(brandSlug),
          },
        ]}
      />

      {/* =====================================================
          PRODUCTS GRID
          EXISTING IMPLEMENTATION UNCHANGED
      ===================================================== */}

      <section className="py-14">
        <div className="container max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {products.map((product) => (
              <Link
                key={product._id}
                to={`/products/${categorySlug}/${subcategorySlug}/${brandSlug}/${product.slug}`}
                className="product-card block group rounded-3xl overflow-hidden"
              >
                <ProductImageCarousel entity={product} name={product.name} />

                <div className="p-5">
                  <h3 className="font-heading font-bold text-charcoal text-md mb-2 group-hover:text-primary transition-colors duration-200">
                    {product.name}
                  </h3>

                  <p className="text-xs text-muted-foreground mb-4 line-clamp-2">
                    {product.description?.[0] || "No description available"}
                  </p>

                  <div className="cta-link text-xs pt-3 border-t border-divider">
                    View Product Details{" "}
                    <ArrowRight className="w-3.5 h-3.5 explore-arrow" />
                  </div>

                  <div className="card-border-bottom mt-3" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
