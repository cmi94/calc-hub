// Local preview of the same clean URLs Cloudflare Pages serves from out/.
import "./preview-segments.mjs";
import { createServer } from "node:http";
import { createReadStream, statSync } from "node:fs";
import { resolve, sep, extname } from "node:path";
const base = resolve("out");
const mime = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".txt": "text/plain",
  ".xml": "application/xml",
};
createServer((req, res) => {
  let file;
  try {
    const path = resolve(base, "." + decodeURIComponent(new URL(req.url, "http://localhost").pathname));
    file = [path, path + ".html", resolve(path, "index.html")].find(
      (p) => p.startsWith(base + sep) && statSync(p, { throwIfNoEntry: false })?.isFile(),
    );
  } catch {}
  if (!file) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.setHeader("content-type", (mime[extname(file)] ?? "application/octet-stream") + "; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  createReadStream(file)
    .on("error", () => res.destroy())
    .pipe(res);
}).listen(Number(process.env.PORT || 4173), "127.0.0.1", () => console.log("Preview ready"));
