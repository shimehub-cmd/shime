// Tiny key-value store with the same calls the API uses from @netlify/blobs: get, setJSON, delete, list.
// Production (Render free plan): data lives as JSON files in a PRIVATE GitHub repo, because Render's free disk is wiped
// on every restart/deploy. Set GITHUB_TOKEN + DATA_REPO. Without them it falls back to ./data on disk (testing only).
import fs from "node:fs/promises";
import path from "node:path";

const TOKEN = process.env.GITHUB_TOKEN, REPO = process.env.DATA_REPO, BRANCH = process.env.DATA_BRANCH || "main";
const TTL = 120000;                                   // memory cache; this server is the only writer
const cache = new Map(), lists = new Map(), shas = new Map();
let queue = Promise.resolve();                        // GitHub rejects parallel commits to one branch, so writes go one by one
const serial = fn => (queue = queue.then(fn, fn));

const fileOf = k => "data/" + String(k).replace(/[^A-Za-z0-9/_-]/g, "") + ".json";
const hdr = (extra = {}) => ({ Authorization: "Bearer " + TOKEN, "User-Agent": "shime-site", "X-GitHub-Api-Version": "2022-11-28", ...extra });
const url = p => `https://api.github.com/repos/${REPO}/contents/${p}`;

async function ghGet(key) {
  const p = fileOf(key);
  const r = await fetch(`${url(p)}?ref=${BRANCH}`, { headers: hdr({ Accept: "application/vnd.github.raw+json" }) });
  if (r.status === 404) { shas.delete(key); return null; }
  if (!r.ok) throw new Error("GitHub read failed (" + r.status + ")");
  const txt = await r.text();
  return JSON.parse(txt);
}
async function ghSha(key) {
  const r = await fetch(`${url(fileOf(key))}?ref=${BRANCH}`, { headers: hdr() });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error("GitHub read failed (" + r.status + ")");
  return (await r.json()).sha;
}
async function ghPut(key, val) {
  const body = async () => JSON.stringify({ message: "update " + key, branch: BRANCH, content: Buffer.from(JSON.stringify(val)).toString("base64"), sha: (await ghSha(key)) || undefined });
  for (let i = 0; i < 3; i++) {
    const r = await fetch(url(fileOf(key)), { method: "PUT", headers: hdr({ "Content-Type": "application/json" }), body: await body() });
    if (r.ok) return;
    if (r.status !== 409 && r.status !== 422) throw new Error("GitHub write failed (" + r.status + "): " + (await r.text()).slice(0, 160));
  }
  throw new Error("GitHub write conflict, try again");
}
async function ghDel(key) {
  const sha = await ghSha(key); if (!sha) return;
  const r = await fetch(url(fileOf(key)), { method: "DELETE", headers: hdr({ "Content-Type": "application/json" }), body: JSON.stringify({ message: "delete " + key, branch: BRANCH, sha }) });
  if (!r.ok) throw new Error("GitHub delete failed (" + r.status + ")");
}
async function ghList(prefix) {
  const dir = fileOf(prefix.replace(/\/$/, "") + "/x").replace(/\/x\.json$/, "");
  const r = await fetch(`${url(dir)}?ref=${BRANCH}`, { headers: hdr() });
  if (r.status === 404) return [];
  if (!r.ok) throw new Error("GitHub list failed (" + r.status + ")");
  return (await r.json()).filter(f => f.type === "file" && f.name.endsWith(".json")).map(f => prefix.replace(/\/?$/, "/") + f.name.slice(0, -5));
}

const dataDir = process.env.DATA_DIR || "./data";
const lf = k => path.join(dataDir, fileOf(k).slice(5));
const local = {
  async get(k) { try { return JSON.parse(await fs.readFile(lf(k), "utf8")); } catch { return null; } },
  async put(k, v) { await fs.mkdir(path.dirname(lf(k)), { recursive: true }); await fs.writeFile(lf(k), JSON.stringify(v)); },
  async del(k) { await fs.rm(lf(k), { force: true }); },
  async list(pre) { try { return (await fs.readdir(path.dirname(lf(pre.replace(/\/?$/, "/") + "x")))).filter(n => n.endsWith(".json")).map(n => pre.replace(/\/?$/, "/") + n.slice(0, -5)); } catch { return []; } }
};
const useGh = !!(TOKEN && REPO);
if (!useGh) console.warn("[storage] GITHUB_TOKEN / DATA_REPO not set: saving to local disk, which Render erases on restart.");

export const storageMode = useGh ? "github" : "local";
export function getStore() {
  return {
    async get(key) {
      const c = cache.get(key); if (c && c.exp > Date.now()) return c.v;
      const v = useGh ? await ghGet(key) : await local.get(key);
      cache.set(key, { v, exp: Date.now() + TTL }); return v;
    },
    async setJSON(key, val) {
      await serial(() => useGh ? ghPut(key, val) : local.put(key, val));
      cache.set(key, { v: val, exp: Date.now() + TTL }); lists.clear();
    },
    async delete(key) {
      await serial(() => useGh ? ghDel(key) : local.del(key));
      cache.set(key, { v: null, exp: Date.now() + TTL }); lists.clear();
    },
    async list({ prefix = "" } = {}) {
      const c = lists.get(prefix); if (c && c.exp > Date.now()) return { blobs: c.v.map(key => ({ key })) };
      const keys = useGh ? await ghList(prefix) : await local.list(prefix);
      lists.set(prefix, { v: keys, exp: Date.now() + TTL }); return { blobs: keys.map(key => ({ key })) };
    }
  };
}
