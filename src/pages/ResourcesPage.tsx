import React from "react";
import { Link } from "react-router-dom";
import { Download, FileText, Search } from "lucide-react";
import PageHeroBanner from "@/components/hero-banner/PageHeroBanner";
import resourcesHeroImage from "@/assets/resources-hero-banner.jpeg";
import { BrochureModal } from "@/components/brochure";
import { listPublicBrochures, type PublicBrochure } from "@/lib/brochureApi";

function BrochurePreview({
  previewUrl,
  name,
}: {
  previewUrl: string;
  name: string;
}) {
  const [status, setStatus] = React.useState<"loading" | "loaded" | "failed">(
    previewUrl ? "loading" : "failed",
  );

  const imageRef = React.useRef<HTMLImageElement | null>(null);
  const activeUrlRef = React.useRef(previewUrl);

  React.useEffect(() => {
    activeUrlRef.current = previewUrl;
    setStatus(previewUrl ? "loading" : "failed");

    if (!previewUrl) return;

    const frameId = window.requestAnimationFrame(() => {
      const image = imageRef.current;

      if (activeUrlRef.current === previewUrl && image?.complete) {
        setStatus(image.naturalWidth > 0 ? "loaded" : "failed");
      }
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [previewUrl]);

  if (!previewUrl || status === "failed") {
    return (
      <div className="absolute inset-0 flex h-full w-full items-center justify-center">
        <FileText className="h-16 w-16 text-primary/35" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="group absolute inset-0 h-full w-full overflow-hidden">
      {status === "loading" && (
        <div
          className="absolute inset-0 z-10 flex items-center justify-center"
          role="status"
        >
          <FileText
            className="h-10 w-10 animate-pulse text-primary/30"
            aria-hidden="true"
          />
        </div>
      )}

      <img
        ref={imageRef}
        key={previewUrl}
        src={previewUrl}
        alt={`First page preview of ${name}`}
        loading="lazy"
        className="
      absolute inset-0
      h-full w-full
      object-cover object-center
      transition-transform duration-300 ease-out
      group-hover:scale-[1.03]
      motion-reduce:transition-none
      motion-reduce:transform-none
    "
        onLoad={(event) => {
          if (
            activeUrlRef.current === previewUrl &&
            event.currentTarget.naturalWidth > 0
          ) {
            setStatus("loaded");
          }
        }}
        onError={() => {
          if (activeUrlRef.current === previewUrl) {
            setStatus("failed");
          }
        }}
      />
    </div>
  );
}

export default function ResourcesPage() {
  const [searchInput, setSearchInput] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [brochures, setBrochures] = React.useState<PublicBrochure[]>([]);
  const [meta, setMeta] = React.useState({
    page: 1,
    limit: 12,
    total: 0,
    pages: 1,
  });
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [selected, setSelected] = React.useState<PublicBrochure | null>(null);
  const [modalOpen, setModalOpen] = React.useState(false);

  const lastIssuedSearchRef = React.useRef("");
  const throttleTimeoutRef = React.useRef<number | null>(null);
  const latestSearchRef = React.useRef(searchInput);

  latestSearchRef.current = searchInput;

  React.useEffect(() => {
    const issueSearch = (term: string) => {
      const normalized = term.trim();

      if (normalized === lastIssuedSearchRef.current) return;

      lastIssuedSearchRef.current = normalized;
      setSearch(normalized);
      setPage(1);
    };

    const debounceTimeout = window.setTimeout(() => {
      issueSearch(searchInput);
    }, 650);

    if (throttleTimeoutRef.current === null) {
      throttleTimeoutRef.current = window.setTimeout(() => {
        issueSearch(latestSearchRef.current);
        throttleTimeoutRef.current = null;
      }, 1400);
    }

    return () => {
      window.clearTimeout(debounceTimeout);
    };
  }, [searchInput]);

  React.useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError("");

    void listPublicBrochures(page, search)
      .then((response) => {
        if (cancelled) return;

        setBrochures(response.data);
        setMeta(response.meta);
      })
      .catch((requestError) => {
        if (cancelled) return;

        setError(
          requestError?.response?.data?.message ||
            requestError?.message ||
            "Unable to load brochures.",
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [page, search]);

  const pageTexture = {
    backgroundColor: "#FFFFFF",
    backgroundImage:
      "linear-gradient(90deg,#FFFFFF 0%,#FDFEFF 25%,#F5FAFC 55%,#EAF5F9 80%,#E3F1F7 100%)",
  };

  return (
    <div className="min-h-screen bg-white pt-16" style={pageTexture}>
      <PageHeroBanner
        eyebrow="Verify with OTP • Access Brochure • Download PDF"
        title="Catalogues"
        highlight="& Resources"
        image={resourcesHeroImage}
        imageAlt="Khanna Polyrib manufacturing facility"
        imagePosition="center center"
        breadcrumbs={[
          { label: "Home", to: "/" },
          { label: "Resources & Downloads" },
        ]}
      />
      <section className="py-6">
        <div className="container mx-auto max-w-7xl px-6">
          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
                <FileText className="h-5 w-5 text-primary" />
              </div>

              <div>
                <h2 className="text-lg font-bold text-charcoal">
                  All Resources
                </h2>

                <p className="text-xs text-muted-foreground">
                  {meta.total} catalogues and brochures available
                </p>
              </div>
            </div>

            <div className="relative w-full lg:w-80">
              <Search
                className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary"
                aria-hidden="true"
              />

              <input
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search brochures..."
                aria-label="Search brochures"
                className="h-10 w-full rounded-2xl border border-primary/40 bg-white pl-10 pr-4 text-sm text-charcoal outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          {loading ? (
            <div
              className="py-6 text-center text-sm text-muted-foreground"
              role="status"
            >
              Loading brochures...
            </div>
          ) : error ? (
            <div className="rounded-3xl border border-red-200 bg-red-50 py-6 text-center text-sm text-red-700">
              {error}
            </div>
          ) : brochures.length === 0 ? (
            <div className="rounded-3xl border border-border bg-white/70 py-6 text-center">
              <FileText className="mx-auto mb-3 h-8 w-8 text-primary" />

              <h3 className="font-heading text-lg font-semibold text-charcoal">
                No brochures found
              </h3>

              <p className="mt-1 text-sm text-muted-foreground">
                Try a different brochure name or description.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 xl:grid-cols-3">
              {brochures.map((brochure) => (
                <article
                  key={brochure.id}
                  className="
                grid h-[280px]
                min-w-0
                grid-cols-[60%_40%]
                overflow-hidden
                rounded-3xl
                border border-primary/40
                bg-white shadow-sm
                transition
                hover:border-primary/60
                hover:shadow-md
                sm:h-[300px]
                md:h-[320px]
                lg:h-[340px]
              "
                >
                  {/* Brochure Preview — fills the complete left panel */}
                  <div className="relative isolate h-full min-h-0 min-w-0 w-full overflow-hidden bg-[#EDF3F6]">
                    <BrochurePreview
                      previewUrl={brochure.previewUrl}
                      name={brochure.name}
                    />
                  </div>

                  {/* Brochure Information */}
                  <div className="flex h-full min-h-0 min-w-0 flex-col border-l border-divider px-2 py-4 sm:px-3 sm:py-5 md:px-4 md:py-5 lg:px-5">
                    <h3 className="break-words text-base font-bold leading-tight text-charcoal sm:text-lg md:text-xl">
                      {brochure.name}
                    </h3>

                    <p className="mt-2 line-clamp-3 break-words text-xs leading-relaxed text-muted-foreground sm:mt-3 sm:line-clamp-4 md:line-clamp-5 lg:line-clamp-6">
                      {brochure.description || "Technical brochure"}
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        setSelected(brochure);
                        setModalOpen(true);
                      }}
                      className="
                    group mt-auto inline-flex h-10 w-full
                    shrink-0 items-center justify-center gap-1
                    whitespace-nowrap rounded-2xl
                    border border-primary bg-primary px-2
                    text-[10px] font-bold text-primary-foreground
                    transition hover:bg-primary-dark
                    sm:h-11 sm:gap-2 sm:px-3 sm:text-xs
                    md:px-4 md:text-sm
                    motion-reduce:transition-none
                  "
                    >
                      <Download
                        className="
                      h-3.5 w-3.5 shrink-0
                      transition-transform duration-300
                      group-hover:translate-y-0.5
                      motion-reduce:translate-y-0
                      motion-reduce:transition-none
                      sm:h-4 sm:w-4
                    "
                        strokeWidth={2.25}
                        aria-hidden="true"
                      />

                      <span>Download</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {meta.total > 0 && (
            <div className="mt-8 flex items-center justify-between gap-4">
              <p className="text-sm text-muted-foreground">
                Page {meta.page} of {meta.pages} · {meta.total} results
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  className="
      inline-flex h-10 items-center justify-center
      rounded-xl border border-primary/20
      bg-white px-4 text-sm font-semibold
      text-charcoal shadow-sm
      transition-all duration-200
      hover:border-primary/50 hover:bg-primary/5 hover:text-primary
      disabled:cursor-not-allowed disabled:opacity-40
      disabled:hover:border-primary/20 disabled:hover:bg-white
      disabled:hover:text-charcoal
    "
                >
                  Previous
                </button>

                <button
                  type="button"
                  disabled={page >= meta.pages}
                  onClick={() =>
                    setPage((current) => Math.min(meta.pages, current + 1))
                  }
                  className="
      inline-flex h-10 items-center justify-center
      rounded-xl border border-primary
      bg-primary px-5 text-sm font-semibold
      text-primary-foreground shadow-sm
      transition-all duration-200
      hover:bg-primary-dark hover:shadow-md
      disabled:cursor-not-allowed disabled:opacity-40
      disabled:hover:bg-primary disabled:hover:shadow-sm
    "
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
      <section className="relative overflow-hidden border-y border-[#D8EAF1] bg-[#F0F7FA] py-12">
        <div className="container mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 md:flex-row">
          {/* Content */}
          <div className="max-w-2xl">
            <span className="mb-2 inline-block text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
              Engineering Support
            </span>

            <h3 className="mb-2 font-heading text-xl font-bold text-charcoal sm:text-2xl">
              Need a custom quote?
            </h3>

            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Request a Quote or send us your engineering drawing and our team will respond within
              48 hours.
            </p>
          </div>

          {/* Buttons */}
          <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row">
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-primary bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary-dark hover:bg-primary-dark hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Request a Quote
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-1"
              >
                →
              </span>
            </Link>

            <Link
              to="/contact?tab=drawing"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-charcoal/20 bg-white px-6 py-3 text-sm font-semibold text-charcoal shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary hover:bg-[#E2F3F8] hover:text-primary hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Send Your Drawing
            </Link>
          </div>
        </div>
      </section>
      {selected && (
        <BrochureModal
          open={modalOpen}
          onOpenChange={setModalOpen}
          productContext={{
            sourceType: "resources",
            brochureId: selected.id,
            brochureSlug: selected.slug,
            brochureName: selected.name,
            currentRoute: "/resources",
          }}
        />
      )}
    </div>
  );
}
