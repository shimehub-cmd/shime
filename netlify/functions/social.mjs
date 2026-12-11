// Shime social feed: pulls REAL recent videos/reels from Instagram, Facebook and TikTok.
// GET /api/social  ->  { items:[{platform,id,url,thumb,caption,ts}], status:{instagram,facebook,tiktok} }
//
// Environment variables (Netlify > Site configuration > Environment variables):
//   INSTAGRAM_ACCESS_TOKEN  long-lived token from Meta "Instagram API with Instagram Login" (business/creator account)
//   FACEBOOK_PAGE_ID        numeric ID of the Shime Facebook Page
//   FACEBOOK_PAGE_TOKEN     long-lived Page access token (pages_read_engagement, pages_show_list)
//   TIKTOK_ACCESS_TOKEN     OPTIONAL. TikTok Display API token (scope video.list). Without it, TikTok uses the
//                           public oEmbed lookup for the video links listed in site-config.json > socialPosts.tiktok
//
// Every source fails on its own: if one platform is not set up or errors, the others still load.

const LIMIT = 8;
const clip = (s, n) => { s = String(s ?? "").replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s; };
const get = async (url, opts) => {
  const r = await fetch(url, { ...opts, signal: AbortSignal.timeout(8000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(j?.error?.message || j?.message || "HTTP " + r.status);
  return j;
};

async function instagram() {
  const t = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!t) return { state: "not_configured", items: [] };
  const j = await get(`https://graph.instagram.com/me/media?fields=id,caption,media_type,media_product_type,media_url,thumbnail_url,permalink,timestamp&limit=30&access_token=${encodeURIComponent(t)}`);
  const items = (j.data || [])
    .filter(m => m.media_type === "VIDEO" || m.media_product_type === "REELS")
    .map(m => ({ platform: "instagram", id: m.id, url: m.permalink, thumb: m.thumbnail_url || m.media_url || "", caption: clip(m.caption, 110), ts: m.timestamp }))
    .filter(m => m.url && m.thumb).slice(0, LIMIT);
  return { state: "ok", items };
}

async function facebook() {
  const id = process.env.FACEBOOK_PAGE_ID, t = process.env.FACEBOOK_PAGE_TOKEN;
  if (!id || !t) return { state: "not_configured", items: [] };
  const f = "id,description,title,picture,permalink_url,created_time";
  let rows = [];
  try { rows = (await get(`https://graph.facebook.com/v21.0/${id}/video_reels?fields=${f}&limit=20&access_token=${encodeURIComponent(t)}`)).data || []; } catch (e) { /* fall back to /videos */ }
  if (!rows.length) rows = (await get(`https://graph.facebook.com/v21.0/${id}/videos?fields=${f}&limit=20&access_token=${encodeURIComponent(t)}`)).data || [];
  const items = rows.map(v => ({
    platform: "facebook", id: v.id,
    url: v.permalink_url ? (v.permalink_url.startsWith("http") ? v.permalink_url : "https://www.facebook.com" + v.permalink_url) : `https://www.facebook.com/watch/?v=${v.id}`,
    thumb: v.picture || "", caption: clip(v.description || v.title, 110), ts: v.created_time
  })).filter(v => v.thumb).slice(0, LIMIT);
  return { state: "ok", items };
}

async function tiktok(origin) {
  const tok = process.env.TIKTOK_ACCESS_TOKEN;
  if (tok) {
    const j = await get("https://open.tiktokapis.com/v2/video/list/?fields=id,title,video_description,cover_image_url,share_url,create_time", {
      method: "POST", headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json" }, body: JSON.stringify({ max_count: 20 })
    });
    const items = (j.data?.videos || []).map(v => ({
      platform: "tiktok", id: v.id, url: v.share_url, thumb: v.cover_image_url || "",
      caption: clip(v.title || v.video_description, 110), ts: v.create_time ? new Date(v.create_time * 1000).toISOString() : ""
    })).filter(v => v.url && v.thumb).slice(0, LIMIT);
    return { state: "ok", items };
  }
  // No token: public oEmbed for the video links saved in site-config.json
  let urls = [];
  try { urls = (await get(origin + "/site-config.json")).socialPosts?.tiktok || []; } catch (e) { /* ignore */ }
  urls = urls.filter(u => /^https:\/\/(www\.|vm\.|vt\.)?tiktok\.com\//.test(u)).slice(0, LIMIT);
  if (!urls.length) return { state: "not_configured", items: [] };
  const rows = await Promise.allSettled(urls.map(u => get("https://www.tiktok.com/oembed?url=" + encodeURIComponent(u))));
  const items = rows.map((r, i) => r.status === "fulfilled" && r.value.thumbnail_url
    ? { platform: "tiktok", id: String(r.value.embed_product_id || urls[i]), url: urls[i], thumb: r.value.thumbnail_url, caption: clip(r.value.title, 110), ts: "" } : null).filter(Boolean);
  return { state: items.length ? "ok" : "error", items };
}

export default async (req) => {
  const origin = new URL(req.url).origin;
  const jobs = { instagram: instagram(), facebook: facebook(), tiktok: tiktok(origin) };
  const status = {}, lists = {};
  for (const k of Object.keys(jobs)) {
    try { const r = await jobs[k]; status[k] = r.state; lists[k] = r.items; }
    catch (e) { status[k] = "error"; lists[k] = []; console.error("social", k, e.message); }
  }
  // Interleave so the "All" view mixes platforms (newest first inside each platform)
  const byNew = a => a.slice().sort((x, y) => (y.ts || "").localeCompare(x.ts || ""));
  const q = Object.values(lists).map(byNew), items = [];
  for (let i = 0; q.some(a => i < a.length); i++) q.forEach(a => a[i] && items.push(a[i]));
  return new Response(JSON.stringify({ items, status }), {
    status: 200,
    headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=300, s-maxage=1800, stale-while-revalidate=86400" }
  });
};

export const config = { path: "/api/social" };
