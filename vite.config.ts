import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "node:path";
import fs from "node:fs";
import { componentTagger } from "lovable-tagger";

const seoTemplatePlugin = () => ({
  name: "seo-build-template",
  apply: "build",
  closeBundle() {
    const template = path.resolve(__dirname, "dist/index.html");
    const destination = path.resolve(__dirname, "api/index-template.html");
    if (fs.existsSync(template)) {
      fs.mkdirSync(path.dirname(destination), { recursive: true });
      fs.copyFileSync(template, destination);
    }
  },
});

const seoDevelopmentMiddlewarePlugin = (backendUrl: string) => ({
  name: "seo-development-directives",
  apply: "serve",
  configureServer(server: import("vite").ViteDevServer) {
    server.middlewares.use(async (req, res, next) => {
      if (req.method !== "GET") return next();

      let pathname = "";
      try {
        pathname = new URL(req.url || "/", "http://localhost").pathname;
      } catch {
        return next();
      }

      let resource:
        | { kind: "robots"; upstream: "/api/seo/robots.txt" }
        | { kind: "sitemap"; upstream: "/api/seo/sitemap.xml" }
        | null = null;
      if (pathname === "/robots.txt") {
        resource = { kind: "robots", upstream: "/api/seo/robots.txt" };
      } else if (pathname === "/sitemap.xml") {
        resource = { kind: "sitemap", upstream: "/api/seo/sitemap.xml" };
      }
      if (!resource) return next();

      if (!backendUrl) {
        res.statusCode = resource.kind === "robots" ? 503 : 404;
        res.setHeader("Content-Type", resource.kind === "robots"
          ? "text/plain; charset=utf-8"
          : "application/xml; charset=utf-8");
        res.setHeader("X-Robots-Tag", "noindex, nofollow");
        res.setHeader("Cache-Control", "no-store");
        res.end(resource.kind === "robots"
          ? "User-agent: *\nAllow: /\n"
          : '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>');
        return;
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4000);
      try {
        const upstream = await fetch(`${backendUrl}${resource.upstream}`, {
          headers: {
            accept: resource.kind === "robots" ? "text/plain" : "application/xml",
          },
          signal: controller.signal,
        });
        const body = await upstream.text();
        res.statusCode = upstream.status;
        const contentType =
          upstream.headers.get("content-type") ||
          (resource.kind === "robots"
            ? "text/plain; charset=utf-8"
            : "application/xml; charset=utf-8");
        res.setHeader("Content-Type", contentType);
        const robots = upstream.headers.get("x-robots-tag");
        if (robots) res.setHeader("X-Robots-Tag", robots);
        const cacheControl = upstream.headers.get("cache-control");
        res.setHeader("Cache-Control", cacheControl || "no-store");
        res.end(body);
      } catch {
        res.statusCode = resource.kind === "robots" ? 503 : 503;
        res.setHeader("Content-Type", resource.kind === "robots"
          ? "text/plain; charset=utf-8"
          : "application/xml; charset=utf-8");
        res.setHeader("X-Robots-Tag", "noindex, nofollow");
        res.setHeader("Cache-Control", "no-store");
        res.end(resource.kind === "robots"
          ? "User-agent: *\nAllow: /\n"
          : '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>');
      } finally {
        clearTimeout(timeout);
      }
    });
  },
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const backendUrl = (
    env.BACKEND_API_URL ||
    env.VITE_API_BASE_URL ||
    ""
  ).replace(/\/+$/, "");

  return {
    server: {
      host: "::",
      port: 8080,
      hmr: {
        overlay: false,
      },
    },
    plugins: [
      react(),
      mode === "development" && componentTagger(),
      mode === "development" && seoDevelopmentMiddlewarePlugin(backendUrl),
      seoTemplatePlugin(),
    ].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
