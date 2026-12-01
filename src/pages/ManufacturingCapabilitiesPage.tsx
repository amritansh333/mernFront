import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Factory,
  ImageIcon,
  Play,
  X,
  Layers,
  Cog,
  Building2,
  Package,
  Workflow,
  FileText,
  Settings,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Tag,
  Info,
  CircleHelp,
  Maximize2,
} from "lucide-react";

import PageHeroBanner from "@/components/hero-banner/PageHeroBanner";
import manufacturingFacility from "@/assets/manufacturing-facility.jpg";

import {
  getManufacturingCapabilities,
  type ManufacturingCapability,
  type ManufacturingMedia,
} from "@/lib/manufacturingCapabilitiesApi";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "");

function getAssetUrl(url?: string) {
  if (!url) return "";

  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  return `${API_BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}

function formatDuration(duration?: number) {
  if (!duration || duration <= 0) return "";

  const minutes = Math.floor(duration / 60);
  const seconds = duration % 60;

  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }

  return `${seconds}s`;
}

function formatFileSize(fileSize?: number) {
  if (!fileSize || fileSize <= 0) return "";

  if (fileSize < 1024 * 1024) {
    return `${(fileSize / 1024).toFixed(1)} KB`;
  }

  return `${(fileSize / (1024 * 1024)).toFixed(2)} MB`;
}

function InfoSection({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Factory;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-white/10 bg-white/[0.025] p-5 md:p-6">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10">
          <Icon className="h-5 w-5 text-primary" />
        </div>

        <h3 className="text-base font-semibold text-white md:text-lg">
          {title}
        </h3>
      </div>

      {children}
    </section>
  );
}

function ContentText({ content }: { content?: string }) {
  if (!content?.trim()) return null;

  return (
    <p className="whitespace-pre-line text-sm leading-7 text-slate-300 md:text-base">
      {content}
    </p>
  );
}

function TagList({
  items,
  variant = "default",
}: {
  items?: string[];
  variant?: "default" | "primary";
}) {
  if (!items?.length) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item, index) => (
        <span
          key={`${item}-${index}`}
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs leading-relaxed ${
            variant === "primary"
              ? "border-primary/30 bg-primary/10 text-primary"
              : "border-white/10 bg-white/[0.04] text-slate-300"
          }`}
        >
          {variant === "primary" && <CheckCircle2 className="h-3 w-3" />}
          {item}
        </span>
      ))}
    </div>
  );
}

