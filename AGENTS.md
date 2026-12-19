<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Mandatory Technical SEO & Screaming Frog Audit Compliance

Before creating or modifying any page, blog post, location guide, service page, tool, or template in this repository, you **MUST** read and enforce every rule in [`SEO_AUDIT_RULES.md`](./SEO_AUDIT_RULES.md):

1. **Page `<title>`:** Must be **30–60 characters** and **≤ 561 pixels**. Always use `title: { absolute: "..." }` so root `layout.tsx` does not append a duplicate `| WillDrafting.in`.
2. **Meta Description:** Must be **70–154 characters** and **≤ 985 pixels** (aim for 135–152 characters).
3. **Heading Hierarchy (`H1` → `H2` → `H3` → `H4`):**
   - Exactly **1 `<h1>`** (**≤ 70 characters**) and **1 `<h2>`** (**≤ 70 characters**, unique across pages) per indexable page. Render all subsequent section headings as `<h3>` (preserving visual classes/styles) so Screaming Frog never flags `H2: Multiple`.
   - Never place `<h2>`, `<h3>`, or `<h4>` before `<h1>`, and never place `<h3>` or `<h4>` between `<h1>` and the single `<h2>`.
   - Shared components (`CallToActionBanner`, `FAQSection`, `TestimonialsSection`, `MapSection`, `PoweredByAma`, `GlobalPopup`, interactive calculators) must use `<h3>` or `<div>` instead of `<h2>`.
4. **Links:**
   - Zero internal `404` or `308` redirect links (always use `/services/...` plural and `/about-us`).
   - Never render icon-only `<Link>`/`<a>` without descriptive text or `<span className="sr-only">`.
   - Keep external outlinks ≤ 10 per page and only link to live `200 OK` HTTPS URLs.
5. **Hreflang:** All pages in a multi-language cluster (`/templates/will-format-*`) must share the exact same reciprocal `alternates.languages` map.
6. **Images:** Always include explicit `width` and `height` attributes (avoid `<Image fill />` without explicit dimensions), keep `alt` text **≤ 100 characters**, and ensure every raster image in `public/` and `blog_images` is **≤ 100 kB (`≤ 100,000` bytes)**.
7. **Content Readability (Flesch Reading Ease ≥ 50.0):** Every indexable page must maintain a Flesch Reading Ease score **≥ 50.0** (aim for **≥ 55.0**, zero `Very Hard` or `Hard` pages) by using concise sentences and plain 1–2 syllable words alongside statutory terms.
8. **Automated Verification:** Run `node scripts/seo-audit-check.mjs` before committing new or modified pages.

# Page Caching Rules (Vercel cost)

Public pages are built once and served from the CDN. A page that runs a function on every view costs money on each visitor and bot hit, so keep these rules:

1. **Never add `export const dynamic = "force-dynamic"` to a public page** (home, about, pricing, contact, `/services`, `/locations`, `/tools`, `/templates`, `/blogs`). These sections are set to static in their `layout.tsx` or `page.tsx`; a page-level `force-dynamic` overrides that. The only exceptions are the nine regional language templates listed in `src/lib/templateLanguages.ts`, which need a per-request `<html lang>`. For that reason `/templates` has no static `layout.tsx`: each English template page sets `dynamic = "force-static"` itself. A `force-static` layout above a language template blanks its request headers and its `<html lang>` falls back to `en`.
2. **Blog wrapper pages (`src/app/blogs/<slug>/page.tsx`) must not export `dynamic`.** Copy an existing wrapper: it only re-exports the `[slug]` page and its metadata.
3. **Blog pages are cached** (`src/app/blogs/layout.tsx`): refreshed on every deploy, whenever the admin blog API writes (`revalidateBlogPages()` in `src/lib/blogCache.ts`), and once a day. Any new code that writes to the `blogs` collection inside the app must call `revalidateBlogPages()` after the write.
4. **The build reads MongoDB** to prerender blog pages. If the database is unreachable the build fails on purpose, so a broken page is never cached.
5. **`src/proxy.ts` runs only on the routes in its `matcher`.** Do not widen it to all paths; security headers come from `next.config.ts`.

# Mandatory Blog Publish → Git → Live Deployment Workflow

**Every blog that is generated and published to MongoDB MUST also be committed and pushed to GitHub.** The live site (https://www.willdrafting.in) is deployed via Vercel from the `main` branch of the GitHub repository. Changes to MongoDB alone are NOT sufficient — the static `page.tsx` route file and OG images must also be committed.

## After running any `publish-*.mjs` script, ALWAYS run:

```bash
node scripts/git-publish-blog.mjs <blog-slug>
```

This single command stages the blog's `src/app/blogs/<slug>/page.tsx`, its `public/images/<slug>.jpg` / `<slug>-og.jpg` images, and `src/data/sitemapData.ts`, then commits and pushes to GitHub, triggering a Vercel redeploy within ~1–2 minutes.

### Full Blog Generation Checklist (in order):

1. Write and run the `scripts/publish-<slug>.mjs` script — inserts to MongoDB as `status: "PUBLISHED"`, creates `src/app/blogs/<slug>/page.tsx`, and updates `src/data/sitemapData.ts`.
2. Verify the blog renders correctly at `http://localhost:3000/blogs/<slug>`.
3. **Run `node scripts/git-publish-blog.mjs <slug>`** — commits and pushes everything to GitHub → Vercel redeploys → blog goes live at `https://www.willdrafting.in/blogs/<slug>` within ~2 minutes.

> **Never skip step 3.** A blog that exists only in MongoDB and local files but is not committed will appear on localhost but will NOT be visible on the live website.

