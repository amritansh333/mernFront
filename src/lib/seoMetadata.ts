export interface SeoMetadataResponse {
  title?: string | null;
  description?: string | null;
  canonical?: string | null;
  robots?: string | null;
  og?: {
    title?: string | null;
    description?: string | null;
    image?: string | null;
    url?: string | null;
    type?: string | null;
  } | null;
  twitter?: {
    card?: string | null;
    title?: string | null;
    description?: string | null;
    image?: string | null;
  } | null;
  jsonLd?: unknown[] | null;
}

export interface SeoResolveEnvelope {
  success?: boolean;
  data?: SeoMetadataResponse;
}

export const DEFAULT_SEO_METADATA: SeoMetadataResponse = {
  title: "Khanna Polyrib Pvt. Ltd.",
  description:
    "Khanna Polyrib Pvt. Ltd. – Engineering Thermoplastic Solutions.",
  canonical: "",
  robots: "",
  og: {
    title: "Khanna Polyrib Pvt. Ltd.",
    description: "Engineering Thermoplastic Solutions.",
    image: "/polyrib.png",
    url: "",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Khanna Polyrib Pvt. Ltd.",
    description: "Engineering Thermoplastic Solutions.",
    image: "/polyrib.png",
  },
  jsonLd: [],
};

export function normalizeMetadataPath(pathname: string): string {
  if (typeof pathname !== "string" || pathname.length === 0) return "/";

  const [rawPath] = pathname.split("?");
  const decoded = (() => {
    try {
      return decodeURIComponent(rawPath);
    } catch {
      return rawPath;
    }
  })();

  const withLeadingSlash = decoded.startsWith("/") ? decoded : `/${decoded}`;
  const segments = withLeadingSlash.split("/").filter(Boolean);
  if (segments.length === 0) return "/";
  return `/${segments.join("/")}`;
}

