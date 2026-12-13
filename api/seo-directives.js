export default async function handler(request, response) {
  const backend = process.env.BACKEND_API_URL?.replace(/\/+$/, "");
  const requestUrl = new URL(request.url, "http://localhost");
  const kindParam = requestUrl.searchParams.get("kind");
  let kind;
  if (kindParam !== null) {
    if (kindParam === "robots") kind = "robots.txt";
    else if (kindParam === "sitemap") kind = "sitemap.xml";
    else {
      response.setHeader("Content-Type", "application/json; charset=utf-8");
      response.setHeader("Cache-Control", "no-store");
      response.status(400).send({ error: "Unsupported directive kind" });
      return;
    }
  } else if (requestUrl.pathname === "/robots.txt") {
    kind = "robots.txt";
  } else if (requestUrl.pathname === "/sitemap.xml") {
    kind = "sitemap.xml";
  } else {
    response.setHeader("Content-Type", "application/json; charset=utf-8");
    response.setHeader("Cache-Control", "no-store");
    response.status(400).send({ error: "Missing directive kind" });
    return;
  }
  if (!backend) {
    if (kind === "robots.txt") {
      response.setHeader("Content-Type", "text/plain; charset=utf-8");
      response.setHeader("X-Robots-Tag", "noindex, nofollow");
      response.setHeader("Cache-Control", "no-store");
      response.status(200).send("User-agent: *\nAllow: /\n");
      return;
    }
    response.setHeader("Content-Type", "application/xml; charset=utf-8");
    response.setHeader("X-Robots-Tag", "noindex, nofollow");
    response.setHeader("Cache-Control", "no-store");
    response.status(404).send('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>');
    return;
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);
  try {
    const url = new URL(backend);
    if (!["http:", "https:"].includes(url.protocol)) throw new Error("Invalid backend URL");
    const upstream = await fetch(`${backend}/api/seo/${kind}`, {
      headers: { accept: kind === "robots.txt" ? "text/plain" : "application/xml" },
      signal: controller.signal,
    });
    const body = await upstream.text();
    response.setHeader("Content-Type", kind.endsWith(".xml") ? "application/xml; charset=utf-8" : "text/plain; charset=utf-8");
    response.setHeader("X-Robots-Tag", kind === "robots.txt" ? "noindex, nofollow" : "noindex, nofollow");
    const robots = upstream.headers.get("x-robots-tag");
    if (robots) response.setHeader("X-Robots-Tag", robots);
    const cache = upstream.headers.get("cache-control");
    if (cache) response.setHeader("Cache-Control", cache);
    else response.setHeader("Cache-Control", "no-store");
    response.status(upstream.status).send(body);
  } catch {
    response.setHeader("Content-Type", kind.endsWith(".xml") ? "application/xml; charset=utf-8" : "text/plain; charset=utf-8");
    response.setHeader("X-Robots-Tag", "noindex, nofollow");
    response.setHeader("Cache-Control", "no-store");
    if (kind === "robots.txt") {
      response.status(503).send("User-agent: *\nAllow: /\n");
    } else {
      response.status(503).send('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>');
    }
  } finally {
    clearTimeout(timeout);
  }
}
