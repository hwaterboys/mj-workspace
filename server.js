#!/usr/bin/env node
"use strict";

const fs = require("fs");
const http = require("http");
const path = require("path");
const { URL } = require("url");

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 4173;
const HOST = process.env.HOST || "0.0.0.0";
const config = JSON.parse(fs.readFileSync(path.join(ROOT, "projects.json"), "utf8"));
const PROJECT_SLUGS = new Set(config.projects.map((project) => project.slug));
const PROJECT_ALIASES = {
  fivedollartable: "5mealplanner"
};

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".txt": "text/plain; charset=utf-8",
  ".wasm": "application/wasm",
  ".onnx": "application/octet-stream",
  ".bin": "application/octet-stream",
  ".task": "application/octet-stream",
  ".tflite": "application/octet-stream",
  ".data": "application/octet-stream",
  ".mp3": "audio/mpeg",
  ".mp4": "video/mp4",
  ".pdf": "application/pdf"
};

function send(res, status, body, headers) {
  res.writeHead(status, headers);
  res.end(body);
}

function safeJoin(root, requestPath) {
  const decoded = decodeURIComponent(requestPath);
  const normalized = path.normalize(decoded).replace(/^(\.\.[/\\])+/, "");
  const resolved = path.join(root, normalized);
  if (resolved !== root && !resolved.startsWith(root + path.sep)) return null;
  return resolved;
}

function splitPath(pathname) {
  const trimmed = pathname.replace(/\/+$/, "") || "/";
  const parts = trimmed.split("/").filter(Boolean);
  return parts;
}

function projectSlug(pathname) {
  const first = splitPath(pathname)[0];
  if (!first) return null;
  const lower = first.toLowerCase();
  if (PROJECT_ALIASES[lower]) return PROJECT_ALIASES[lower];
  return PROJECT_SLUGS.has(lower) ? lower : null;
}

function canonicalPath(pathname) {
  const slug = projectSlug(pathname);
  if (!slug) return pathname;

  const parts = pathname.split("/");
  const first = splitPath(pathname)[0] || "";
  const hadTrailingSlash = pathname.endsWith("/") && pathname !== "/";
  parts[1] = slug;

  const onlySlug = splitPath(pathname).length === 1;
  if (PROJECT_ALIASES[first.toLowerCase()] && onlySlug) {
    return `/${slug}/`;
  }
  if (onlySlug && !hadTrailingSlash) {
    return `/${slug}/`;
  }

  return parts.join("/") || "/";
}

function existingFile(requestPath) {
  const resolved = safeJoin(ROOT, requestPath);
  if (!resolved || !fs.existsSync(resolved)) return null;
  const stat = fs.statSync(resolved);
  if (stat.isFile()) return resolved;
  if (stat.isDirectory()) {
    const indexPath = path.join(resolved, "index.html");
    if (fs.existsSync(indexPath) && fs.statSync(indexPath).isFile()) {
      return indexPath;
    }
  }
  return null;
}

function fileFor(requestPath) {
  let relative = requestPath === "/" ? "/index.html" : requestPath;
  if (relative.endsWith("/")) relative += "index.html";

  const direct = existingFile(relative);
  if (direct) return direct;

  const htmlSibling = existingFile(`${relative}.html`);
  if (htmlSibling) return htmlSibling;

  return null;
}

function looksLikeAsset(requestPath) {
  const base = path.posix.basename(requestPath.replace(/\/+$/, ""));
  return Boolean(path.posix.extname(base));
}

function spaFallback(requestPath) {
  const slug = projectSlug(requestPath);
  if (!slug || looksLikeAsset(requestPath)) return null;
  return existingFile(`/${slug}/__spa.html`) || existingFile(`/${slug}/index.html`);
}

function parseRange(rangeHeader, size) {
  if (!rangeHeader) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
  if (!match) return null;

  let start = match[1] === "" ? null : Number(match[1]);
  let end = match[2] === "" ? null : Number(match[2]);
  if (start === null && end === null) return null;

  if (start === null) {
    const suffix = end;
    start = Math.max(size - suffix, 0);
    end = size - 1;
  } else if (end === null || end >= size) {
    end = size - 1;
  }

  if (!Number.isFinite(start) || !Number.isFinite(end) || start >= size || start > end) {
    return { unsatisfiable: true };
  }

  return { start, end };
}

function sendFile(req, res, filePath) {
  const stat = fs.statSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const type = MIME[ext] || "application/octet-stream";
  const range = parseRange(req.headers.range, stat.size);
  const headers = {
    "Content-Type": type,
    "Accept-Ranges": "bytes",
    "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=300"
  };

  if (range && range.unsatisfiable) {
    send(res, 416, "Range not satisfiable", {
      "Content-Range": `bytes */${stat.size}`,
      "Content-Type": "text/plain; charset=utf-8"
    });
    return;
  }

  const start = range ? range.start : 0;
  const end = range ? range.end : stat.size - 1;
  const length = stat.size === 0 ? 0 : end - start + 1;
  headers["Content-Length"] = String(length);
  if (range) headers["Content-Range"] = `bytes ${start}-${end}/${stat.size}`;

  res.writeHead(range ? 206 : 200, headers);
  if (req.method === "HEAD" || stat.size === 0) {
    res.end();
    return;
  }

  fs.createReadStream(filePath, { start, end }).pipe(res);
}

const server = http.createServer((req, res) => {
  try {
    if (req.method !== "GET" && req.method !== "HEAD") {
      send(res, 405, "Method not allowed", {
        Allow: "GET, HEAD",
        "Content-Type": "text/plain; charset=utf-8"
      });
      return;
    }

    const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    const originalPath = url.pathname || "/";
    const canonical = canonicalPath(originalPath);

    if (canonical !== originalPath) {
      send(res, 301, "Redirecting to the canonical path.", {
        Location: canonical + url.search,
        "Content-Type": "text/plain; charset=utf-8"
      });
      return;
    }

    const filePath = fileFor(canonical) || spaFallback(canonical);
    if (!filePath) {
      const notFound = path.join(ROOT, "404.html");
      if (req.method === "HEAD") {
        send(res, 404, "", { "Content-Type": "text/html; charset=utf-8" });
        return;
      }
      const body = fs.existsSync(notFound) ? fs.readFileSync(notFound) : "Not found";
      send(res, 404, body, { "Content-Type": "text/html; charset=utf-8" });
      return;
    }

    sendFile(req, res, filePath);
  } catch (error) {
    send(res, 500, "Server error", { "Content-Type": "text/plain; charset=utf-8" });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`MJ Workspace running at http://127.0.0.1:${PORT}`);
});
