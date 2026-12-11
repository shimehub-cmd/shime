SHIME WEBSITE v2 - DEPLOY
Pages: index.html (home), about.html, plan.html (Plan Your Day), feedback.html, admin.html (CRM + settings).

1. Deploy the WHOLE folder (including package.json, netlify.toml, netlify/functions and assets) to Netlify.
   Use Git-connected deploy or "netlify deploy --prod". Customer records are stored in Netlify Blobs
   through netlify/functions/api.mjs, which needs the dependency in package.json to be installed on deploy.
2. Site configuration > Environment variables:
   ADMIN_PASSWORD   (required: your admin password; default ShimeAdmin2026 is used if missing)
   CHAPA_SECRET_KEY (for online deposits; use the test key first)
3. Open /admin.html and sign in. Dashboard, Inquiries, Confirmed clients, Did not proceed, Testimonials and
   Private feedback work on the live site. "Site content" tabs edit text/photos/partners; use Publish to download
   site-config.json, replace the file and redeploy.
4. Replace img/founder.svg with the founder's photo: upload it in Admin > Pictures, or add img/founder.jpg and set
   "founder.img" in site-config.json. Upload partner logos in Admin > Pictures (they show as text until then).
5. Add the real TikTok link and office address in Admin > Site content.

--- v3 updates ---
Palette: plum, rose and sage (CSS variables at top of assets/site.css). Header: true glassmorphism (backdrop blur + hairline borders).
Admin: sidebar navigation, analytics dashboard (live refresh every 20s, sample-data preview), Bookings calendar (block dates),
Founder profile (upload photo, save and publish live through the backend, no redeploy), Security (sign out, full JSON backup).

--- v4 updates ---
Palette: logo gold (#D5AC36) with ivory white and warm espresso ink. Gold is for fills/accents; text on gold uses ink (7.8:1) and gold text on light uses deep gold #8A6A12 (5:1).
Separate pages: index, about, services, gallery, packages (with FAQ + quote form), plan, reviews, contact (+ feedback). Header: Home, About, Services, Gallery, Packages, Plan Your Day, Reviews, Contact.
Admin: sample data is ON by default in every tab (banner at top, "Use real data" to switch). Edits are disabled while sample data is shown.

--- v5 --- Cleaner glass header (readable on every page, bar hides on scroll), plan/feedback content no longer sits under the header, admin sample-data switch in sidebar (real mode shows empty states, never stale demo records).

--- v6 --- Removed the ivory strip behind the header on Plan/Feedback (page now starts with a photo hero); tile + hero images fixed (CSS url() in variables resolved to the wrong folder); home tiles use blurred glass panels over photos.

--- v7 --- Footer credit 'Developed by Addis Software' (phone: call +251940182503, computer: email leoulnigussu@gmail.com).

--- v8 --- Home page: one 'Discover Shime' showcase combining a self-playing Gallery carousel, Services sample and Packages sample (glass cards). Separate pages remain in the menu.

--- v9 --- Developer credit button reduced to about half size.

--- v10 --- Fixed: page froze on scroll with a white strip on the side. The home showcase cards used the class "sc",
which is the same class the script adds to <body> on scroll, so the body picked up the card styles (overflow hidden,
padding, flex). Cards renamed to "shc".

--- v11 --- Home: Gallery carousel now full width; Services and Packages cards sit side by side under it (stacked on phones).
Trusted partners carousel added to the home page (same logos as Services, edited in Admin).

--- v12 --- Gallery takes videos (Admin > Pictures > Add gallery video: put the .mp4 in the img folder, then add its path).
Gallery page: even 4:5 grid, All/Photos/Videos filter, Show more after 12. Lightbox plays videos.
Home: Reels section (Admin > Pictures > Reels; until reels are added it shows photo tiles linking to Instagram),
"Tell us about your day" inquiry form, Trusted partners.

--- v13 --- Live social feed on the home Reels section (Instagram, TikTok, Facebook) via netlify/functions/social.mjs (/api/social).
Set in Netlify > Environment variables, then redeploy:
  INSTAGRAM_ACCESS_TOKEN  long-lived token (Instagram API with Instagram Login; account must be Business/Creator)
  FACEBOOK_PAGE_ID + FACEBOOK_PAGE_TOKEN  (Page access token with pages_read_engagement)
  TIKTOK_ACCESS_TOKEN  optional (TikTok Display API, scope video.list). Without it, paste TikTok video links into
  site-config.json > socialPosts > tiktok and the site reads each video's real thumbnail/title from TikTok oEmbed.
Also set "facebook" (page link) and "tiktok" (profile link) in site-config.json or Admin > Site content.
Results are cached ~30 minutes. A platform that is not set up is skipped; the section falls back to the old tiles.

--- v14: RENDER (free plan) + GITHUB ---
The site now runs as one Node web service (server.mjs) that serves the pages AND the API. Photos and settings you change
in Admin are saved as files in a separate PRIVATE GitHub repo (Render's free disk is erased on every restart), so no paid
database is needed and no redeploy happens when you change a photo.
1. GitHub: create a NEW PRIVATE repo, e.g. shime-data (tick "Add a README"). Then Settings > Developer settings >
   Fine-grained tokens > Generate: repository access = only shime-data, permission "Contents: Read and write". Copy the token.
2. Render: New > Web Service > connect the website repo. Build command: npm install   Start command: node server.mjs   Plan: Free.
3. Render > Environment, add: ADMIN_PASSWORD, GITHUB_TOKEN (the token), DATA_REPO (yourname/shime-data), SITE_URL
   (https://events.shimehub.online), and optionally CHAPA_SECRET_KEY, INSTAGRAM_ACCESS_TOKEN, FACEBOOK_PAGE_ID, FACEBOOK_PAGE_TOKEN.
4. Open https://events.shimehub.online/healthz  ->  it must say "ok github". If it says "ok local", GITHUB_TOKEN/DATA_REPO are missing.
5. Free plan sleeps after 15 min idle (first visit then takes ~30s). Fix for free: create a free uptimerobot.com monitor
   for https://events.shimehub.online/healthz every 5 minutes.
6. Admin > Pictures: Replace / Add / Delete save automatically and go live at once. Do not commit photos to the website repo.
