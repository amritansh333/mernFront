import fs from "node:fs";
import path from "node:path";

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const readTemplate = () => {
  const candidates = [
    path.resolve(process.cwd(), "api/index-template.html"),
    path.resolve(process.cwd(), "dist/index.html"),
    path.resolve(process.cwd(), "index.html"),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return fs.readFileSync(candidate, "utf8");
  }
  return "<!doctype html><html lang=\"en\"><head><meta charset=\"UTF-8\"></head><body><div id=\"root\"></div></body></html>";
};

const normalizePath = (requestUrl) => {
  try {
    const url = new URL(requestUrl, "http://localhost");
    const pathname = decodeURIComponent(url.pathname);
    if (pathname.includes("\0") || pathname.includes("\\")) return null;
    if (
      pathname.includes("//") ||
      /(?:^|\/)\.{1,2}(?:\/|$)/.test(pathname) ||
      /[^a-zA-Z0-9/_\-:.]/.test(pathname)
    ) return null;
    return pathname === "/" ? "/" : `/${pathname.split("/").filter(Boolean).join("/")}`;
  } catch {
    return null;
  }
};

const absolutePublicUrl = (value) => {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password
      ? `${url.protocol}//${url.host}${url.pathname === "/" ? "" : url.pathname.replace(/\/+$/, "")}`
      : "";
  } catch {
    return "";
  }
};

const fallbackMetadata = (pathname) => {
  const publicUrl = absolutePublicUrl(process.env.PUBLIC_SITE_URL?.trim() || "");
  const canonical = publicUrl ? `${publicUrl}${pathname}` : "";
  return {
    title: "Khanna Polyrib Pvt. Ltd.",
    description: "Engineering Thermoplastic Solutions.",
    canonical,
    robots: "noindex, nofollow",
    og: {
      title: "Khanna Polyrib Pvt. Ltd.",
      description: "Engineering Thermoplastic Solutions.",
      type: "website",
      url: canonical,
      image: publicUrl ? `${publicUrl}/polyrib.png` : "",
      siteName: "Khanna Polyrib Pvt. Ltd.",
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: "Khanna Polyrib Pvt. Ltd.",
      description: "Engineering Thermoplastic Solutions.",
      image: publicUrl ? `${publicUrl}/polyrib.png` : "",
    },
    jsonLd: [],
  };
};

const injectMetadata = (html, metadata, status) => {
  const og = metadata.og || {};
  const twitter = metadata.twitter || {};
  const jsonLd = (metadata.jsonLd || [])
    .map((item) => `<script type="application/ld+json">${JSON.stringify(item).replace(/</g, "\\u003c")}</script>`)
    .join("\n");
  const tags = [
    `<title>${escapeHtml(metadata.title)}</title>`,
    `<meta name="description" content="${escapeHtml(metadata.description)}">`,
    `<meta name="robots" content="${escapeHtml(metadata.robots)}">`,
    metadata.canonical ? `<link rel="canonical" href="${escapeHtml(metadata.canonical)}">` : "",
    `<meta property="og:type" content="${escapeHtml(og.type || "website")}">`,
    `<meta property="og:title" content="${escapeHtml(og.title || metadata.title)}">`,
    `<meta property="og:description" content="${escapeHtml(og.description || metadata.description)}">`,
    og.url ? `<meta property="og:url" content="${escapeHtml(og.url)}">` : "",
    og.image ? `<meta property="og:image" content="${escapeHtml(og.image)}">` : "",
    `<meta property="og:site_name" content="${escapeHtml(og.siteName || "Khanna Polyrib Pvt. Ltd.")}">`,
    `<meta property="og:locale" content="${escapeHtml(og.locale || "en_US")}">`,
    `<meta name="twitter:card" content="${escapeHtml(twitter.card || "summary_large_image")}">`,
    `<meta name="twitter:title" content="${escapeHtml(twitter.title || metadata.title)}">`,
    `<meta name="twitter:description" content="${escapeHtml(twitter.description || metadata.description)}">`,
    twitter.image ? `<meta name="twitter:image" content="${escapeHtml(twitter.image)}">` : "",
    jsonLd,
  ].filter(Boolean).join("\n");

  let output = html
    .replace(/<title>[\s\S]*?<\/title>/i, "")
    .replace(/<meta\s+(?:name|property)="(?:description|robots|og:[^"]+|twitter:[^"]+)"[^>]*>/gi, "")
    .replace(/<link\s+rel="canonical"[^>]*>/gi, "")
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, "");
  output = output.replace("</head>", `${tags}\n</head>`);
  return status >= 400 ? output.replace("<body", '<body data-seo-status="404"') : output;
};

