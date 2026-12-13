type SeoMetadata = {
  title: string;
  description: string;
  canonical: string;
  robots: string;
  og: {
    title: string;
    description: string;
    type: string;
    url: string;
    image: string;
    siteName: string;
    locale: string;
  };
  twitter: {
    card: string;
    title: string;
    description: string;
    image: string;
  };
  jsonLd: Record<string, unknown>[];
};

const setMeta = (attribute: "name" | "property", key: string, content: string) => {
  if (!content) return;
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`,
  );
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
};

const setCanonical = (href: string) => {
  let element = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (href) {
    if (!element) {
      element = document.createElement("link");
      element.setAttribute("rel", "canonical");
      document.head.appendChild(element);
    }
    element.setAttribute("href", href);
  } else if (element) {
    element.remove();
  }
};

let metadataRequestId = 0;
let activeMetadataController: AbortController | null = null;

const removeMetaTags = () => {
  document.head
    .querySelectorAll(
      'meta[property="og:type"], meta[property="og:title"], meta[property="og:description"], meta[property="og:url"], meta[property="og:image"], meta[property="og:site_name"], meta[property="og:locale"], meta[name="twitter:card"], meta[name="twitter:title"], meta[name="twitter:description"], meta[name="twitter:image"]',
    )
    .forEach((element) => element.remove());
};

const removeMetaByName = (key: string) => {
  document.head
    .querySelectorAll(`meta[name="${key}"]`)
    .forEach((element) => element.remove());
};

export async function updateClientMetadata(pathname: string) {
  const baseUrl = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");
  if (!baseUrl) return;
  metadataRequestId += 1;
  const requestId = metadataRequestId;
  activeMetadataController?.abort();
  const controller = new AbortController();
  activeMetadataController = controller;
  const timeout = window.setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(
      `${baseUrl}/api/seo/resolve?path=${encodeURIComponent(pathname)}`,
      { headers: { accept: "application/json" }, signal: controller.signal },
    );
    if (requestId !== metadataRequestId) return;
    if (!response.ok) return;
    const payload = await response.json();
    if (requestId !== metadataRequestId) return;
    const metadata = payload.data as SeoMetadata | undefined;
    if (!metadata) return;

    document.title = metadata.title;
    if (metadata.description) setMeta("name", "description", metadata.description);
    else removeMetaByName("description");
    if (metadata.robots) setMeta("name", "robots", metadata.robots);
    else removeMetaByName("robots");
    setCanonical(metadata.canonical);

    removeMetaTags();
    setMeta("property", "og:type", metadata.og?.type);
    setMeta("property", "og:title", metadata.og?.title);
    setMeta("property", "og:description", metadata.og?.description);
    setMeta("property", "og:url", metadata.og?.url);
    setMeta("property", "og:image", metadata.og?.image);
    setMeta("property", "og:site_name", metadata.og?.siteName);
    setMeta("property", "og:locale", metadata.og?.locale);

    setMeta("name", "twitter:card", metadata.twitter?.card);
    setMeta("name", "twitter:title", metadata.twitter?.title);
    setMeta("name", "twitter:description", metadata.twitter?.description);
    setMeta("name", "twitter:image", metadata.twitter?.image);

    document.head.querySelectorAll('script[data-seo-jsonld="true"]').forEach((node) => node.remove());
    (metadata.jsonLd || []).forEach((item) => {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.setAttribute("data-seo-jsonld", "true");
      script.textContent = JSON.stringify(item);
      document.head.appendChild(script);
    });
  } catch {
    // Preserve existing browser metadata if the resolver is temporarily unavailable.
  } finally {
    window.clearTimeout(timeout);
    if (activeMetadataController === controller) {
      activeMetadataController = null;
    }
  }
}