function MediaCard({
  media,
  capabilityTitle,
  onClick,
}: {
  media: ManufacturingMedia;
  capabilityTitle: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative mb-4 block w-full break-inside-avoid overflow-hidden rounded-lg border border-white/10 bg-[#101824] text-left transition-all duration-300 hover:border-primary/40 hover:shadow-[0_0_25px_rgba(39,158,206,0.12)]"
    >
      <div className="relative overflow-hidden">
        {media.type === "video" ? (
          <video
            src={getAssetUrl(media.url)}
            poster={getAssetUrl(media.poster)}
            preload="metadata"
            controls={false}
            muted
            playsInline
            className="w-full max-h-[520px] object-contain transition-transform duration-700 group-hover:scale-[1.02]"
          />
        ) : (
          <img
            src={getAssetUrl(media.url)}
            alt={media.altText || media.title || capabilityTitle}
            loading="lazy"
            decoding="async"
            style={{
              objectPosition: media.focalPoint || "50% 50%",
            }}
            className="w-full max-h-[520px] object-contain transition-transform duration-700 group-hover:scale-[1.02]"
          />
        )}

        {media.type === "video" && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/10 transition-colors group-hover:bg-black/25">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/30 bg-black/40 backdrop-blur-md transition-transform group-hover:scale-110">
              <Play className="ml-1 h-6 w-6 fill-white text-white" />
            </div>
          </div>
        )}

        {media.featured && (
          <div className="absolute left-3 top-3 rounded-full border border-primary/30 bg-[#161F2D]/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary backdrop-blur-md">
            Featured
          </div>
        )}

        <div className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/40 opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100">
          <Maximize2 className="h-3.5 w-3.5 text-white" />
        </div>
      </div>

      {(media.title ||
        media.caption ||
        media.category ||
        media.description ||
        media.tags?.length) && (
        <div className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white">
                {media.title ||
                  media.associatedName ||
                  capabilityTitle}
              </p>

              {media.caption && (
                <p className="mt-1 text-xs leading-5 text-slate-400">
                  {media.caption}
                </p>
              )}
            </div>

            <div className="mt-0.5 shrink-0">
              {media.type === "video" ? (
                <Play className="h-4 w-4 text-primary" />
              ) : (
                <ImageIcon className="h-4 w-4 text-primary" />
              )}
            </div>
          </div>

          {media.category && (
            <span className="mt-3 inline-flex rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-[10px] uppercase tracking-wider text-primary">
              {media.category}
            </span>
          )}

          {media.description && (
            <p className="mt-3 text-xs leading-6 text-slate-400">
              {media.description}
            </p>
          )}

          {media.tags?.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {media.tags.map((tag, index) => (
                <span
                  key={`${tag}-${index}`}
                  className="rounded-sm bg-white/[0.04] px-2 py-1 text-[10px] text-slate-500"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {(media.width || media.height || media.duration || media.fileSize) && (
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-white/5 pt-3 text-[10px] text-slate-500">
              {(media.width || media.height) && (
                <span>
                  {media.width || "—"} × {media.height || "—"}
                </span>
              )}

              {media.duration && media.type === "video" && (
                <span>{formatDuration(media.duration)}</span>
              )}

              {media.fileSize && (
                <span>{formatFileSize(media.fileSize)}</span>
              )}
            </div>
          )}
        </div>
      )}
    </button>
  );
}

function FAQItem({
  question,
  answer,
}: {
  question: string;
  answer: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-white/10 last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        className="flex w-full items-center justify-between gap-4 py-4 text-left"
      >
        <span className="text-sm font-medium leading-6 text-slate-200 md:text-base">
          {question}
        </span>

        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.03]">
          {open ? (
            <ChevronUp className="h-4 w-4 text-primary" />
          ) : (
            <ChevronDown className="h-4 w-4 text-primary" />
          )}
        </span>
      </button>

      {open && (
        <div className="pb-4 pr-10">
          <p className="whitespace-pre-line text-sm leading-7 text-slate-400">
            {answer}
          </p>
        </div>
      )}
    </div>
  );
}

export default function ManufacturingCapabilitiesPage() {
  const [items, setItems] = useState<ManufacturingCapability[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeMedia, setActiveMedia] =
    useState<ManufacturingMedia | null>(null);

  useEffect(() => {
    let active = true;

    getManufacturingCapabilities()
      .then((data) => {
        if (active) {
          setItems(Array.from(data || []));
        }
      })
      .catch(() => {
        if (active) {
          setError(
            "Manufacturing capability content could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const gallery = useMemo(
    () =>
      items.flatMap((item) =>
        (item.media || []).map((media) => ({
          ...media,
          _capabilityTitle: item.title,
        })),
      ),
    [items],
  );

  const sortedItems = useMemo(
    () =>
      [...items].sort(
        (a, b) =>
          (a.displayOrder ?? 0) - (b.displayOrder ?? 0),
      ),
    [items],
  );

  const featuredMedia = useMemo(
    () =>
      gallery
        .filter((media) => media.featured)
        .sort(
          (a, b) =>
            (a.displayOrder ?? 0) - (b.displayOrder ?? 0),
        ),
    [gallery],
  );

  useEffect(() => {
    const previousTitle = document.title;

    const previousDescription =
      document.querySelector<HTMLMetaElement>(
        'meta[name="description"]',
      )?.content;

    const previousOgTitle =
      document.querySelector<HTMLMetaElement>(
        'meta[property="og:title"]',
      )?.content;

    const previousOgDescription =
      document.querySelector<HTMLMetaElement>(
        'meta[property="og:description"]',
      )?.content;

    const previousOgImage =
      document.querySelector<HTMLMetaElement>(
        'meta[property="og:image"]',
      )?.content;

    let metaDescription =
      document.querySelector<HTMLMetaElement>(
        'meta[name="description"]',
      );

    if (!metaDescription) {
      metaDescription = document.createElement("meta");
      metaDescription.name = "description";
      document.head.appendChild(metaDescription);
    }

    let canonical =
      document.querySelector<HTMLLinkElement>(
        'link[rel="canonical"]',
      );

    const previousCanonical = canonical?.href;

    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }

    let ogTitle =
      document.querySelector<HTMLMetaElement>(
        'meta[property="og:title"]',
      );

    if (!ogTitle) {
      ogTitle = document.createElement("meta");
      ogTitle.setAttribute("property", "og:title");
      document.head.appendChild(ogTitle);
    }

    let ogDescription =
      document.querySelector<HTMLMetaElement>(
        'meta[property="og:description"]',
      );

    if (!ogDescription) {
      ogDescription = document.createElement("meta");
      ogDescription.setAttribute(
        "property",
        "og:description",
      );
      document.head.appendChild(ogDescription);
    }

    let ogImage =
      document.querySelector<HTMLMetaElement>(
        'meta[property="og:image"]',
      );

    if (!ogImage) {
      ogImage = document.createElement("meta");
      ogImage.setAttribute("property", "og:image");
      document.head.appendChild(ogImage);
    }

    const seo = items.find((item) => item.featured)?.seo;

    document.title =
      seo?.title ||
      "Manufacturing Capabilities | Khanna Polyrib";

    metaDescription.content =
      seo?.description ||
      "Explore Khanna Polyrib's manufacturing infrastructure, facilities, equipment and production capabilities.";

    canonical.href =
      seo?.canonicalUrl ||
      "https://khanna-polyrib-v2.vercel.app/manufacturing-capabilities";

    ogTitle.content =
      seo?.ogTitle || seo?.title || document.title;

    ogDescription.content =
      seo?.ogDescription ||
      seo?.description ||
      metaDescription.content;

    ogImage.content = getAssetUrl(seo?.ogImage);

    return () => {
      document.title = previousTitle;

      if (metaDescription) {
        metaDescription.content = previousDescription || "";
      }

      if (canonical) {
        canonical.href = previousCanonical || "";
      }

      if (ogTitle) {
        ogTitle.content = previousOgTitle || "";
      }

      if (ogDescription) {
        ogDescription.content = previousOgDescription || "";
      }

      if (ogImage) {
        ogImage.content = previousOgImage || "";
      }
    };
  }, [items]);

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
    <main
      className="min-h-screen bg-white pt-16"
      style={pageTexture}
    >
      {/* HERO */}
      <PageHeroBanner
        eyebrow="Infrastructure"
        title="Manufacturing"
        highlight="Capabilities"
        image={manufacturingFacility}
        imageAlt="Polyrib manufacturing infrastructure"
        breadcrumbs={[
          { label: "Home", to: "/" },
          { label: "Manufacturing Capabilities" },
        ]}
      />

      {/* INTRODUCTION */}
      <section className="border-b border-divider py-12 md:py-16">
        <div className="container mx-auto max-w-7xl px-5 md:px-6">
          <div className="grid items-start gap-8 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
                Our Infrastructure
              </p>

              <h2 className="mt-3 text-3xl text-charcoal md:text-4xl">
                Built for precise manufacturing
              </h2>
            </div>

            <p className="max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
              Explore the infrastructure and manufacturing areas
              that support Polyrib's work. This overview is
              maintained through the website administration
              system and presents verified facility information
              as it becomes available.
            </p>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <section className=" py-12 md:py-16">
        <div className="container mx-auto max-w-7xl px-5 md:px-6">
          {/* LOADING */}
          {loading && (
            <div
              className="grid gap-5 md:grid-cols-2"
              aria-label="Loading manufacturing capabilities"
            >
              {[1, 2].map((item) => (
                <div
                  key={item}
                  className="h-64 animate-pulse rounded-sm bg-white/5"
                />
              ))}
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="rounded-sm border border-red-400/30 bg-red-400/10 p-5 text-red-100">
              {error}
            </div>
          )}

          {/* EMPTY STATE */}
          {!loading && !error && items.length === 0 && (
            <div className="rounded-sm border border-white/10 p-10 text-center">
              <Factory className="mx-auto h-8 w-8 text-primary" />

              <h2 className="mt-4 text-xl text-white">
                Manufacturing content coming soon
              </h2>

              <p className="mt-2 text-sm text-slate-400">
                Published capabilities will appear here.
              </p>
            </div>
          )}

          {/* CAPABILITIES */}
          {!loading && !error && sortedItems.length > 0 && (
            <div className="space-y-8">
              {sortedItems.map((item, index) => {
                const info = item.additionalInfo;
                const media = [...(item.media || [])].sort(
                  (a, b) =>
                    (a.displayOrder ?? 0) -
                    (b.displayOrder ?? 0),
                );

                const images = media.filter(
                  (mediaItem) => mediaItem.type === "image",
                );

                const videos = media.filter(
                  (mediaItem) => mediaItem.type === "video",
                );

                return (
                  <article
                    key={item._id}
                    className="overflow-hidden rounded-xl border border-white/10 bg-[#1B2636]git "
                  >
                    {/* CAPABILITY HEADER */}
                    <div className="grid lg:grid-cols-[0.72fr_1.28fr]">
                      <div className="p-6 md:p-8 lg:p-10">
                        <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                          <span>
                            {String(index + 1).padStart(2, "0")}
                          </span>

                          {item.category && (
                            <>
                              <span className="h-px w-8 bg-primary/50" />
                              <span>{item.category}</span>
                            </>
                          )}
                        </div>

                        <h2 className="mt-5 text-2xl text-white md:text-3xl lg:text-4xl">
                          {item.title}
                        </h2>

                        {item.shortDescription && (
                          <p className="mt-4 text-sm leading-7 text-slate-300 md:text-base">
                            {item.shortDescription}
                          </p>
                        )}

                        {item.detailedDescription && (
                          <div className="mt-5 border-l-2 border-primary/40 pl-4">
                            <p className="whitespace-pre-line text-sm leading-7 text-slate-400">
                              {item.detailedDescription}
                            </p>
                          </div>
                        )}

                        {/* BASIC DETAILS */}
                        {(info?.machineName ||
                          info?.facilityName) && (
                          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                            {info.machineName && (
                              <div className="rounded-lg border border-white/10 bg-white/[0.025] p-4">
                                <dt className="flex items-center gap-2 text-xs uppercase tracking-wider text-slate-500">
                                  <Cog className="h-4 w-4 text-primary" />
                                  Machine / Process
                                </dt>

                                <dd className="mt-2 text-sm text-slate-200">
                                  {info.machineName}
                                </dd>
                              </div>
                            )}

                            {info.facilityName && (
                              <div className="rounded-lg border border-white/10 bg-white/[0.025] p-4">
                                <dt className="flex items-center gap-2 text-xs uppercase tracking-wider text-slate-500">
                                  <Building2 className="h-4 w-4 text-primary" />
                                  Facility / Area
                                </dt>

                                <dd className="mt-2 text-sm text-slate-200">
                                  {info.facilityName}
                                </dd>
                              </div>
                            )}
                          </dl>
                        )}
                      </div>

                      {/* MEDIA */}
                      <div className="min-w-0 border-t border-white/5 bg-black/10 p-3 md:p-5 lg:border-l lg:border-t-0">
                        {media.length > 0 ? (
                          <div className="columns-1 gap-4 sm:columns-2">
                            {media.map((mediaItem) => (
                              <MediaCard
                                key={
                                  mediaItem._id ||
                                  `${mediaItem.url}-${mediaItem.displayOrder}`
                                }
                                media={mediaItem}
                                capabilityTitle={item.title}
                                onClick={() =>
                                  setActiveMedia(mediaItem)
                                }
                              />
                            ))}
                          </div>
                        ) : (
                          <div className="flex min-h-48 items-center justify-center text-sm text-slate-500">
                            <div className="text-center">
                              <ImageIcon className="mx-auto h-8 w-8 opacity-40" />

                              <p className="mt-3">
                                No media published
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* ADDITIONAL INFORMATION */}
                    {info && (
                      <div className="border-t border-white/10 p-5 md:p-7 lg:p-8">
                        <div className="grid gap-5 lg:grid-cols-2">
                          {/* MANUFACTURING PROCESS */}
                          {info.manufacturingProcess && (
                            <InfoSection
                              icon={Workflow}
                              title="Manufacturing Process"
                            >
                              <ContentText
                                content={info.manufacturingProcess}
                              />
                            </InfoSection>
                          )}

                          {/* PRODUCTION CAPABILITY */}
                          {info.productionCapability && (
                            <InfoSection
                              icon={Factory}
                              title="Production Capability"
                            >
                              <ContentText
                                content={info.productionCapability}
                              />
                            </InfoSection>
                          )}

                          {/* MATERIALS */}
                          {info.materialsHandled?.length > 0 && (
                            <InfoSection
                              icon={Layers}
                              title="Materials Handled"
                            >
                              <TagList
                                items={info.materialsHandled}
                                variant="primary"
                              />
                            </InfoSection>
                          )}

                          {/* APPLICATIONS */}
                          {info.applications?.length > 0 && (
                            <InfoSection
                              icon={Package}
                              title="Applications"
                            >
                              <TagList
                                items={info.applications}
                              />
                            </InfoSection>
                          )}

                          {/* TECHNICAL DETAILS */}
                          {info.technicalDetails && (
                            <InfoSection
                              icon={Settings}
                              title="Technical Details"
                            >
                              <ContentText
                                content={info.technicalDetails}
                              />
                            </InfoSection>
                          )}

                          {/* SPECIFICATIONS */}
                          {info.specifications && (
                            <InfoSection
                              icon={FileText}
                              title="Specifications"
                            >
                              <ContentText
                                content={info.specifications}
                              />
                            </InfoSection>
                          )}
                        </div>

                        {/* RELATED CAPABILITIES */}
                        {info.relatedCapabilities?.length > 0 && (
                          <div className="mt-6 rounded-xl border border-white/10 bg-white/[0.025] p-5 md:p-6">
                            <div className="mb-4 flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-primary/20 bg-primary/10">
                                <ArrowRight className="h-5 w-5 text-primary" />
                              </div>

                              <h3 className="text-base font-semibold text-white md:text-lg">
                                Related Capabilities
                              </h3>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                              {info.relatedCapabilities.map(
                                (related, relatedIndex) => (
                                  <div
                                    key={
                                      related._id ||
                                      relatedIndex
                                    }
                                    className="rounded-lg border border-white/10 bg-[#101824] p-4"
                                  >
                                    <p className="font-medium text-white">
                                      {related.title}
                                    </p>

                                    {related.shortDescription && (
                                      <p className="mt-2 text-xs leading-6 text-slate-400">
                                        {related.shortDescription}
                                      </p>
                                    )}
                                  </div>
                                ),
                              )}
                            </div>
                          </div>
                        )}

                        {/* FAQs */}
                        {info.faqs?.length > 0 && (
                          <div className="mt-6 rounded-xl border border-white/10 bg-white/[0.025] p-5 md:p-6">
                            <div className="mb-5 flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-primary/20 bg-primary/10">
                                <CircleHelp className="h-5 w-5 text-primary" />
                              </div>

                              <div>
                                <p className="text-xs uppercase tracking-[0.18em] text-primary">
                                  Information
                                </p>

                                <h3 className="mt-1 text-base font-semibold text-white md:text-lg">
                                  Frequently Asked Questions
                                </h3>
                              </div>
                            </div>

                            <div>
                              {info.faqs.map(
                                (faq, faqIndex) => (
                                  <FAQItem
                                    key={faqIndex}
                                    question={faq.question}
                                    answer={faq.answer}
                                  />
                                ),
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* CAPABILITY TAGS */}
                    {item.tags?.length > 0 && (
                      <div className="border-t border-white/10 px-5 py-5 md:px-8">
                        <div className="mb-3 flex items-center gap-2 text-xs uppercase tracking-wider text-slate-500">
                          <Tag className="h-3.5 w-3.5" />
                          Capability Tags
                        </div>

                        <TagList items={item.tags} />
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {/* FEATURED MEDIA */}
          {!loading && !error && featuredMedia.length > 0 && (
            <section className="mt-12">
              <div className="mb-6">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
                  Featured Media
                </p>

                <h2 className="mt-3 text-2xl text-white md:text-3xl">
                  Manufacturing Highlights
                </h2>

                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
                  Explore selected highlights from our manufacturing
                  facilities, processes and infrastructure.
                </p>
              </div>

              <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
                {featuredMedia.map((media) => (
                  <MediaCard
                    key={
                      media._id ||
                      `${media.url}-${media.displayOrder}`
                    }
                    media={media}
                    capabilityTitle={media._capabilityTitle}
                    onClick={() => setActiveMedia(media)}
                  />
                ))}
              </div>
            </section>
          )}

          {/* COMPLETE MEDIA GALLERY */}
          {!loading && !error && gallery.length > 0 && (
            <section className="mt-12 border-t border-white/10 pt-10 md:mt-16 md:pt-14">
              <div className="mb-8">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
                  Facility Media
                </p>

                <h2 className="mt-3 text-2xl text-white md:text-3xl">
                  Manufacturing Gallery
                </h2>

                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
                  A collection of photographs and videos showcasing
                  our manufacturing infrastructure, production
                  environment, machinery and capabilities.
                </p>
              </div>

              <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
                {gallery
                  .filter((media) => !media.featured)
                  .sort(
                    (a, b) =>
                      (a.displayOrder ?? 0) -
                      (b.displayOrder ?? 0),
                  )
                  .map((media) => (
                    <MediaCard
                      key={
                        media._id ||
                        `${media.url}-${media.displayOrder}`
                      }
                      media={media}
                      capabilityTitle={media._capabilityTitle}
                      onClick={() => setActiveMedia(media)}
                    />
                  ))}
              </div>
            </section>
          )}
        </div>
      </section>

      {/* MEDIA MODAL */}
      {activeMedia && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-3 backdrop-blur-sm md:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={activeMedia.title || "Media preview"}
          onClick={() => setActiveMedia(null)}
        >
          <button
            type="button"
            className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-md transition-colors hover:bg-white/10"
            onClick={() => setActiveMedia(null)}
            aria-label="Close media preview"
          >
            <X className="h-5 w-5" />
          </button>

          <div
            className="max-h-[90vh] max-w-6xl overflow-y-auto"
            onClick={(event) => event.stopPropagation()}
          >
            {activeMedia.type === "video" ? (
              <video
                src={getAssetUrl(activeMedia.url)}
                poster={getAssetUrl(activeMedia.poster)}
                controls
                preload="metadata"
                playsInline
                autoPlay
                className="max-h-[75vh] max-w-full rounded-sm"
              />
            ) : (
              <img
                src={getAssetUrl(activeMedia.url)}
                alt={
                  activeMedia.altText ||
                  activeMedia.title ||
                  "Manufacturing media"
                }
                className="max-h-[75vh] max-w-full rounded-sm object-contain"
              />
            )}

            {(activeMedia.title ||
              activeMedia.caption ||
              activeMedia.description ||
              activeMedia.category ||
              activeMedia.tags?.length) && (
              <div className="mt-4 rounded-lg border border-white/10 bg-[#161F2D] p-4 md:p-5">
                {activeMedia.category && (
                  <span className="inline-flex rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs uppercase tracking-wider text-primary">
                    {activeMedia.category}
                  </span>
                )}

                {activeMedia.title && (
                  <h3 className="mt-3 text-lg font-semibold text-white md:text-xl">
                    {activeMedia.title}
                  </h3>
                )}

                {activeMedia.caption && (
                  <p className="mt-2 text-sm leading-7 text-slate-300">
                    {activeMedia.caption}
                  </p>
                )}

                {activeMedia.description && (
                  <p className="mt-3 text-sm leading-7 text-slate-400">
                    {activeMedia.description}
                  </p>
                )}

                {activeMedia.tags?.length > 0 && (
                  <div className="mt-4">
                    <TagList items={activeMedia.tags} />
                  </div>
                )}

                {activeMedia.seoDescription && (
                  <p className="mt-4 border-t border-white/10 pt-4 text-xs leading-6 text-slate-500">
                    {activeMedia.seoDescription}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}