import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import api from "@/lib/api";
import type { SubCategory } from "@/types/catalog";
import LoadingState from "@/components/machine-components/LoadingState";
import PageHeroBanner from "@/components/hero-banner/PageHeroBanner";
import bannerImage from "@/assets/hero-banner.webp";
import { getOrderedApiImages, resolveApiAssetUrl } from "@/lib/assetUrl";
import EntityImageCarousel from "@/components/image-gallery/EntityImageCarousel";

function SubcategoryImageCarousel({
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
  return (
    <EntityImageCarousel
      entity={entity}
      name={name}
      autoPlay
      intervalMs={2000}
      showNavigation={false}
      className="card-image product-gallery aspect-[4/3]"
    />
  );
}

export default function SubcategoriesPage() {
  const { categorySlug } = useParams();

  const [subcategories, setSubcategories] = useState<SubCategory[]>([]);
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
      setSubcategories([]);

      try {
        const res = await api.get(`/subcategories/by-category/${categorySlug}`);

        if (!cancelled) {
          setSubcategories(res.data);
        }
      } catch (err) {
        console.error("Failed to load subcategories:", err);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    if (categorySlug) {
      void load();
    } else {
      setLoading(false);
    }

    return () => {
      cancelled = true;
    };
  }, [categorySlug]);

  // Find the first subcategory that has an image.
  // This image will be displayed in the hero banner.
  const heroImage = useMemo(() => {
    const firstSubcategoryWithImage = subcategories.find(
      (sub) => getOrderedApiImages(sub).length > 0 || sub.image?.trim(),
    );
    const primaryImage = firstSubcategoryWithImage
      ? getOrderedApiImages(firstSubcategoryWithImage)[0]?.url ||
        firstSubcategoryWithImage.image
      : undefined;

    return primaryImage ? resolveApiAssetUrl(primaryImage) : bannerImage;
  }, [subcategories]);

  const heroImageAlt = useMemo(() => {
    const firstSubcategoryWithImage = subcategories.find(
      (sub) => getOrderedApiImages(sub).length > 0 || sub.image?.trim(),
    );

    const primaryImage = firstSubcategoryWithImage
      ? getOrderedApiImages(firstSubcategoryWithImage)[0]
      : undefined;
    return firstSubcategoryWithImage
      ? primaryImage?.alt || `${firstSubcategoryWithImage.name} product image`
      : "Khanna Polyrib manufacturing facility";
  }, [subcategories]);

  if (loading) {
    return <LoadingState />;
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
    <div className="min-h-screen bg-white pt-16" style={pageTexture}>
      {/* =====================================================
          REUSABLE PAGE HERO BANNER
          DYNAMIC SUBCATEGORY IMAGE
      ===================================================== */}
      <PageHeroBanner
        eyebrow="Explore different product types and discover the range of solutions available under this category."
        title={formatText(categorySlug) || "Products"}
        image={heroImage}
        imageAlt={heroImageAlt}
        imagePosition="center center"
        breadcrumbs={[
          { label: "Home", to: "/" },
          { label: "Products", to: "/products" },
          {
            label: loading
              ? formatText(categorySlug) || "Loading..."
              : formatText(categorySlug),
          },
        ]}
      />

      {/* =====================================================
          SUBCATEGORY CARDS SECTION
      ===================================================== */}
      <section className="py-14">
        <div className="container max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {subcategories.map((sub) => (
              <Link
                key={sub._id}
                to={`/products/${categorySlug}/${sub.slug}`}
                className="product-card block group rounded-3xl overflow-hidden"
              >
                <SubcategoryImageCarousel entity={sub} name={sub.name} />

                <div className="p-5">
                  <h3 className="font-heading font-bold text-charcoal text-md mb-2 group-hover:text-primary transition-colors duration-200">
                    {sub.name}
                  </h3>

                  <p className="text-xs text-muted-foreground mb-4 line-clamp-2">
                    {sub.description?.[0] || "No description available"}
                  </p>

                  <div className="cta-link text-xs pt-3 border-t border-divider">
                    View Brands{" "}
                    <ArrowRight className="w-3.5 h-3.5 explore-arrow" />
                  </div>

                  <div className="card-border-bottom mt-3" />
                </div>
              </Link>
            ))}
          </div>

          {!loading && subcategories.length === 0 && (
            <div className="py-16 text-center">
              <p className="text-muted-foreground text-sm">
                No subcategories available in this category.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
