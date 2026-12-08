import React, { useEffect, useState } from "react";

import { Link, useParams } from "react-router-dom";

import { ArrowRight } from "lucide-react";

import type { Brand, Product } from "@/types/catalog";

import api from "@/lib/api";

import PageHeroBanner from "@/components/hero-banner/PageHeroBanner";
import LoadingState from "@/components/machine-components/LoadingState";
import manufacturingImage from "@/assets/csr-slider1.jpeg";
import { resolveApiAssetUrl } from "@/lib/assetUrl";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "";

interface ProductImageCarouselProps {
  image?: string;
  name: string;
}

const getNextNumberedImageCandidates = (image: string) => {
  const suffixIndex = image.search(/[?#]/);
  const imagePath = suffixIndex < 0 ? image : image.slice(0, suffixIndex);
  const urlSuffix = suffixIndex < 0 ? "" : image.slice(suffixIndex);
  const lastSlash = imagePath.lastIndexOf("/");
  const directory = imagePath.slice(0, lastSlash + 1);
  const filename = imagePath.slice(lastSlash + 1);
  const extensionIndex = filename.lastIndexOf(".");
  const extension = extensionIndex > 0 ? filename.slice(extensionIndex) : "";
  const stem =
    extensionIndex > 0 ? filename.slice(0, extensionIndex) : filename;
  const numberedSuffix = stem.match(/([_-])(\d+)$/);
  const baseName = numberedSuffix
    ? stem.slice(0, -numberedSuffix[0].length)
    : stem;
  const separator = numberedSuffix?.[1] ?? "_";
  const firstNumber = numberedSuffix ? Number(numberedSuffix[2]) + 1 : 1;

  return Array.from({ length: 20 }, (_, index) => {
    const number = firstNumber + index;

    return `${directory}${baseName}${separator}${number}${extension}${urlSuffix}`;
  });
};

const getImageUrl = (src: string) =>
  src.startsWith("//")
    ? `${window.location.protocol}${src}`
    : resolveApiAssetUrl(src);

function ProductImageCarousel({ image, name }: ProductImageCarouselProps) {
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

  // Discover the primary image and any numbered gallery images.
  useEffect(() => {
    let cancelled = false;

    setGalleryImages(image ? [image] : []);
    setActiveIndex(0);

    if (!image) return;

    const discoverImages = async () => {
      for (const candidate of getNextNumberedImageCandidates(image)) {
        if (cancelled) return;

        const loaded = await new Promise<boolean>((resolve) => {
          const img = new Image();

          img.onload = () => resolve(true);
          img.onerror = () => resolve(false);
          img.src = getImageUrl(candidate);
        });

        if (cancelled || !loaded) return;

        setGalleryImages((current) =>
          current.includes(candidate) ? current : [...current, candidate],
        );
      }
    };

    void discoverImages();

    return () => {
      cancelled = true;
    };
  }, [image]);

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

      {/* Progress line - matches the other product galleries */}
      {galleryImages.length > 1 && (
        <div
          className="absolute bottom-0 left-0 right-0 z-10 flex h-1.5 gap-0.5"
          role="group"
          aria-label={`${name} image progress`}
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
              className="relative h-full min-w-0 flex-1 overflow-hidden bg-white/60 transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#279ECE]"
            >
              <span
                className={`absolute inset-0 origin-left transition-transform duration-300 ease-out ${
                  index === activeIndex
                    ? "scale-x-100 bg-[#279ECE]"
                    : "scale-x-0 bg-[#279ECE]"
                }`}
              />
            </button>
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

  // Use the first available product image for the hero banner.
  const heroImage = products.find(
    (product) => product.image && product.image.trim() !== "",
  )?.image;

  const heroImageUrl = heroImage
    ? heroImage.startsWith("http")
      ? heroImage
      : `${API_BASE_URL}${heroImage}`
    : manufacturingImage;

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
                <ProductImageCarousel
                  image={product.image}
                  name={product.name}
                />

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
