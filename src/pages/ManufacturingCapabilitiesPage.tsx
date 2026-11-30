import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Factory, ImageIcon, Play, X } from "lucide-react";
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
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}

export default function ManufacturingCapabilitiesPage() {
  const [items, setItems] = useState<ManufacturingCapability[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeMedia, setActiveMedia] = useState<ManufacturingMedia | null>(null);

  useEffect(() => {
    let active = true;
    getManufacturingCapabilities()
      .then((data) => active && setItems(Array.from(data || [])))
      .catch(() => active && setError("Manufacturing capability content could not be loaded."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const gallery = useMemo(
    () => items.flatMap((item) => (item.media || []).map((media) => ({ ...media, _capabilityTitle: item.title }))),
    [items],
  );

  useEffect(() => {
    const title = "Manufacturing Capabilities";
    const previousTitle = document.title;
    let metaDescription = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const previousDescription = metaDescription?.content;
    if (!metaDescription) {
      metaDescription = document.createElement("meta");
      metaDescription.name = "description";
      document.head.appendChild(metaDescription);
    }
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    const previousCanonical = canonical?.href;
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }

    document.title = "Manufacturing Capabilities – Polyrib";
    metaDescription.content = "Explore Polyrib's manufacturing infrastructure and capabilities.";
    canonical.href = "https://khanna-polyrib-v2.vercel.app/manufacturing-capabilities";

    return () => {
      document.title = previousTitle;
      if (metaDescription) metaDescription.content = previousDescription || "";
      if (canonical) canonical.href = previousCanonical || "";
    };
  }, []);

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

      <section className="border-b border-divider py-12 md:py-16">
        <div className="container max-w-7xl mx-auto px-5 md:px-6">
          <div className="grid lg:grid-cols-[0.8fr_1.2fr] gap-8 items-start">
            <div>
              <p className="text-primary text-xs font-semibold uppercase tracking-[0.22em]">Our Infrastructure</p>
              <h2 className="mt-3 text-3xl md:text-4xl text-charcoal">Built for precise manufacturing</h2>
            </div>
            <p className="text-muted-foreground leading-7 max-w-2xl">
              Explore the infrastructure and manufacturing areas that support Polyrib's work.
              This overview is maintained through the website administration system and presents verified facility information as it becomes available.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16 bg-[#161F2D]">
        <div className="container max-w-7xl mx-auto px-5 md:px-6">
          {loading && (
            <div className="grid md:grid-cols-2 gap-5" aria-label="Loading manufacturing capabilities">
              {[1, 2].map((item) => <div key={item} className="h-64 animate-pulse rounded-sm bg-white/5" />)}
            </div>
          )}

          {!loading && error && (
            <div className="rounded-sm border border-red-400/30 bg-red-400/10 p-5 text-red-100">{error}</div>
          )}

          {!loading && !error && items.length === 0 && (
            <div className="rounded-sm border border-white/10 p-10 text-center">
              <Factory className="mx-auto h-8 w-8 text-primary" />
              <h2 className="mt-4 text-xl text-white">Manufacturing content coming soon</h2>
              <p className="mt-2 text-sm text-slate-400">Published capabilities will appear here.</p>
            </div>
          )}

          {!loading && items.length > 0 && (
            <div className="space-y-6">
              {items.map((item, index) => (
                <article key={item._id} className="grid lg:grid-cols-[0.72fr_1.28fr] border border-white/10 rounded-xl overflow-hidden bg-[#1B2636]">
                  <div className="p-6 md:p-8">
                    <div className="flex items-center gap-3 text-primary text-xs font-semibold uppercase tracking-[0.18em]">
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      {item.category && <><span className="h-px w-8 bg-primary/50" /><span>{item.category}</span></>}
                    </div>
                    <h2 className="mt-5 text-2xl md:text-3xl text-white">{item.title}</h2>
                    {(item.shortDescription || item.detailedDescription) && (
                      <p className="mt-4 text-sm md:text-base leading-7 text-slate-300">
                        {item.shortDescription || item.detailedDescription}
                      </p>
                    )}
                    {item.additionalInfo?.machineName || item.additionalInfo?.facilityName ? (
                      <dl className="mt-6 grid sm:grid-cols-2 gap-4 text-sm">
                        {item.additionalInfo?.machineName && <div><dt className="text-slate-500">Machine / process</dt><dd className="mt-1 text-slate-200">{item.additionalInfo.machineName}</dd></div>}
                        {item.additionalInfo?.facilityName && <div><dt className="text-slate-500">Facility / area</dt><dd className="mt-1 text-slate-200">{item.additionalInfo.facilityName}</dd></div>}
                      </dl>
                    ) : null}
                  </div>
                  <div className="min-w-0 p-3 md:p-4 bg-black/10">
                    {item.media?.length ? (
                      <div className="columns-1 sm:columns-2 gap-3">
                        {[...item.media].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)).map((media) => (
                          <button
                            key={media._id || `${media.url}-${media.displayOrder}`}
                            type="button"
                            onClick={() => setActiveMedia(media)}
                            className="group mb-3 block w-full break-inside-avoid overflow-hidden rounded-sm border border-white/10 bg-[#101824] text-left"
                          >
                            {media.type === "video" ? (
                              <video src={getAssetUrl(media.url)} poster={getAssetUrl(media.poster)} preload="metadata" controls={false} muted playsInline className="w-full max-h-[520px] object-contain" />
                            ) : (
                              <img src={getAssetUrl(media.url)} alt={media.altText || media.title || item.title} loading="lazy" decoding="async" style={{ objectPosition: media.focalPoint || "50% 50%" }} className="w-full max-h-[520px] object-contain" />
                            )}
                            {(media.title || media.caption) && (
                              <span className="flex items-start justify-between gap-3 p-3">
                                <span><span className="block text-xs font-semibold text-white">{media.title || media.associatedName || item.title}</span>{media.caption && <span className="mt-1 block text-xs leading-5 text-slate-400">{media.caption}</span>}</span>
                                {media.type === "video" ? <Play className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> : <ImageIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="flex h-full min-h-48 items-center justify-center text-sm text-slate-500">No media published</div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}

          {gallery.length > 0 && (
            <div className="mt-12">
              <p className="text-primary text-xs font-semibold uppercase tracking-[0.22em]">Facility Media</p>
              <h2 className="mt-3 text-2xl md:text-3xl text-white">Manufacturing Gallery</h2>
            </div>
          )}
        </div>
      </section>

      {activeMedia && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4" role="dialog" aria-modal="true" aria-label={activeMedia.title || "Media preview"} onClick={() => setActiveMedia(null)}>
          <button type="button" className="absolute right-4 top-4 rounded-sm border border-white/20 p-2 text-white" onClick={() => setActiveMedia(null)} aria-label="Close media preview"><X className="h-5 w-5" /></button>
          <div className="max-h-[90vh] max-w-6xl" onClick={(event) => event.stopPropagation()}>
            {activeMedia.type === "video" ? (
              <video src={getAssetUrl(activeMedia.url)} poster={getAssetUrl(activeMedia.poster)} controls preload="metadata" playsInline className="max-h-[82vh] max-w-full rounded-sm" />
            ) : (
              <img src={getAssetUrl(activeMedia.url)} alt={activeMedia.altText || activeMedia.title || "Manufacturing media"} className="max-h-[82vh] max-w-full object-contain rounded-sm" />
            )}
            {(activeMedia.title || activeMedia.caption) && <div className="mt-3 text-center"><p className="font-semibold text-white">{activeMedia.title}</p>{activeMedia.caption && <p className="mt-1 text-sm text-slate-300">{activeMedia.caption}</p>}</div>}
          </div>
        </div>
      )}
    </main>
  );
}
