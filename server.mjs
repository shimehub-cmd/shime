// Shime web server for Render: serves the website and runs the API (same code as the old Netlify functions).
import express from "express";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import apiFn from "./netlify/functions/api.mjs";
import socialFn from "./netlify/functions/social.mjs";
import { storageMode } from "./storage.mjs";

const require = createRequire(import.meta.url);
const root = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.set("trust proxy", 1);

// 1) Web-standard handlers (Request -> Response)
const raw = express.raw({ type: () => true, limit: "8mb" });
const wrap = fn => async (req, res) => {
  try {
    const url = `${req.protocol}://${req.get("host")}${req.originalUrl}`;
    const hasBody = !["GET", "HEAD"].includes(req.method) && req.body?.length;
    const r = await fn(new Request(url, { method: req.method, headers: req.headers, body: hasBody ? req.body : undefined }));
    res.status(r.status);
    r.headers.forEach((v, k) => res.setHeader(k, v));
    res.send(Buffer.from(await r.arrayBuffer()));
  } catch (e) { console.error(e); res.status(500).json({ error: "Server error" }); }
};
app.all("/api/shime", raw, wrap(apiFn));
app.all("/api/social", raw, wrap(socialFn));

// 2) Classic Netlify-style handlers (Chapa payments)
const classic = file => async (req, res) => {
  const body = req.body?.length ? req.body.toString() : "";
  const out = await require(file).handler({ httpMethod: req.method, headers: req.headers, queryStringParameters: req.query, body });
  res.status(out.statusCode || 200);
  Object.entries(out.headers || {}).forEach(([k, v]) => res.setHeader(k, v));
  res.send(out.body || "");
};
for (const n of ["chapa-init", "chapa-verify"]) app.all(`/.netlify/functions/${n}`, raw, classic(`./netlify/functions/${n}.js`));

app.get("/healthz", (q, r) => r.type("text").send("ok " + storageMode));

// 3) Static website (never expose server code, data or dotfiles)
app.use((req, res, next) => /^\/(\.|node_modules|netlify|data|server\.mjs|storage\.mjs|package|render\.yaml|README)/i.test(req.path) ? res.status(404).end() : next());
app.use(express.static(root, { extensions: ["html"], setHeaders: (res, p) => { if (/\.(html|json)$/.test(p)) res.setHeader("Cache-Control", "no-cache"); } }));
app.use((q, r) => r.status(404).sendFile(path.join(root, "index.html")));

app.listen(process.env.PORT || 3000, () => console.log("Shime running, storage:", storageMode));
