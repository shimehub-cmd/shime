// Shime CRM + feedback API. Data lives in Netlify Blobs. Admin actions need the ADMIN_PASSWORD env variable.
import { getStore } from "@netlify/blobs";
import { createHash } from "node:crypto";
const J = (s, b) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
const KIND = { inquiry: "inq", testimonial: "tm", private: "fb" };
const cut = (v, n) => String(v ?? "").trim().slice(0, n);
const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const okPw = (given) => { const real = process.env.ADMIN_PASSWORD || "ShimeAdmin2026"; if (!given || given.length !== real.length) return false; let d = 0; for (let i = 0; i < real.length; i++) d |= given.charCodeAt(i) ^ real.charCodeAt(i); return d === 0; };
const STATUS = ["new", "contacted", "confirmed", "lost"], TM = ["pending", "approved", "rejected"];
async function all(store, prefix) {
  const { blobs } = await store.list({ prefix });
  const rows = await Promise.all(blobs.map(b => store.get(b.key, { type: "json" })));
  return rows.filter(Boolean).sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
}
export default async (req) => {
  const store = getStore({ name: "shime", consistency: "strong" });
  try {
    if (req.method === "GET") {
      const q = new URL(req.url).searchParams.get("a");
      if (q === "config") return J(200, (await store.get("cfg/site", { type: "json" })) || {});
      if (q === "img") {                                   // pictures uploaded from Admin > Pictures
        const id = (new URL(req.url).searchParams.get("id") || "").replace(/[^a-f0-9]/g, "").slice(0, 40);
        const im = id && await store.get("imgs/" + id, { type: "json" });
        if (!im) return new Response("Not found", { status: 404 });
        return new Response(Buffer.from(im.d, "base64"), { status: 200, headers: { "Content-Type": im.t, "Cache-Control": "public, max-age=31536000, immutable" } });
      }
      if (q === "founder") return J(200, (await store.get("cfg/founder", { type: "json" })) || {});
      if (q !== "testimonials") return J(400, { error: "Unknown request" });
      const list = (await all(store, "tm/")).filter(t => t.status === "approved").map(t => ({ n: t.name, q: t.message, r: t.rating, e: t.event }));
      return J(200, { testimonials: list });
    }
    if (req.method !== "POST") return J(405, { error: "Method not allowed" });
    const b = await req.json().catch(() => ({})), now = new Date().toISOString();
    if (b.bot) return J(200, { ok: true });               // honeypot
    if (KIND[b.a]) {                                         // public submissions
      const id = rid(); let rec;
      if (b.a === "inquiry") {
        if (!cut(b.name, 120) || !cut(b.phone, 40)) return J(400, { error: "Name and phone are required." });
        rec = { id, name: cut(b.name, 120), email: cut(b.email, 160), phone: cut(b.phone, 40), date: cut(b.date, 10), guests: cut(b.guests, 8), package: cut(b.package, 60), message: cut(b.message, 2000), status: "new", notes: "", source: "website", createdAt: now };
      } else if (b.a === "testimonial") {
        if (!cut(b.name, 120) || cut(b.message, 1200).length < 10) return J(400, { error: "Please add your name and a short message." });
        rec = { id, name: cut(b.name, 120), event: cut(b.event, 80), rating: Math.min(5, Math.max(1, +b.rating || 5)), message: cut(b.message, 1200), status: "pending", createdAt: now };
      } else {
        if (cut(b.message, 2000).length < 5) return J(400, { error: "Please write your feedback." });
        rec = { id, name: cut(b.name, 120), contact: cut(b.contact, 160), booked: ["yes", "no"].includes(b.booked) ? b.booked : "unsure", rating: Math.min(5, Math.max(0, +b.rating || 0)), message: cut(b.message, 2000), read: false, createdAt: now };
      }
      await store.setJSON(KIND[b.a] + "/" + id, rec);
      return J(200, { ok: true });
    }
    if (b.a !== "admin") return J(400, { error: "Unknown request" });
    if (!okPw(req.headers.get("x-admin-key"))) return J(401, { error: "Wrong password" });
    if (b.op === "ping") return J(200, { ok: true, defaultPassword: !process.env.ADMIN_PASSWORD });
    if (b.op === "list") return J(200, { inquiries: await all(store, "inq/"), testimonials: await all(store, "tm/"), feedback: await all(store, "fb/") });
    if (b.op === "image") {                                  // store one picture, return its public URL
      const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(b.data || ""));
      if (!m || m[2].length > 3500000) return J(400, { error: "Photo is not valid or too large." });
      const id = createHash("sha1").update(m[2]).digest("hex");
      await store.setJSON("imgs/" + id, { t: m[1], d: m[2] });
      return J(200, { ok: true, url: "/api/shime?a=img&id=" + id });
    }
    if (b.op === "cfg") {                                    // publish site settings live (no redeploy)
      const c = b.cfg;
      if (!c || typeof c !== "object" || Array.isArray(c)) return J(400, { error: "Invalid settings." });
      delete c.chapaPublic;
      if (c.founder && /^data:/.test(c.founder.img || "")) delete c.founder.img;   // founder photo is stored by the founder op
      const txt = JSON.stringify(c);
      if (/data:image\//.test(txt) || txt.length > 900000) return J(400, { error: "Settings still contain unsaved pictures or are too large." });
      await store.setJSON("cfg/site", c);
      return J(200, { ok: true });
    }
    if (b.op === "founder") {
      const img = String(b.img || "");
      if (img.length > 2500000 || (img && !/^data:image\/(jpeg|png|webp);base64,/.test(img) && !/^img\//.test(img))) return J(400, { error: "Photo is not valid or too large." });
      await store.setJSON("cfg/founder", { img, name: cut(b.name, 120), role: cut(b.role, 120), updatedAt: now });
      return J(200, { ok: true });
    }
    const p = KIND[b.kind]; if (!p) return J(400, { error: "Unknown record type" });
    if (b.op === "create" && b.kind === "inquiry") {
      const id = rid(), r = b.data || {};
      const rec = { id, name: cut(r.name, 120), email: cut(r.email, 160), phone: cut(r.phone, 40), date: cut(r.date, 10), guests: cut(r.guests, 8), package: cut(r.package, 60), message: cut(r.message, 2000), status: STATUS.includes(r.status) ? r.status : "new", notes: cut(r.notes, 3000), source: cut(r.source, 30) || "manual", createdAt: now, updatedAt: now };
      if (!rec.name) return J(400, { error: "Name is required" });
      await store.setJSON(p + "/" + id, rec); return J(200, { ok: true, record: rec });
    }
    const key = p + "/" + cut(b.id, 40), cur = await store.get(key, { type: "json" });
    if (!cur) return J(404, { error: "Record not found" });
    if (b.op === "delete") { await store.delete(key); return J(200, { ok: true }); }
    if (b.op === "update") {
      const d = b.data || {};
      if (b.kind === "inquiry") { if (STATUS.includes(d.status)) { cur.status = d.status; cur.statusAt = now; } if ("notes" in d) cur.notes = cut(d.notes, 3000); if ("lostReason" in d) cur.lostReason = cut(d.lostReason, 300); }
      if (b.kind === "testimonial") { if (TM.includes(d.status)) cur.status = d.status; if ("message" in d) cur.message = cut(d.message, 1200); }
      if (b.kind === "private" && "read" in d) cur.read = !!d.read;
      cur.updatedAt = now; await store.setJSON(key, cur); return J(200, { ok: true, record: cur });
    }
    return J(400, { error: "Unknown action" });
  } catch (e) { return J(500, { error: "Server error: " + e.message }); }
};
export const config = { path: "/api/shime" };
