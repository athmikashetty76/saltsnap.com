# Saltsnap Editorial — Next.js + WordPress

This archive is only for the editorial frontend (`saltsnap.com`), not the deployed About website. The CMS remains `articles.saltsnap.com`. The original public site is unchanged until cutover.

## Run locally

- Node.js 22, `npm ci`
- Copy `.env.example` to `.env.local`. Keep `WORDPRESS_URL=https://articles.saltsnap.com` and `NEXT_PUBLIC_SITE_URL=https://saltsnap.com`.
- `npm run dev -- --port 3001`
- `npm run typecheck`, `npm run lint`, `npm run build`
- `node scripts/audit-wordpress.mjs` before replacing the original WordPress site. This read-only audit compares IDs/slugs and tests endpoints. A failed request is not proof that a route or record is missing.

## Public integrations

Posts, slug detail, category archive, search, pagination, embedded media/terms/authors, direct featured media fallback, published pages, tag archive, public WordPress user author profile and article archive, Featured category lead selection, related posts, approved comments (read-only with pagination), public media gallery, XML sitemap, optional public navigation menu, and optional Yoast JSON metadata with generated metadata fallback. WordPress administrators continue to manage content, moderate comments and upload media in the CMS. Plugin-specific guest author profiles and Rank Math fields are not assumed to be available; verify the live REST registry before adding those plugin-specific mappings. Guest/multiple-author names are displayed without linking to an unrelated WordPress account. No write API or administrative credential is exposed.

The existing editorial masthead and Reel shelf remain intact. Official policies, About, Contact and Advertise links go to `about.saltsnap.com`; known shared page aliases redirect there to avoid maintaining duplicate content. Other legacy published WordPress pages remain accessible in `/pages/`. Those CMS pages retain noindex until their content is reviewed for duplicates.

## Optional publishing webhook

The five-minute cache works without a webhook. To refresh after publication:

1. Generate a long random secret locally (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`). Set `WORDPRESS_REVALIDATE_SECRET` in the editorial server environment, never under NEXT_PUBLIC_ or in committed files.
2. After staging/cutover, install `wordpress-integration/saltsnap-revalidate.php` as a must-use plugin at `wp-content/mu-plugins/saltsnap-revalidate.php` on **articles.saltsnap.com only**. Back up the CMS before modifying it.
3. Add the following constants privately in that CMS's `wp-config.php`, before the stop-editing line. The URL must be the actual running editorial frontend (use staging while testing, production after cutover):

```php
define('SALTSNAP_REVALIDATE_URL', 'https://saltsnap.com/api/revalidate/');
define('SALTSNAP_REVALIDATE_SECRET', 'REPLACE_WITH_YOUR_RANDOM_SECRET');
```

4. Verify an authorized POST to `/api/revalidate/` returns JSON `{"revalidated":true}` and an unauthorized POST returns HTTP 401. Publish/update a test article and check the frontend updates. The plugin sends a non-blocking request; it does not guarantee delivery. Five-minute cache expiry is the fallback.

## Optional WordPress menu

Set `WORDPRESS_MENU_ID` only after verifying anonymous GET `/wp-json/wp/v2/menu-items?menus=ID` succeeds on the CMS. WordPress core menu endpoints may be permission-protected. The frontend falls back to its existing navigation on error; no admin credentials are needed. Only HTTPS Saltsnap-domain links are accepted. The official policy links always remain in the footer.

## Cutover checklist

- Compare all original and copied records and sync any new/changed posts before switching DNS. Verify media files, users, plugin data and admin login separately.
- Test old root-level article slugs and exact nested CMS permalink paths against the new site. Known shared corporate page aliases redirect to About. Old `/wp-content/uploads/` is redirected to the CMS; old REST/admin paths have temporary redirects. Test legacy external API clients (cross-origin redirects may affect authentication or CORS), query-string WordPress permalinks, and historical changed slugs; not all historical redirect patterns can be inferred from the source.
- Confirm canonical URLs, sitemap, robots, mobile performance, links and structured data after the full production build. Use correct live/staging indexing controls before launch. Keep the original site and a fresh database/file backup until verification passes.

## Build settings

Hostinger Web App, Next.js, Node.js 22.x, npm, `npm run build`, `.next`, `npm start` where requested. No SMTP settings are needed by this editorial project. No `.env.local`, build output, dependency folders or credentials are included.

## Editorial UI update
The five editorial desks (212, 213, 215, 214, 217) control the homepage latest feed. Search, the All stories archive, and author/tag archives include all published articles, including historical content. Direct URLs and the sitemap also retain historical articles. Empty homepage desks are omitted. The homepage starts with Latest stories, followed by Instagram Reels and a compact footer. WordPress menus are not displayed in the footer to prevent unrelated category links.

## Maintenance checks

Run `npm test` for mocked WordPress integration tests. CI runs lint, integration tests, build, typecheck and a production dependency audit. The committed `.env` is intentionally retained for public URL configuration; never place secrets in it. Keep webhook secrets in server environment configuration. Remote image optimization is limited to the approved CMS upload path; other images retain direct loading. Verify optimized images, headers and legacy redirects on the deployed host.

## Editorial availability

Homepage desks reuse the latest article feed. One separately cached Featured lookup resolves the category by slug, then requests its newest published post. The selected post takes the exclusive lead slot, is removed from adjacent lists, and the newest eligible published editorial story fills the slot if no Featured post exists. If several posts are assigned Featured, only the newest is shown and a warning is logged. Editors should remove Featured from the previous story before assigning it to a new one. The updated MU plugin invalidates caches on category assignments/removals as well as article saves; install it on the CMS to enable immediate updates. The five-minute cache is the fallback. The public category archive still queries WordPress independently. CMS requests have a seven-second deadline; first-page requests are coalesced within each Node process. Transient failures can use a last-successful feed or the bundled public article snapshot (up to 72 hours old), clearly labeled on the site; searches and later archive pages are never fabricated from partial data. Cached detail is only used when the CMS request fails, not when WordPress confirms a slug is missing. A short cooldown avoids repeated calls during a transient feed outage. The snapshot does not replace WordPress as the source of truth. If the CMS is inaccessible beyond the snapshot lifetime, restore CMS connectivity rather than relying on the snapshot. Check Hostinger Node logs for `[WordPress]` timing and status messages. Keep `WORDPRESS_URL` set to `https://articles.saltsnap.com` and do not expose publishing credentials.

Legacy deployments with `WORDPRESS_URL=https://saltsnap.com` are automatically routed to the real CMS (`https://articles.saltsnap.com`) to prevent recursive frontend calls. The committed `.env` remains untouched; update the Hostinger environment to the correct CMS URL when convenient.

## Search-friendly URLs and migration

Category menus now use `/business-startups/` and the corresponding clean paths for every editorial desk. Published articles use their primary mapped category (Featured is a placement flag), e.g. `/business-startups/article-slug/`. All stories remain accessible at `/articles/`. There is one canonical article URL, reflected in links, metadata, share URLs and the XML sitemap. Old root WordPress permalinks, `/articles/slug/`, `/?category=ID`, `/category/slug/`, `/?p=ID`, and known author/tag archive paths redirect permanently when an equivalent published resource exists. Unknown paths keep HTTP 404. New unmapped categories fall back to `/articles/slug/` until a public category is configured. The crawler rules preserve public article access, and `public/ads.txt` contains the supplied publisher record. Verify third-party crawler preferences separately.

The compact public permalink snapshot provides a 72-hour fallback for the sitemap and known numeric post redirects during CMS outages; successful CMS responses always take precedence.