export function getSeoResolveUrl(pathname: string): string {
  const path = normalizeMetadataPath(pathname);
  const baseUrl = String(import.meta.env.VITE_API_BASE_URL ?? "").replace(
    /\/+$/,
    "",
  );
  const endpoint = `${baseUrl || ""}/api/seo/resolve`;
  return `${endpoint}?path=${encodeURIComponent(path)}`;
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function absolutePublicUrl(value: unknown): string {
  const raw = text(value);
  if (!raw) return "";

  if (/^https?:\/\//i.test(raw)) {
    try {
      const url = new URL(raw);
      if (url.protocol === "http:" || url.protocol === "https:") {
        return url.toString();
      }
    } catch {
      return "";
    }
  }

  if (raw.startsWith("/")) return raw;
  return "";
}

function absoluteHttpUrl(value: unknown): string {
  const raw = text(value);
  if (!/^https?:\/\//i.test(raw)) return "";
  try {
    const url = new URL(raw);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.toString()
      : "";
  } catch {
    return "";
  }
}

function setOrCreateMeta(
  selector: string,
  attribute: "name" | "property",
  key: string,
  content: string,
): void {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }

  if (content) {
    element.setAttribute("content", content);
  } else {
    element.remove();
  }
}

function removeDuplicateTags(selector: string): void {
  const elements = Array.from(document.head.querySelectorAll(selector));
  elements.slice(1).forEach((element) => element.remove());
}

function setLink(selector: string, rel: string, href: string): void {
  removeDuplicateTags(selector);
  let element = document.head.querySelector<HTMLLinkElement>(selector);

  if (href) {
    if (!element) {
      element = document.createElement("link");
      element.rel = rel;
      document.head.appendChild(element);
    }
    element.setAttribute("href", href);
  } else if (element) {
    element.remove();
  }
}

function setJsonLd(values: unknown[] | null | undefined): void {
  const scripts = Array.from(
    document.head.querySelectorAll<HTMLScriptElement>(
      'script[type="application/ld+json"][data-seo-managed="true"]',
    ),
  );
  let script = scripts[0] ?? null;
  scripts.slice(1).forEach((duplicate) => duplicate.remove());

  if (!script) {
    script = document.head.querySelector<HTMLScriptElement>(
      'script[type="application/ld+json"][data-seo-managed="true"]',
    );
  }
  const cleanValues = Array.isArray(values)
    ? values.filter(
        (value) =>
          value !== null &&
          typeof value === "object" &&
          Object.keys(value as Record<string, unknown>).length > 0,
      )
    : [];

  if (cleanValues.length === 0) {
    script?.remove();
    return;
  }

  if (!script) {
    script = document.createElement("script");
    script.type = "application/ld+json";
    script.dataset.seoManaged = "true";
    document.head.appendChild(script);
  }

  script.textContent = JSON.stringify(
    cleanValues.length === 1 ? cleanValues[0] : cleanValues,
  );
}

export function applySeoMetadata(metadata: SeoMetadataResponse): void {
  const title = text(metadata.title) || DEFAULT_SEO_METADATA.title!;
  const description =
    text(metadata.description) || DEFAULT_SEO_METADATA.description!;
  const robots = text(metadata.robots);
  const canonical = absoluteHttpUrl(metadata.canonical);
  const og = metadata.og ?? undefined;
  const twitter = metadata.twitter ?? undefined;

  document.title = title;

  setOrCreateMeta(
    'meta[name="description"]',
    "name",
    "description",
    description,
  );
  setOrCreateMeta('meta[name="robots"]', "name", "robots", robots);
  setLink('link[rel="canonical"]', "canonical", canonical);

  setOrCreateMeta(
    'meta[property="og:type"]',
    "property",
    "og:type",
    text(og?.type) || "website",
  );
  setOrCreateMeta(
    'meta[property="og:title"]',
    "property",
    "og:title",
    text(og?.title) || title,
  );
  setOrCreateMeta(
    'meta[property="og:description"]',
    "property",
    "og:description",
    text(og?.description) || description,
  );
  setOrCreateMeta(
    'meta[property="og:image"]',
    "property",
    "og:image",
    absolutePublicUrl(og?.image),
  );
  setOrCreateMeta(
    'meta[property="og:url"]',
    "property",
    "og:url",
    absoluteHttpUrl(og?.url),
  );

  setOrCreateMeta(
    'meta[name="twitter:card"]',
    "name",
    "twitter:card",
    text(twitter?.card) || "summary_large_image",
  );
  setOrCreateMeta(
    'meta[name="twitter:title"]',
    "name",
    "twitter:title",
    text(twitter?.title) || text(og?.title) || title,
  );
  setOrCreateMeta(
    'meta[name="twitter:description"]',
    "name",
    "twitter:description",
    text(twitter?.description) || text(og?.description) || description,
  );
  setOrCreateMeta(
    'meta[name="twitter:image"]',
    "name",
    "twitter:image",
    absolutePublicUrl(twitter?.image),
  );

  setJsonLd(metadata.jsonLd);

  removeDuplicateTags('meta[name="description"]');
  removeDuplicateTags('meta[name="robots"]');
  removeDuplicateTags('meta[property="og:type"]');
  removeDuplicateTags('meta[property="og:title"]');
  removeDuplicateTags('meta[property="og:description"]');
  removeDuplicateTags('meta[property="og:image"]');
  removeDuplicateTags('meta[property="og:url"]');
  removeDuplicateTags('meta[name="twitter:card"]');
  removeDuplicateTags('meta[name="twitter:title"]');
  removeDuplicateTags('meta[name="twitter:description"]');
  removeDuplicateTags('meta[name="twitter:image"]');
}

export async function resolveSeoMetadata(
  pathname: string,
  signal?: AbortSignal,
): Promise<SeoMetadataResponse> {
  const response = await fetch(getSeoResolveUrl(pathname), {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error(`SEO resolver returned HTTP ${response.status}`);
  }

  const envelope = (await response.json()) as SeoResolveEnvelope;
  if (envelope.success !== true || !envelope.data) {
    throw new Error("SEO resolver returned an invalid response");
  }

  return envelope.data;
}

export function getFallbackMetadata(pathname: string): SeoMetadataResponse {
  const path = normalizeMetadataPath(pathname);
  if (
    path === "/brochure/view" ||
    path.startsWith("/brochure/view/") ||
    path === "/brochure/view-resource" ||
    path.startsWith("/brochure/view-resource/")
  ) {
    return {
      ...DEFAULT_SEO_METADATA,
      robots: "noindex, nofollow",
    };
  }

  return DEFAULT_SEO_METADATA;
}