export default async function handler(request, response) {
  const pathname = normalizePath(request.url);
  if (!pathname) {
    const metadata = fallbackMetadata("/");
    metadata.title = "Invalid URL";
    metadata.description = "The requested URL is invalid.";
    metadata.canonical = "";
    response.setHeader("Content-Type", "text/html; charset=utf-8");
    response.setHeader("X-Robots-Tag", "noindex, nofollow");
    response.setHeader("Cache-Control", "no-store");
    response.status(404).send(injectMetadata(readTemplate(), metadata, 404));
    return;
  }
  if (/\.[a-z0-9]+$/i.test(pathname)) {
    response.status(404).json({ error: "Not found" });
    return;
  }

  const isPrivate = [
    "/admin", "/login", "/forgot-password", "/reset-password", "/unauthorized",
    "/dashboard", "/brochure/view/", "/brochure/view-resource/",
  ].some((prefix) => pathname === prefix || pathname.startsWith(prefix));

  let status = 200;
  let metadata = fallbackMetadata(pathname);
  const backend = process.env.BACKEND_API_URL?.replace(/\/+$/, "");
  if (backend) {
    try {
      const url = new URL(backend);
      if (!["http:", "https:"].includes(url.protocol)) throw new Error("Invalid backend URL");
    } catch {
      status = 503;
      metadata.robots = "noindex, nofollow";
    }
  }
  if (backend && status !== 503 && !isPrivate) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4000);
      let resolver;
      try {
        resolver = await fetch(`${backend}/api/seo/resolve?path=${encodeURIComponent(pathname)}`, {
          headers: { accept: "application/json" },
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timeout);
      }
      if (resolver.ok) {
        const payload = await resolver.json();
        if (!payload.data || typeof payload.data !== "object") {
          status = 502;
        } else {
          metadata = payload.data;
        }
      } else if (resolver.status === 404) {
        status = 404;
        metadata = fallbackMetadata(pathname);
        metadata.title = "Page Not Found";
        metadata.description = "The requested page could not be found.";
      } else if (resolver.status >= 500) {
        status = 502;
      } else {
        status = 502;
      }
    } catch {
      status = 503;
      metadata = fallbackMetadata(pathname);
      metadata.title = "Service Temporarily Unavailable";
      metadata.description = "Please try again later.";
    }
  } else if (!backend && !isPrivate) {
    status = 503;
    metadata.robots = "noindex, nofollow";
  } else if (isPrivate) {
    status = 200;
    metadata = fallbackMetadata(pathname);
    metadata.title = "Private page";
    metadata.description = "This page is not intended for public indexing.";
    metadata.robots = "noindex, nofollow";
  }

  if (status >= 500) {
    metadata.robots = "noindex, nofollow";
    metadata.canonical = "";
    metadata.og.url = "";
  }

  response.setHeader("Content-Type", "text/html; charset=utf-8");
  if (metadata.robots) response.setHeader("X-Robots-Tag", metadata.robots);
  if (status === 404) response.setHeader("Cache-Control", "no-store");
  response.status(status).send(injectMetadata(readTemplate(), metadata, status));
}
