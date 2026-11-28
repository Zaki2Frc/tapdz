import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { publicPlatformScript } from "./publicConfig";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { allowRequest } from "../rateLimit";

async function startServer() {
  const app = express();
  const server = createServer(app);
  const scriptSource =
    process.env.NODE_ENV === "development"
      ? "'self' 'unsafe-inline' https:"
      : "'self' https:";

  // Keep the production CSP broad enough for existing Manus, map, font, and
  // storage integrations while their required origins are being audited.
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    if (process.env.NODE_ENV === "production") {
      res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    }
    res.setHeader(
      "Content-Security-Policy",
      `default-src 'self'; script-src ${scriptSource}; style-src 'self' https: 'unsafe-inline'; img-src 'self' https: data: blob:; font-src 'self' https: data:; connect-src 'self' https: wss:; frame-src https:; frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self' https:; manifest-src 'self'; worker-src 'self';`
    );
    next();
  });
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "8mb" }));
  app.use(express.urlencoded({ limit: "8mb", extended: true }));
  app.use("/api", (req, res, next) => {
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    if (!allowRequest(`api:${ip}`, 300, 60 * 1000)) {
      res.status(429).json({ error: "Too many requests. Please try again shortly." });
      return;
    }
    next();
  });
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.get("/api/platform/config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
  });
  app.get("/robots.txt", (_req, res) => {
    const baseUrl = (process.env.TAPDZ_PUBLIC_BASE_URL ?? process.env.VITE_PUBLIC_BASE_URL ?? "").trim();
    res.type("text/plain").send(`User-agent: *\nAllow: /\n${baseUrl ? `Sitemap: ${baseUrl.replace(/\/$/, "")}/sitemap.xml\n` : ""}`);
  });
  app.get("/sitemap.xml", (_req, res) => {
    const baseUrl = (process.env.TAPDZ_PUBLIC_BASE_URL ?? process.env.VITE_PUBLIC_BASE_URL ?? "").trim();
    if (!/^https?:\/\//i.test(baseUrl)) {
      res.status(503).type("application/xml").send("<error>Canonical public URL is not configured.</error>");
      return;
    }
    const origin = baseUrl.replace(/\/$/, "");
    res.type("application/xml").send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${origin}/</loc></url>\n  <url><loc>${origin}/shop</loc></url>\n</urlset>`);
  });
  registerOAuthRoutes(app);
  app.use("/api/trpc", (req, res, next) => {
    if (req.method !== "POST") return next();
    const origin = req.get("origin");
    if (!origin) return next();
    try {
      const originUrl = new URL(origin);
      if (originUrl.host !== req.get("host")) {
        res.status(403).json({ error: "Cross-origin API requests are not allowed." });
        return;
      }
    } catch {
      res.status(403).json({ error: "Invalid request origin." });
      return;
    }
    next();
  });
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "Not found" });
  });
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  server.on("error", error => { console.error("Server failed:", error.message); process.exit(1); });
  server.listen(port, "0.0.0.0", () => console.log(`Server listening on port ${port}`));
}

startServer().catch(error => { console.error(error); process.exit(1); });
