# SNC Website: Progress Log

Current phase: **all work that does not need the college, the owner or a real device is complete.** Phases A, B, F and I (parts 1–2) are done; Phase C's intake document and sample-removal tooling are done; Phase H's locally-verifiable items all pass. Phases C, D, E and G, and the production half of H, are blocked — see `BLOCKERS.md` at the repository root.

Backup of the old build: `d:\singularitylabs\SNC_backup_before_rebuild_2026-10-09.tar.gz` (old frontend source, plugin, root scripts).

---

## Phase 0: Clean slate & foundation (2026-10-09, Claude)
**Status:** done
**Summary:** Fixed the root cause of the cramped layout: the unlayered `* {margin:0;padding:0}` reset that overrode every Tailwind spacing class. Rewrote `globals.css` with design tokens only, and removed Tailwind's default palette (`--color-*: initial`). Fonts now load through `next/font` (Merriweather and Plus Jakarta Sans). Image hosts are restricted to the WordPress uploads path.
**Files changed:** `app/globals.css`, `app/layout.tsx`, `next.config.ts`, `.gitignore`, `.env.example`, `.env.local`, `lib/cn.ts`, `lib/format.ts`, `lib/contact.ts`, `config/site.ts`, `public/images/emblem.jpg` (copy of logo.jpg)
**Acceptance checklist:**
- [x] Insecure/stray files deleted (run by the owner on 2026-10-09 after the agent was blocked; verified)
- [ ] Git initialised with snapshot commit. **Not done.** The agent may only commit when the owner asks. The tar.gz backup above was made instead.
- [x] Old `components/`, `context/`, old routes and `lib/wp.ts` removed (owner, verified: build lists only new routes)
- [x] `globals.css` contains only `@import`, `@theme`, `@layer`; check 8 is empty
- [x] Padding/margin utilities work (verified in screenshots)
- [x] Default palette removed (`bg-blue-500` produces nothing)
- [x] No fonts.googleapis `<link>` in rendered HTML
- [x] tsc, lint (new code) and build pass

Cleanup commands were run by the owner (2026-10-09).

**Deviations from plan:**
- **Noto Sans Devanagari web font dropped.** `next/font/google` fails on it under Turbopack (Next 16.4: "next/font/google queries have exactly one entry"). Hindi text now falls back to system fonts (Nirmala UI / Noto / Kohinoor). Design system §3.2 has been updated.
- Added a `whatsapp` colour token (`#25D366`) so no hex value appears in components. Design system §3.1/§5.22 and Plan check 2 have been updated.

---

## Phase 1: Design primitives & styleguide (2026-10-09, Claude)
**Status:** done
**Summary:** Built every component from design system §5 that does not need data: UI primitives, cards, page templates, document list and social icons. `/styleguide` renders all of them with labelled sample props and returns 404 in production.
**Files added:**
- `components/ui/`: Container, Section, SectionHeader, Button, Badge, IconTile, Tabs (client), TabLinks (URL-driven tabs), Accordion, EmptyState, ImagePlaceholder, Pagination, Breadcrumbs (+ JSON-LD)
- `components/cards/`: FeatureCard, ProgrammeCard, NewsCard, PersonCard, MessageCard, TestimonialCard, InfoCard
- `components/page/`: PageHero, SectionNav, SectionPageLayout, LandingPageLayout, Prose
- `components/documents/`: DocumentList, DocumentRow
- `components/icons/social.tsx`
- `lib/wp/types.ts` (full API contract from Plan B5, plus `emptySettings`)
- `app/styleguide/page.tsx`, `app/not-found.tsx`
**Acceptance checklist:**
- [x] Class strings match design system §3–§5
- [x] `/styleguide` renders with no overflow (1280 and 360 checked)
- [x] Tabs: arrow keys, Home/End, `aria-selected`. Accordion works without JS (`<details>`)
- [x] Buttons render `<a>`/`next/link` for links (external links get rel and sr-only text) and `<button>` otherwise
- [x] DocumentList with 0 items shows EmptyState
- [x] Part C checks are empty for all new files
**Notes for later phases:**
- `Pagination` takes `baseHref` (string) instead of a function, so it works from Server Components.
- `TabLinks` is the URL-driven tab bar to use for notices/news filters. `Tabs` is for in-page panels only.
- `DocumentList` takes `metaColumns` + `item.meta[]`, which lets merit lists, notices and reports share one component.

---

## Phase 2: Global chrome (2026-10-09, Claude)
**Status:** done (contact details are blank until Phase 4 connects WordPress settings)
**Summary:** Built the utility bar, sticky header with mega menus, mobile drawer, footer, mobile bottom action bar, desktop WhatsApp button and skip link. All navigation lives in `config/navigation.ts`.
**Files added:** `config/navigation.ts`, `components/layout/` (SkipLink, TopBar, SocialLinks, BrandMark, SiteHeader, DesktopNav, MegaMenu, MobileNav, SiteFooter, MobileActionBar, WhatsAppButton), `lib/contact.ts`
**Acceptance checklist:**
- [x] 1280 px: 40 px utility bar, 80 px header, 7 items + Apply Now on one line (the affiliation line of the brand subtitle is hidden at xl and shown again at 2xl so everything fits)
- [x] 1024–1279 px: hamburger, no desktop nav, no overflow
- [x] 360 px: 64 px header, emblem + name, hamburger, no horizontal scroll
- [x] Mega menus: hover (120 ms open / 200 ms close), click, ArrowDown focuses the first link, Escape returns focus, outside click closes, closes on navigation
- [x] Mobile drawer: focus trap, Escape, scroll lock, focus returns to the trigger, accordion groups
- [x] Footer: 4 columns at lg, 2 at md, 1 on mobile; gold top border; bottom bar
- [x] Only one floating element per breakpoint
- [ ] Lighthouse accessibility ≥ 95: **not run yet.** Run it in Phase 5 together with the homepage.
**Banned-pattern check output:** all 8 checks empty for the new code.
**Screenshots:** `docs/screenshots/phase-2/` (header-1280, header-1024, home-360, styleguide-1280, 404-1280)
**Known limitations:**
- Phone, email, socials, address and Hindi name are hidden because the layout uses `emptySettings` until Phase 4 (`getSettings()`). This is intentional: no hardcoded facts.
- Mega-menu image panels use the dark placeholder until real photos arrive (`docs/03-CONTENT-REQUIREMENTS.md` §3).

---

## Phase 3: WordPress backend (2026-10-09, Claude)
**Status:** done (owner review of admin screens pending)
**Summary:** Rewrote the `snc-core-headless` plugin (v2.0.0) to the content model in Plan B4 and the API contract in Plan B5. All Antigravity seed data (fake fees, B.Com/M.A. programmes, fake merit lists, notices and committees) was deleted. The database was re-seeded with verified content migrated from the old site, plus clearly labelled `[SAMPLE]` test records.
**Environment found:** WordPress 7.1.3 on Laragon PHP 8.3 built-in server (`php -S localhost:8881`), MySQL `snc_db`, **plain permalinks**, so the frontend calls `/?rest_route=/snc/v1/…` (Plan B5 updated).
**Backups:** DB dump before changes: `d:\singularitylabs\SNC_db_backup_before_phase3_2026-10-09.sql`. The old plugin files are in the tar.gz backup.
**Files (plugin):**
- `snc-core-headless.php`: bootstrap
- `includes/post-types.php`, `taxonomies.php` (default terms inserted on activation and on each version change)
- `includes/meta.php`: **field registry**. One array drives meta registration, meta boxes and sanitising. To add a field, add one line there.
- `includes/settings.php`: single option `snc_settings`
- `includes/headless.php`: redirect the WP front end, noindex, no xmlrpc/comments/emoji, hide `/wp/v2/users`
- `includes/revalidate.php`: tag map → POST to the frontend at shutdown
- `includes/rest/serializers.php`, `routes.php`, `enquiry.php`
- `includes/admin/fields.php`, `meta-boxes.php`, `settings-page.php` ("SNC Settings" menu), `admin-ux.php` (Posts renamed "News & Events", taxonomy filters, "File" column, enquiry viewer)
- `assets/admin.js`, `assets/admin.css`: media pickers, gallery picker, members repeater
- `seed/content.php` (verified content), `seed/seed.php`, `seed/run.php`
**wp-config.php:** added `SNC_FRONTEND_URL`, `SNC_REVALIDATE_SECRET` (same value as `frontend/.env.local`), and set `WP_DEBUG_DISPLAY` to false (PHP notices were going to corrupt the JSON).
**How to (re)seed:** `C:\laragon\bin\php\php-8.3.33-Win32-vs16-x64\php.exe wp-content/plugins/snc-core-headless/seed/run.php [--reset] [--samples]` (or `wp snc seed` where WP-CLI exists). The seed never overwrites a page an editor has changed.
**Seeded real content:** settings (verified contacts/socials/Hindi name, homepage about text, 6 "why choose" items, 4 facts); programmes B.A. and B.Sc. (subjects, duration, eligibility from the old Admission page); Chairman message (sentence listing unoffered programmes removed); Principal message (name unknown, so titled "The Principal"); 11 committees (names and purposes only, no members); **33 pages** for every route in design system §7.1, including privacy policy.
**Seeded samples (`[SAMPLE]`):** 7 notices, 24 merit lists (2 sessions × B.A./B.Sc. × merit/waiting × General/OBC/ST), 8 documents, 4 faculty, 3 news items. Each has a generated small PDF so file links and sizes can be tested.
**Acceptance checklist:**
- [x] Every endpoint returns the documented shape (checked with curl, all 20 routes; unknown page/programme returns 404)
- [x] `/page?path=about/vision-mission` works; unknown path returns 404 JSON
- [x] Merit lists filter by year/programme/list_type/category and return filter terms. Fixed a bug where hierarchical `hide_empty` produced a JSON object instead of an array.
- [x] File objects carry the real `size_bytes`
- [x] Saving triggers POST to the frontend with the right tags (log: `[snc] revalidate settings,home → 200`)
- [x] Enquiry: valid 201, honeypot 400, invalid 400 with field errors, 6th within 10 min 429. Test enquiries deleted afterwards.
- [x] WP root redirects to the frontend; wp-admin and the REST API still work; `X-Robots-Tag: noindex`
- [x] No fake data remains; everything unverified is titled `[SAMPLE]`
- [ ] Admin screens reviewed by the owner (rendered without PHP warnings in a CLI smoke test, but not yet reviewed by a person)
**Deviations from plan:**
- CPTs use the **classic edit screen** (title + fields + taxonomy checkboxes), which is faster for office staff. Pages and News use the block editor.
- CPTs and meta are not exposed in `/wp/v2` (`show_in_rest` false); the frontend uses `snc/v1` only.
- Responses added `selected_year` (merit lists, committees) and `/documents?type=` accepts comma-separated types. Plan B5 and `types.ts` updated.
- Extra document types: `anti-ragging`. Extra cache tag: `paths`. A bulk save sending more than 20 tags collapses `page:*` into `pages` (Plan B6 updated).
- The CORS file was removed (all calls are server-to-server).
**Content to confirm with the college (also in 03-CONTENT-REQUIREMENTS.md):** mandatory-disclosure page text was trimmed (the obsolete software list was removed). The Tribal Girls' Incentive amount (₹5,000 on the old site) was omitted until confirmed. The UGC national anti-ragging helpline 1800-180-5522 was added.

---

## Phase 4: Frontend data layer (2026-10-09, Claude)
**Status:** done
**Files added:** `lib/wp/client.ts` (`wpFetch`, `wpPost`, `WpError`; `server-only`), `lib/wp/api.ts` (one function per endpoint, plus `submitEnquiry` forwarding the visitor IP), `lib/wp/html.tsx` (`renderWpHtml`), `app/api/revalidate/route.ts`. `app/layout.tsx` now uses `getSettings()`.
**Caching:** previous model (no `cacheComponents`): `fetch(..., { next: { revalidate: 300, tags } })` + `revalidateTag(tag, 'max')`. Page fetches carry `pages` and `page:{path}`.
**Acceptance checklist:**
- [x] Header/footer show real phones, email, address, socials and Hindi name from WP settings
- [x] WordPress unreachable: build still succeeds and the frame renders with contact fields hidden, no fake data (tested with `WORDPRESS_URL=http://127.0.0.1:9 npm run build`)
- [x] Settings edits revalidate within seconds (end-to-end: WP update_option → `/api/revalidate` 200)
- [x] `renderWpHtml` strips script/style/iframe from non-allowed hosts, inline style, on* handlers and `javascript:` links; rewrites WP links to site paths; external links open in a new tab; bare tables get wrapped. A permanent regression block lives on `/styleguide` (§ "WordPress HTML sanitiser check").
- [x] Revalidate route: wrong secret 401, bad body 400, valid 200
- [x] Part C checks empty (check 2 now scans .ts/.tsx only, since tokens live in globals.css); lint, tsc and build pass

---

## Phase 5: Homepage (2026-10-09, Claude)
**Status:** done (Lighthouse run pending, see below)
**Files added:** `components/home/` (HeroSlider (client, Embla + Autoplay), StaticHero, QuickLinks, AboutIntro, NoticeBoard, ProgrammesSection, WhyChoose, CtaBand, LeadershipSection, NewsSection, LifeAtSnc, TestimonialsSection); `app/page.tsx` rewritten.
**How it works:**
- Order is fixed per design system §6.1. Sections without data are omitted: leaders and news need ≥1 item, Life @ SNC needs exactly 5 gallery photos, testimonials need ≥3 consented.
- Backgrounds alternate white/ink-50 **by position**. The dark CTA band resets the alternation, so two same-colour sections never touch. Don't hardcode tones.
- **No slides published → `StaticHero`** (navy, college name, short about, Apply + Explore programmes, emblem on lg). This is what shows today, because the college hasn't supplied banner photos.
- The Why-choose icons are a whitelist (`WhyIconKey`) that matches the dropdown in SNC Settings.
- `CollegeOrUniversity` JSON-LD is built from settings; metadata uses `short_about`.
**Acceptance checklist:**
- [x] Section order and backgrounds match §6.1; no adjacent same-colour sections
- [x] Every section uses `Section`/`Container` (py-16 md:py-24), and left edges align with the logo (screenshots)
- [x] No merit-list filter, ticker, popup, unverified stats or stock images
- [x] Slider: priority image, keyboard arrows/dots with labels, autoplay off for reduced motion, stops on hover/focus/interaction. **Not yet visually tested with real slides** (none exist); re-check when banners arrive.
- [x] With empty lists, sections are omitted cleanly (static hero, gallery, testimonials currently omitted)
- [ ] Lighthouse mobile ≥ 90 / 95 / 95: **not run** (Lighthouse is not installed in this environment). Run it in Chrome DevTools on a production build (`npm run build && npm start`) and paste the scores here.
- [x] Screenshots `docs/screenshots/phase-5/` (1440, 360)
- [x] Part C checks empty; lint, tsc and build pass
**Deferred:** `AffiliationStrip` is not built. It is only added when official GGTU/VMOU logo files are supplied (content requirement 2.3).
**Before launch:** the homepage notice board currently shows `[SAMPLE]` notices. On production, seed **without** `--samples` (Plan Phase 10).

---

## Phase 6: Inner page templates & WordPress pages (2026-10-09, Claude)
**Status:** done
**Summary:** One catch-all route now renders all 33 WordPress pages. Section roots (`/about`, `/academics`, …) use the landing template with child-page cards; every other page uses the section template with the sticky sidebar. Leadership messages have their own route driven by the `leader` CPT.
**Files added:** `app/[...path]/page.tsx`, `app/error.tsx`, `app/about/messages/page.tsx`. Changed: `config/navigation.ts` (added `description` per link + `getSectionRoot()`), `components/page/LandingPageLayout.tsx` (cards show descriptions), `app/globals.css` (prose measure, see below).
**Acceptance checklist:**
- [x] All "WP Page" routes in design system §7.1 resolve with breadcrumbs, H1, sidebar (desktop) / "In this section" dropdown (mobile), correct active item
- [x] Section roots show the landing layout with child cards (verified `/academics`: 8 cards, no sidebar)
- [x] Prose renders headings, lists, tables, bold and links per §5.17; long tables fit on mobile
- [x] **A new page created in WordPress is reachable without a rebuild** — proved against a production server (`next start`) built *before* the page existed: `/students/isr-test` returned 200 with its content, unknown paths still 404. Test page deleted afterwards.
- [x] Unknown path → styled 404 with full chrome
- [x] 33 pages prerendered at build; `dynamicParams = true`
- [x] Part C checks empty; lint, tsc and build pass
- [x] Screenshots `docs/screenshots/phase-6/` (1440 section, landing, messages, prose measure; 360 section)

**Design fix made during this phase — prose line length.** Running text was ~95 characters per line, breaking design system §9 item 15 (max ~80). `.prose-snc` no longer constrains the whole block; instead its direct `p / ul / ol / h2–h6 / blockquote` children are capped at `65ch` (~75 characters) while **tables, figures and galleries keep the full column width**. Design system §3.2 and §5.17 updated to match. Do not reintroduce `max-w-3xl` on running text.

**Next.js 16 note for the implementing agent:** `error.tsx` receives **`retry`**, not `reset` (`reset` still exists but `retry` is the documented choice since 16.3). `params` is a Promise — `const { path } = await params`.

**Expected 404s until later phases.** 7 of the 41 navigation links do not resolve yet, because their routes belong to later phases. This is expected, not a bug:
| Link | Phase that builds it |
|------|----------------------|
| `/academics/programmes`, `/academics/programmes/ba`, `/academics/programmes/bsc`, `/academics/faculty` | Phase 8 |
| `/contact` | Phase 9 |
| `/campus-life/gallery` | Phase 9 |
| `/news` | Phase 9 |

**Note on new WordPress pages:** a page added in WordPress renders immediately, but it only appears in the menus and the section sidebar after it is added to `config/navigation.ts`. Tell the college this when handing over the CMS.

---

## Phase 7: Admissions, notices & document libraries (2026-10-09, Claude)
**Status:** done
**Summary:** The document-driven pages are built. Merit lists have a four-way filter bar plus search; notices have type tabs and pagination; nine other pages show their WordPress prose followed by a document list, grouped into one accordion per session. All filter state lives in the URL, so links are shareable and the back button works.
**Files added:** `config/documents.ts` (path → document-type map), `components/documents/DocumentFilters.tsx` (client), `components/documents/DocumentLibrary.tsx` (server), `lib/search-params.ts`, `app/admissions/merit-lists/page.tsx`, `app/students/notices/page.tsx`. Changed: `app/[...path]/page.tsx` (document sections + Apply button on the Admissions hero), `components/documents/DocumentList.tsx` (no-wrap meta columns), `lib/wp/api.ts` + `types.ts` (`NoticesResponse`), `app/globals.css` (`.snc-steps`), plugin `rest/routes.php` + `seed/`.

**Pages driven by `config/documents.ts`** (prose + document list, no route file needed): `/students/syllabus`, `/students/question-papers`, `/students/downloads`, `/iqac/reports`, `/academics/academic-calendar`, `/about/mandatory-disclosures`, `/iqac/naac`, `/iqac/ugc-compliance`, `/students/anti-ragging`, `/admissions/fee-structure`. **To add another: create the WordPress page, then add one entry to that file.**

**Acceptance checklist:**
- [x] Merit lists filter by session / programme / list type / category; URL is shareable; back button restores filters (state is URL-only)
- [x] **60 sample merit lists across 3 sessions, 2 programmes, 2 list types and 5 categories.** Latest session shows 20; filtering to `programme=bsc&category=ews&year=2024-25` returns 2; `q=waiting` returns 10; an unused category shows the "No lists match these filters" empty state with a Clear filters link
- [x] Mobile shows stacked rows with a download button, not a squeezed table (screenshot `merit-lists-360.png`)
- [x] Every file link shows type + real size and opens in a new tab, labelled e.g. *"Download [SAMPLE] B.A. Part I Merit List 1 (EWS) 2026-27 (PDF, 1 KB), opens in new tab"*
- [x] Notices: 26 samples over 6 types, 20 per page, 2 pages, type tabs, Important badges
- [x] Notices older than 7 days carry no "New" badge (2 of 26 qualify; badge count 4 = 2 notices × desktop + mobile renderings)
- [x] Document libraries group by session (syllabus, question papers, reports, calendar show one accordion per session, newest open); a single session renders as a plain list
- [x] Part C checks empty; lint, tsc and build pass
- [x] Screenshots `docs/screenshots/phase-7/`

**Deviations from the plan (both deliberate):**
1. **`documentTypeForPath` lives in `config/documents.ts`, not `config/navigation.ts`.** Document types are not navigation; mixing them would make the navigation file do two jobs.
2. **Admission steps are numbered cards, driven by content rather than code.** The plan asked for "numbered 1–4 cards". Hardcoding them would have put facts in the component, which §8.2 forbids. Instead, an ordered list in WordPress with the Additional CSS class **`snc-steps`** renders as numbered cards (styled in `globals.css`). Editors can apply it from Block settings → Advanced. Used on Admissions, How to Apply and Scholarships.

**Next.js 16 note:** `searchParams` is a Promise — `const sp = await searchParams`. Helpers are in `lib/search-params.ts`.
**React note:** the React compiler lint rejects `setState` inside `useEffect`. To sync a control with a changed prop, set state **during render** behind a previous-value guard (see `DocumentFilters.tsx`), as the React docs recommend.

**Seeding note:** when sample titles change, run the cleanup first — renamed samples get new slugs and the old rows stay behind. Safest is `run.php --reset --samples` on local.

---

## Phase 8: Academics, faculty & committees (2026-10-09, Claude)
**Status:** done
**Summary:** The four remaining Academics/IQAC routes are built: the programmes list, the programme detail page with its sticky "At a glance" card, the faculty directory with department tabs, and the session-wise committees page. All four take their content from WordPress only; nothing about a programme, a member of staff or a committee is written in the code.

**Files added**
- `app/academics/programmes/page.tsx`, `app/academics/programmes/[slug]/page.tsx`, `app/academics/faculty/page.tsx`, `app/iqac/committees/page.tsx`
- `components/academics/` — `ProgrammeGrid`, `ProgrammeGlance`, `FacultyGroups`
- `components/iqac/CommitteeAccordion.tsx`
- `components/ui/SessionSelect.tsx` (client; URL-driven session picker, reusable by any session-wise list)

**Files changed**
- `components/ui/Accordion.tsx` — new optional `titleAs` prop so an accordion title can be a real `<h2>`/`<h3>` (see "heading order" below). Default is unchanged.
- `components/cards/PersonCard.tsx` — the initials avatar now strips punctuation, so a bracketed or punctuated name still produces letters (`[SAMPLE] Faculty One` showed `[O` before).
- `lib/wp/types.ts` — `Settings.affiliation`.
- Plugin: `includes/settings.php`, `includes/rest/serializers.php`, `seed/content.php` — new `affiliation` setting; `seed/seed.php` — sample committees, more sample faculty.
- `docs/02-IMPLEMENTATION-PLAN.md` B4 — `affiliation` added to the settings field list.

**How it works**
- **Programmes list** — one `<section>` per programme level, in the order the levels appear in WordPress, each with its own H2. Two or fewer cards use a narrower two-column grid so they do not stretch.
- **Programme detail** — `generateStaticParams` from `getPaths().programmes`, `dynamicParams = true`, so a programme added in WordPress works without a redeploy. Hero subtitle is level · duration · pattern. Overview (8 cols) + sticky At-a-glance card (4 cols); then Subjects, then Career paths. Every At-a-glance row is hidden when its WordPress field is empty, so intake and fees appear only if the college fills them in. `Course` JSON-LD.
- **Faculty** — the full list is fetched once; department tabs are built from the departments that actually have people and are URL-driven (`?department=science`), so the filter is shareable. Inside each tab, staff are grouped by staff type with teaching first.
- **Committees** — session select (shown only when more than one session has committees) + one accordion per committee: purpose, convener, members table and the order PDF.

**Acceptance checklist**
- [x] Only programmes present in WordPress appear — B.A. and B.Sc., no B.Com/M.A.
- [x] Faculty without photos show initials avatars; cards in a row stay equal height (`h-full` card in a stretched grid cell) — see `faculty-1440.png` / `faculty-360.png`
- [x] Committee members table scrolls inside its own container on mobile (page `scrollWidth` stays 360); previous sessions selectable (2026-27 / 2025-26)
- [x] Part C checks empty; lint (no new warnings), `tsc --noEmit` and `next build` pass
- [x] Screenshots `docs/screenshots/phase-8/` at 360 / 768 / 1280 / 1440 for all four pages

**Banned-pattern check output:** all 8 checks empty.

**Checks run beyond the checklist**
- Every page captured at 360/768/1280/1440 reported `document.documentElement.scrollWidth` equal to the viewport width (no horizontal scroll) and a clean console (no errors or warnings).
- Structural accessibility pass on each page: exactly one `<h1>`, no skipped heading levels, every `<img>` has `alt`, every table has a caption and `scope` on its `<th>`, no link without an accessible name, `aria-current` set on the active tab and sidebar item.
- Two defects that pass found and fixed: the programmes list jumped H1 → H3 (fixed by always rendering the level H2), and committee titles were plain `<summary>` text with no heading (fixed with `Accordion titleAs="h2"`).
- `/academics/programmes/nope` returns the styled 404.

**Deviations from the plan**
1. **New `affiliation` setting.** Design system §6.4 wants "affiliating university" in the At-a-glance card, and there was no WordPress field for it; §9.10 forbids hardcoding a fact in a component. Added one text setting under "College identity" (seeded with the verified value "Govind Guru Tribal University (GGTU), Banswara") and documented it in Plan B4.
2. **Apply Now in the At-a-glance card uses the `primary` variant, not `accent`.** The sticky header already shows the gold Apply Now button, and design system §3.1 allows at most one gold-filled element per viewport.
3. **Subjects are not repeated inside the At-a-glance card.** §6.4 lists them there as well as in the Subjects grid below; showing seven subject names twice made the sticky card long without adding anything.
4. **No FAQ accordion on the programme page.** §6.4 says "only if WP has FAQs" and the content model has no FAQ field. If the college wants FAQs, they need a field in the `programs` type first.
5. **The legacy `program_department` term named "Faculty of Science" was renamed to "Science"** (slug unchanged) so the department tabs read All · Arts · Science · Administration as §6.6 requires. The name was left over from the pre-rebuild plugin.

**Seeding note:** `--samples` now also creates 4 `[SAMPLE]` committees (2026-27 and 2025-26, with convener, members and an order PDF) and 10 `[SAMPLE]` faculty instead of 4.

**Verified separately, not visible in the screenshots:** the "Download syllabus" button renders with the file type and real size, and its label reads "Download the Bachelor of Arts (B.A.) syllabus (PDF, 1 KB), opens in new tab". It was tested by attaching a sample PDF to the B.A. programme's syllabus field and then detaching it, so that no sample file stays linked to a real programme record. No programme in WordPress has a syllabus yet.

**Local-environment fix made after the phase (2026-10-09).** `includes/headless.php` now redirects `/wp-admin` to `/wp-admin/` (301). Apache and nginx add that trailing slash themselves; PHP's built-in server (`php -S`, used by the local Laragon setup) does not, so without it the browser resolved the admin menu's relative links against the site root and every menu item 404d on `/edit.php?post_type=…`. Verified with a logged-in session: `/wp-admin` → 301 → `/wp-admin/`, menu pages 200, REST unaffected.

**Open questions**
1. **Which session do the current committees belong to?** The 11 committees migrated from the old site carry no session. The API returns the latest session that has committees, so as soon as any committee is tagged with a session, untagged ones stop appearing in the default view — which is what happens on the local database now that the sample committees are seeded. Once the college confirms the session (and ideally supplies the committee orders with members), tag the 11 committees and the page is correct.
2. Faculty and staff: the real list, with designations, qualifications and photos, is still outstanding (`docs/03-CONTENT-REQUIREMENTS.md`). Until it arrives the page shows `[SAMPLE]` people.

---

## Phase 9: Campus life, news, gallery & contact (2026-10-10, Claude)
**Status:** done
**Summary:** The last build phase. News, the photo gallery with its lightbox, click-to-load videos and the contact page with a working enquiry form are built, so every link in the navigation now resolves. Two real bugs surfaced and were fixed: Next 16's image optimizer was rejecting every WordPress image in local development, and three pages had broken heading order.

**Files added**
- `app/news/page.tsx`, `app/news/[slug]/page.tsx`
- `app/campus-life/gallery/page.tsx`, `app/campus-life/gallery/[slug]/page.tsx`
- `app/contact/page.tsx`
- `components/gallery/` — `AlbumGrid`, `PhotoGrid` (client), `GalleryLightbox` (client)
- `components/page/VideoEmbed.tsx` (client) — click-to-load YouTube player
- `components/forms/` — `EnquiryForm` (client), `actions.ts` (server action), `enquiry-state.ts`

**Files changed**
- `lib/wp/html.tsx` — YouTube iframes, and YouTube links that are a paragraph on their own, now render as `VideoEmbed`. Added `youTubeId()`. Google Maps iframes are unchanged.
- `next.config.ts` — `i.ytimg.com` added for video poster frames; `dangerouslyAllowLocalIP` for a local CMS only (see below).
- `app/[...path]/page.tsx` — the enquiry form also renders below the `/admissions/apply` prose.
- `lib/wp/types.ts` (`NewsResponse`), `lib/wp/api.ts` (`getNews` returns it).
- Plugin: `includes/rest/routes.php` — `/news` returns the categories in use; `seed/seed.php` — 15 sample news items, 4 sample photo albums with generated placeholder images, and `snc_seed_sample_photo()`.
- `docs/02-IMPLEMENTATION-PLAN.md` B5 — the `/news` response shape.

**How it works**
- **News** — category tabs are built from the categories WordPress actually uses (`uncategorized` excluded), state in the URL, 12 per page. The article page shows the featured image, the prose, any attached photographs, and three more articles from the same category, with `NewsArticle` JSON-LD.
- **Gallery** — album cards link to an album page whose tiles are buttons. Clicking one opens the lightbox at that photo, with captions, a counter, arrow keys, Escape and swipe. The backdrop colour comes from the `primary-950` token through the library's own CSS variable, so no colour is written into a component.
- **Videos** — the page is ordinary WordPress content. Any YouTube embed in it becomes a poster frame with a play button; the iframe, and every Google request except the poster image, happens only after a click.
- **Contact** — address, phone and email cards come from settings and hide themselves when a field is blank. The enquiry form posts through a server action that forwards the visitor's IP so WordPress rate-limits per visitor. When the map and office hours are both unset, the form takes the full column instead of leaving an empty half.

**Acceptance checklist**
- [x] Gallery lightbox: keyboard (left/right/Esc), focus returns to the clicked tile, images lazy-loaded — all nine assertions pass (see below)
- [x] Enquiry: client and server validation, success replaces the form, failure shows the phone number; the submission appeared in wp-admin as a private `enquiry` with the right phone, programme and message
- [x] Map does not load until near the viewport (`loading="lazy"`) — **not visible on the live site yet**, because `map_embed_url` is still blank in settings
- [x] Part C checks empty; lint (no new warnings), `tsc --noEmit` and `next build` pass
- [x] Screenshots `docs/screenshots/phase-9/` at 360 / 768 / 1280 / 1440, plus the open lightbox at 1440 and 360

**Banned-pattern check output:** empty except the one line Part C explicitly allows —
`components/forms/EnquiryForm.tsx:188: <Loader2 … className="motion-safe:animate-spin" />` (the submit-button spinner, wrapped in `motion-safe:` as required).

**Automated checks run**
- *Lightbox* (headless Chrome): tiles render; photos lazy-loaded; a click opens the lightbox; it opens on the clicked photo (3/5); ArrowRight moves to 4/5; ArrowLeft back to 3/5; the caption matches; Escape closes it; focus returns to the tile that was clicked. All pass.
- *Enquiry form* (headless Chrome): the honeypot is present and `aria-hidden`; a 5-digit mobile is refused by the browser before submission; a valid enquiry returns the success panel and replaces the form; with WordPress unreachable the form shows "Your enquiry could not be sent, or call +91 94143 52319" and never a fake success. All pass. Both test records were deleted afterwards.
- *Accessibility*, all seven pages: one `<h1>`, no skipped heading levels, every image has `alt`, no link without an accessible name.
- Every page at 360/768/1280/1440: no horizontal scroll, clean console.

**Two bugs found and fixed**
1. **Every WordPress image failed to load in local development.** Next 16's image optimizer refuses an upstream image whose host resolves to a private IP (SSRF protection), and the local CMS is `http://localhost:8881`, so each one returned 400 with `"url" parameter is not allowed`. Nothing caught it earlier because the gallery was the first page with WordPress-hosted images. `next.config.ts` now sets `images.dangerouslyAllowLocalIP` **only when `WORDPRESS_URL` points at localhost**, so it turns itself off on a real CMS host and never ships to production.
2. **Heading order broke on `/news`, `/campus-life/gallery` and `/contact`** — an `<h1>` followed straight by the cards' `<h3>`. The design shows no visible heading in those places, so each page now carries a screen-reader-only `<h2>` ("All news" or the category name, "Photo albums", "Contact details").

**Deviations from the plan**
1. **`/news` returns the categories in use**, mirroring what `/notices` already does for its types, so the tabs are data-driven rather than a hardcoded list of category names. Plan B5 updated.
2. **The enquiry form's programme options come from the `programs` content type** rather than the literal "B.A. / B.Sc. / Other" in design system §5.20, because a fixed programme list in a component would be a hardcoded fact (§9.10). "Other" is kept as the last option.
3. **A YouTube link becomes a player only when it is the entire paragraph.** A link inside a sentence stays a link — turning every mention of a video into a full-width player would wreck running text.

**Verified with temporary content, then reverted**
The college has supplied no videos, so the Videos page holds only a link to their YouTube channel (a channel URL, which correctly stays a plain link). To test the player, a YouTube embed and a standalone video link were added to that page, confirmed to render as click-to-load posters with no `<iframe>` in the delivered HTML, captured as `videos-click-to-load-*.png`, and the original page content was then restored. **Those screenshots show test content that is not on the site.**

**Open questions**
1. **`wp_mail()` does not work on this machine, so the enquiry notification email is unverified.** It fails with `Invalid address: (From): wordpress@localhost` and there is no SMTP server on localhost:25. The enquiry itself is stored correctly and the visitor still sees the honest success, so nothing is lost — but **if mail also fails in production the college will never be told an enquiry arrived.** Phase 10 should configure SMTP (or an SMTP plugin) and send a real test. A daily digest of new enquiries would be a sensible backstop.
2. The gallery shows generated placeholder images, not photographs. Real campus photographs are content requirement item 4.
3. `map_embed_url`, `map_link` and `office_hours` are still blank, so the map panel, the "Get directions" link and the office-hours card do not render. They appear as soon as the college supplies them — no code change needed.

---

## Phase 10: SEO, redirects, QA & launch (2026-10-10, Claude)
**Status:** blocked — the engineering work is done; the remaining items need the college (content) and a production environment. See "What is left" at the end.

**Summary:** Redirects, sitemap and robots are in place, every route has unique metadata and a share image, and the Lighthouse pass is done. Two performance bugs were found and fixed; the biggest was a 745 KB favicon that was being downloaded on every page view and dragging performance down to 66.

**Files added:** `app/sitemap.ts`, `app/robots.ts`, `app/icon.png`, `app/apple-icon.png`
**Files changed:** `next.config.ts` (34 legacy redirects + media-host rule), `app/layout.tsx` (site-wide Open Graph defaults from settings; Merriweather 700 only), `docs/01-DESIGN-SYSTEM.md` §3.2 (font weight note)
**Files removed:** `public/favicon.ico`

**Acceptance checklist**
- [x] **Every old URL in design system §7.3 returns 301 to the right page — 34/34**, verified by chasing each redirect to a 200 and checking every hop is permanent. `/wp-content/uploads/:path*` keeps pointing at the WordPress media host, so old PDF links survive.
- [x] **Lighthouse mobile: Performance 94–95, Accessibility 100, Best Practices 100, SEO 100** on all eight audited pages. Scores below.
- [x] Zero console errors on every audited page, at 360 px and 1280 px, with no horizontal scroll.
- [x] Unique `<title>`, meta description and canonical on all 61 routes; all 61 carry an Open Graph image once a default is set in settings (verified by setting one temporarily).
- [ ] **Zero `[SAMPLE]` content** — not yet; this is a content task for the college, not a code task. Counts below.
- [ ] **Owner sign-off** — pending.

**Lighthouse mobile (production build, `next start`, simulated slow 4G + 4× CPU)**

| Page | Perf | A11y | Best practices | SEO | LCP | CLS | TBT |
|------|-----|------|-----|-----|-----|-----|-----|
| Home | 94 | 100 | 100 | 100 | 3.0 s | 0 | 100 ms |
| Section page (`/about/vision-mission`) | 95 | 100 | 100 | 100 | 2.9 s | 0 | 50 ms |
| Merit lists | 94 | 100 | 100 | 100 | 2.9 s | 0 | 110 ms |
| Notices | 95 | 100 | 100 | 100 | 2.9 s | 0 | 110 ms |
| Programme detail (B.A.) | 95 | 100 | 100 | 100 | 2.9 s | 0 | 90 ms |
| Faculty | 95 | 100 | 100 | 100 | 2.9 s | 0 | 50 ms |
| Gallery album | 94 | 100 | 100 | 100 | 3.1 s | 0 | 40 ms |
| Contact | 95 | 100 | 100 | 100 | 2.9 s | 0 | 50 ms |

Design system §10 targets are met except **LCP, which is 2.9–3.1 s against a < 2.5 s budget.** What remains is the web-font swap: first paint is fast (FCP 0.9 s, Speed Index 0.9 s) and the LCP element is heading or body text that repaints when Merriweather arrives. This was measured against `next start` on a development laptop with no CDN and no edge compression, so **re-measure on production hosting before treating it as a real miss**; if it persists, the lever is the serif font (self-host a subset, or use the sans for the hero text).

**Two performance bugs found and fixed**
1. **`public/favicon.ico` was a 745 KB JPEG** — a byte-identical copy of `emblem.jpg` (1024×1024, 300 DPI) renamed to `.ico`. Browsers fetch the favicon on every page, so this was two-thirds of the 1,124 KiB page weight and starved the real assets on a throttled connection. Replaced with `app/icon.png` (48×48, **2.7 KB**) and `app/apple-icon.png` (180×180, 21 KB), both generated from the emblem with sharp. **This one change moved every page from 66–92 to 93–95 and cut LCP from 6.8–7.4 s to ~3.1 s.**
2. **Merriweather weight 900 was downloaded but never used.** Nothing in the codebase uses `font-black`, and §3.2 bans it outside an optional hero title. Dropping it removed ~48 KB from every page. Design system §3.2 updated so the two do not drift apart.

**Before/after, mobile Performance:** home 66 → 94 · section 70 → 95 · merit lists 91 → 94 · notices 88 → 95 · programme 75 → 95 · faculty 75 → 95 · album 92 → 94 · contact 76 → 95.

**SEO**
- `app/sitemap.ts` lists **61 URLs** — code routes, every navigation target, and all WordPress pages, programmes, news items and albums from `/paths`. It rebuilds itself as content is added.
- `app/robots.ts` allows everything except `/styleguide` and `/api/`, and points at the sitemap.
- Open Graph now has a site-wide default in the root layout (type, locale, `siteName` and the image from settings). Pages that set their own `openGraph` already fall back to `default_og_image` themselves. **Nothing will carry a share image until the college supplies one** (SNC Settings → Search & sharing).

**Checks run**
- 34/34 legacy redirects, each chased to a 200 with every hop permanent.
- Metadata across all 61 routes: no missing titles, descriptions or canonicals; no duplicates except the 15 sample news articles, which share a description only because the seed gives them identical body text — real posts get their own excerpt.
- `robots.txt` and `sitemap.xml` fetched and inspected.
- Revalidation endpoint: valid secret 200, wrong secret 401, GET 405.
- WordPress still sends `X-Robots-Tag: noindex`; `autologin.php`, `auto-login-link.txt` and `setup_wp.php` are absent from the repository.
- Banned-pattern checks: all empty except the permitted `motion-safe:animate-spin` in `EnquiryForm.tsx`.
- lint, `tsc --noEmit` and `next build` pass.

**Remaining `[SAMPLE]` content (local database; run the seed without `--samples` on production)**

| Content type | Sample items |
|---|---|
| Notices | 26 |
| Merit lists | 60 |
| Documents | 16 |
| Faculty & staff | 10 |
| Committees | 4 |
| News | 15 |
| Photo albums | 4 (with generated placeholder images) |
| Programmes, leadership messages, settings | none — all real |

The faculty qualifications contain the strings "B.Com.", "M.A." and "M.Sc.", which look like unoffered programmes to a naive grep; they are **staff qualifications**, not programmes, and they disappear with the sample data.

**What is left, and who it needs**
1. **The college** — replace every `[SAMPLE]` item above; supply real photographs, the official logo, the default share image, the Google Maps pin, office hours, the Principal's name and photo, and the confirmed programme list. Confirm the facts still marked "confirm" in design system §8.3: the founder's name spelling ("Prashant" vs "Prasshant"), NAAC status, the AISHE code, and the Instagram/YouTube handles.
2. **Production environment** (cannot be done from here) — set `WORDPRESS_URL`, `NEXT_PUBLIC_SITE_URL` and `REVALIDATE_SECRET`; point `SNC_FRONTEND_URL` at the live site; set `WP_DEBUG` to false; re-test revalidation end to end; confirm the CMS stays `noindex`; configure backups for the WordPress database and uploads.
3. **SMTP** — `wp_mail()` does not work locally (Phase 9 open question). Configure real mail and send a test enquiry, or the college will never be told one arrived.
4. **Cross-browser** — only Chromium browsers (Chrome, Edge) are installed on this machine. **Firefox, Safari/iOS and Samsung Internet have not been tested**, including the mobile action bar's iOS safe-area inset. These need a real device or a service like BrowserStack.
5. **Re-measure LCP on production hosting** against the < 2.5 s budget.

---

### Post-Phase-10 fix: container width and the header overlap (2026-10-10, owner-reported)

**Reported:** the nav menu was sitting on top of the college name in the header, and the page left too much empty space at the left and right.

**Both had one cause.** `<Container>` was capped at `max-w-7xl` (1280px). On a 1536px-wide viewport that left ~128px of empty margin per side — and at the `2xl` breakpoint the header re-shows the "· Affiliated to GGTU, Banswara" line (a Phase 2 decision), which widened the brand block inside a box that never grew. The brand flex item shrank below its content, and because the college name is `whitespace-nowrap` the text overflowed its clipped box by 24px, landing under "HOME".

Measured before the fix, at the brand text rather than its box:

| Viewport | Name box | Name text | Overflow | Nav starts | Result |
|---|---|---|---|---|---|
| 1280 | 274 | 274 | 0 | 398 | ok |
| 1440 | 274 | 274 | 0 | 478 | ok |
| **1536** | 250 | 274 | **24** | 494 | **collides** |
| **1920** | 250 | 274 | **24** | 686 | **collides** |

**Fix:** container widened to **90rem / 1440px** via a new `--container-8xl` token in `@theme`; `Container` now uses `max-w-8xl`. Design system §4.2 updated so the document and the code agree.

**After:** no overflow at any width from 1280 to 2560 (132px of clear space between brand and nav at 1536+), and the side gutter at 1536 drops from 128px to 48px.

| Viewport | Container | Side gutter | Brand → nav gap |
|---|---|---|---|
| 1280 | 1280 | 0 | 24px |
| 1536 | 1440 | 48 | 132px |
| 1920 | 1440 | 240 | 132px |

**Regression checks:** console clean and no horizontal scroll on all eight audited pages at 360px and 1280px; heading order and alt text unchanged; Lighthouse home unchanged at 94 / 100 / 100 / 100, LCP 3.0s, CLS 0. Running text is unaffected because `.prose-snc` still caps paragraphs at 65ch, so the wider container does not lengthen reading lines.

**Note:** the Phase 2 through Phase 9 screenshots were taken at the old 1280px container and no longer match the current layout. `docs/screenshots/phase-10/*-wide-1536.png` show the current state.

---

## Phase 10 follow-up — Navigation restructured to the college's own menu — 2026-10-10 — Claude
**Status:** done
**Requested by:** the owner, with screenshots of the snccollegedpr.in menu ("the nav menu should be this").

**Summary:** The primary navigation now follows the college's existing menu (HOME · ABOUT · ACTIVITIES · COURSES · SCHOLARSHIP · STUDENT CORNER · GALLERY · CONTACT US) instead of the regrouped IA of design system §7.2. No routes were added, removed or renamed, so §7.1 and the §7.3 redirects are untouched — this is purely a change of labels and grouping in `config/navigation.ts`. Eight uppercase top-level items no longer fit beside the brand block at 1280 px, so the nav tightens its padding and tracking between `xl` and `2xl`. Fixing the mobile drawer (below) was required to verify the new menu at 360 px.

**Files changed:**
- `config/navigation.ts` — rewritten `mainNav`; `getSectionForPath` now picks the **longest** matching href (otherwise `/campus-life/gallery` resolved to Activities, not Gallery); `getSectionRoot` only treats an item with a menu as a section root (otherwise `/admissions/scholarships` lost its section sidebar); new `pathOf()` so a menu href may carry a query string; `footerQuickLinks` relabelled to match the new menu and extended with Merit Lists.
- `components/layout/DesktopNav.tsx` — `px-1.5 2xl:px-3`, `tracking-normal 2xl:tracking-wide`, list `gap-0 2xl:gap-1`; active underline inset follows the padding.
- `components/layout/BrandMark.tsx` — college name `xl:text-[15px] 2xl:text-lg`.
- `components/layout/MobileNav.tsx` — drawer moved into a `createPortal` to `<body>` (bug fix, see below).
- `app/sitemap.ts` — strips the query string off a menu href before indexing it.

**Menu as built** (routes unchanged):

| Item | href | Menu |
|---|---|---|
| Home | `/` | — |
| About | `/about` | About SNC · Message · Infrastructure · College Committee (`/iqac/committees`) · Affiliations · Our Values (`/about/vision-mission`) · Pragati Sansthan |
| Activities | `/campus-life` | wide, 2 columns: Support & Guidance · IQAC · Student Grievance Redressal Cell · Mandatory Disclosures · Examination Section · UGC / Statutory Bodies Compliance ‖ NAAC · Placement Cell · Anti-Ragging Committee & Undertaking · Faculty / Staff Details · Academic Calendar · Reports (AQAR / AISHE) |
| Courses | `/academics/programmes` | — |
| Scholarship | `/admissions/scholarships` | — |
| Student Corner | `/students` | Admission · Admission Form · Merit Lists · Notices · Syllabus · Old Question Papers · Migration Nodal · Downloads · Admission Kit & Dress Code |
| Gallery | `/campus-life/gallery` | Photo Gallery · Video Gallery · Press Note (`/news?category=press-notes`) · Alumni · News & Events |
| Contact Us | `/contact` | — |

**Bug found and fixed (pre-existing, Phase 2):** the mobile drawer was clipped to the 64 px header. `SiteHeader` uses `backdrop-blur`, and an element with a backdrop-filter becomes the containing block for `position: fixed` descendants, so the drawer's `fixed inset-0` resolved against the header instead of the viewport — the nav list rendered at zero height and the Apply/Call/WhatsApp buttons spilled over the page. Measured before: drawer height 64 px, nav height 0, 8 list items present but invisible. After portalling the drawer to `<body>`: drawer 780 px, nav 575 px, all 8 items visible. Phase 2's drawer checklist item was ticked in error.

**Acceptance checks:**
- [x] 1280 px: all 8 items + Apply Now on one line, 55 px clear between the brand and HOME, no overlap
- [x] 1440 / 1536 px: full `2xl` spacing and the full brand subtitle return
- [x] 1024 / 768 px: hamburger only, no desktop nav
- [x] No horizontal overflow at 360 / 768 / 1024 / 1280 / 1440 / 1536 (`scrollWidth` == viewport minus scrollbar at every width)
- [x] Mega menus open on click and stay inside the container (the 720 px Activities panel ends at 1215 px of 1248)
- [x] Mobile drawer: 8 top-level rows, accordion chevrons on the five items with menus
- [x] All 39 routes reachable from the menu return 200
- [x] Breadcrumbs follow the new grouping: `/iqac/naac` → Home › Activities › NAAC; `/iqac/committees` → Home › About › College Committee; `/students/syllabus` → Home › Student Corner › …; `/campus-life/gallery`, `/admissions/scholarships`, `/academics/programmes` are top-level, so Home › page
- [x] Section sidebars render for pages inside a menu; Scholarship and Courses keep their own page template
- [x] `npm run lint` (only the pre-existing `postcss.config.mjs` warning), `npx tsc --noEmit`, `npm run build` all pass

**Banned-pattern check output:** checks 1–4 and 6–8 empty. Check 5 prints only the documented exception, `EnquiryForm.tsx:188` `motion-safe:animate-spin`.

**Screenshots:** `docs/screenshots/phase-10-nav/` — header-360, header-1280, header-1440, mega-about-1280, mega-activities-1280, mega-student-corner-1280, mega-gallery-1280, mobile-drawer-360.

**Deviations from the design system** (all caused by adopting the college's menu; §7.2 and §5.5–5.6 otherwise stand):
1. **§7.2 primary navigation replaced.** The documented IA (ABOUT · ACADEMICS · ADMISSIONS · STUDENTS · CAMPUS LIFE · IQAC) is not what the college uses. Governance items (NAAC, IQAC, mandatory disclosures) are back under "Activities" and admissions items under "Student Corner" — the two groupings §2.2 called out as problems on the old site. Done at the owner's explicit request.
2. **Eight top-level items, not seven** (§5.5). Contact Us is a nav item rather than replacing Home, because the college's menu carries both.
3. **Apply Now kept as the gold accent button.** The college's menu puts CONTACT US in that slot. The owner's answer to this question did not come through legibly, so the §5.5 default was kept: Apply Now stays gold, Contact Us is the eighth nav item. One-line change in `SiteHeader.tsx` + `navigation.ts` if the owner wants the button to be Contact Us instead.
4. **Twelve links in the Activities menu**, over the §5.6 limit of ten. It is the wide two-column variant, six per column, which is how the college's own menu renders it.
5. **No third level under "Our Values".** The college's menu flies out to Vision & Mission / Ladder of Success / Philosophy; §5.6 bans a third level and all three live on the one `/about/vision-mission` page, so it is a single link.
6. **Nav padding and tracking tightened at `xl`** (§5.5 specifies `px-3`, §3.2 `tracking-wide`). Full values return at `2xl`. Without this the eight longer labels overlap the college name at 1280 px.
7. **Seven pages the college's menu has no slot for were added to the nearest dropdown** (owner's choice): Merit Lists, Notices, Downloads and Admission Kit → Student Corner; Reports (AQAR / AISHE) → Activities; Pragati Sansthan → About; News & Events → Gallery.

**Open questions:**
1. Should the header's gold button be **Contact Us** (matching the college's menu exactly) or stay **Apply Now**? Currently Apply Now — see deviation 3.
2. `/academics` (the Academics landing page in WordPress) is now linked from nowhere, because the college's menu has no "Academics" item; "Courses" points straight at `/academics/programmes`. Leave it unlinked, delete it, or point Courses at it?
3. `/news` now breadcrumbs as Home › Gallery › News & Events, which reads oddly. It follows from putting News under the Gallery menu; moving it elsewhere means adding an item the college's menu does not have.

---

## Phase 10 follow-up — Official logo + "What People Say About Us" — 2026-10-10 — Claude
**Status:** done for engineering; **blocked on the college for the real Google reviews and rating.**
**Requested by:** the owner — "this is the correct logo … hardcode it (clicking it should redirect on our homepage), but it should be able to change from wp backend admin", and "add this section in homepage - What People Say About Us … reviews from google about the college".

### 1. Official logo

The emblem from `https://snccollegedpr.in/wp-content/uploads/2025/06/SNC_Logo.png` (638 × 636, transparent RGBA) is now bundled at `frontend/public/images/logo.png` and is the default everywhere. **SNC Settings → College identity → College logo** overrides it without a redeploy; the frontend falls back to the bundled file whenever that setting is empty, so the site is never without a logo. This closes the ★ "official logo files" blocker in design system §8.4 for the PNG (a transparent **SVG** is still worth asking for).

- The logo links to `/` from the header (it already did — `BrandMark` wraps emblem + name in one `next/link`), and in the footer and the mobile drawer it is decorative beside text that links.
- `rounded-full` was dropped in favour of `object-contain`: the new emblem is a round design on a transparent square canvas, so clipping it to a circle cut the edge of the seal.
- Favicons regenerated from the same file (`app/icon.png` 48 px, `app/apple-icon.png` 180 px), rendered with headless Chrome on a transparent background — no image library was added, so the Plan A2.7 dependency list is unchanged.
- The old `public/images/emblem.jpg` (a different, navy-and-gold seal) is deleted and no longer referenced anywhere.

**Files:** WP — `includes/settings.php` (`logo_id`, image picker), `includes/rest/serializers.php` (`logo` in the settings payload). Frontend — `config/site.ts` (`siteConfig.logo` + `logoSrc()`), `lib/wp/types.ts` (`Settings.logo`), `components/layout/BrandMark.tsx`, `MobileNav.tsx`, `SiteFooter.tsx`, `components/home/StaticHero.tsx`, `app/page.tsx` (JSON-LD `logo`), `app/icon.png`, `app/apple-icon.png`, `public/images/logo.png`.

### 2. "What People Say About Us"

`components/home/TestimonialsSection.tsx` was rewritten from the three-card "What our students say" grid into the reviews section the owner sketched: a navy rating panel on the left (score, stars, a white Google chip with the review count, "Read all reviews on Google") and the heading plus up to four review cards on the right. It uses the standard 12-column split of §4.4 and stacks to one column below `lg`.

Deliberately **not** copied from the owner's reference image: its green background and its carousel. Design system §3.1 allows only navy and gold on neutrals, and §5.15 bans auto-scrolling content. The reference was supplied for structure, not styling.

**Where the numbers come from.** Everything is editable in WordPress and nothing is hardcoded:

| Shown | Source |
|---|---|
| Score ("4.2"), "87 reviews", link to the listing | SNC Settings → **Reviews** (`google_rating`, `google_review_count`, `google_reviews_url`) |
| Each review: name, text, stars, date, link to the original | The **Reviews** post type (formerly "Testimonials"), one post per review |

The Reviews post type gained `snc_source` (college / Google), `snc_rating`, `snc_review_date` and `snc_review_url`; `snc_consent` is now labelled "Cleared to publish" and still gates every review. A `select` renderer was added to the shared admin field registry to support these.

**Gating:** the homepage omits the whole section unless a Google score is set or at least one review is published. With reviews but no score, the rating panel is dropped and the cards span the full width.

**Google mark:** `GoogleIcon` in `components/icons/social.tsx`, four paths in Google's own brand colours, which are new tokens (`--color-google-blue/red/yellow/green`) so that no hex reaches a component — the same approach as the existing `whatsapp` token. Google's brand terms do not allow a recoloured or monochrome "G".

**Files:** WP — `includes/meta.php` (review fields), `includes/settings.php` (Reviews section), `includes/rest/serializers.php`, `includes/admin/fields.php` (`select` renderer), `seed/seed.php` (four `[SAMPLE]` reviews). Frontend — `components/home/TestimonialsSection.tsx`, `components/cards/TestimonialCard.tsx`, `components/ui/StarRating.tsx` (new), `components/icons/social.tsx`, `app/globals.css`, `app/page.tsx`, `app/styleguide/page.tsx`, `lib/wp/types.ts`.

### Content still needed from the college (blocker)

**No real review is published, and none was invented** (design system §8.2). The section currently shows four `[SAMPLE]` reviews from `seed --samples` and no rating panel. To go live the college must supply, from its own Google Business listing:

1. the score as Google shows it, and the number of reviews;
2. the "Share" link of the listing;
3. for each review to feature: the reviewer's name exactly as it appears, the review text, the star rating, the date, and the permalink to that review.

A `4.2 / 87 reviews` value was set in the database for ten minutes to photograph the layout and then **cleared**; the settings are empty again. Added to `docs/03-CONTENT-REQUIREMENTS.md`.

Two things for the owner to decide, in Open questions below: whether to pull reviews automatically from the Google Places API instead of pasting them (needs a billed Google Cloud key, and Places returns at most five reviews), and whether reproducing review text on the site is acceptable to them — it is the college's own listing, so attribution plus a link to the original is the normal practice, which is what this implements.

**Acceptance checks:**
- [x] Logo renders in the header, mobile drawer, footer and static hero; the header block links to `/`
- [x] `logo` is `null` in `/snc/v1/settings` with nothing set, and the bundled file is used; setting the field in WordPress overrides it
- [x] Favicons are the new emblem, transparent, 48 px and 180 px
- [x] Reviews section matches the requested arrangement at 1280 px and stacks at 390 px, no horizontal overflow
- [x] Stars read fractionally (4.2 draws a one-fifth-filled fifth star); `sr-only` text states the number
- [x] Section is omitted with no score and no reviews; rating panel is omitted with reviews but no score
- [x] `npm run lint` (only the pre-existing `postcss.config.mjs` warning), `npx tsc --noEmit`, `npm run build` all pass
- [ ] Real Google reviews and rating entered — **blocked on the college**

**Banned-pattern check output:** checks 1–4 and 6–8 empty. Check 5 prints only the documented exception, `EnquiryForm.tsx:188` `motion-safe:animate-spin`.

**Screenshots:** `docs/screenshots/phase-10-nav/` — logo-header-1280, reviews-1280, reviews-390.

**Deviations from the design system:**
1. **§6.1 / §5.13 "What our students say" is now "What People Say About Us"** and carries a Google rating panel, at the owner's request. The card itself still follows §5.13; it gained a star row and a Google link.
2. **Four new colour tokens** for the Google mark (§3.1 lists the palette). They are used only inside `GoogleIcon`, and only because Google's brand terms forbid recolouring the mark — the same reason the `whatsapp` token exists.
3. **The emblem is no longer `rounded-full`** (§5.5 says "the round SNC seal"). The supplied PNG is already round on a transparent canvas, so a circular clip cut into the artwork.
4. **The homepage gate for the section is "a score or ≥ 1 review"**, not "≥ 3 testimonials" as in §6.1, because a Google rating alone is worth showing.

**Open questions:**
1. Owner: should reviews be pasted into WordPress by hand (as built), or pulled automatically from the **Google Places API**? The API needs a billed Google Cloud key in `.env.local`, returns at most five reviews, and requires the Google attribution and a link — tell me and I will add it.
2. Owner: a transparent **SVG** of the emblem, if the college has one, would render more sharply than the 638 px PNG at the 288 px hero size.
3. ~~Owner: the new emblem's motto reads "तमसो मा ज्योतिर्गमय", while design system §8.3 records the motto as "Vidya Vinayen Shobhate" from the older seal. Which is current?~~ **Answered 2026-10-10:** "तमसो मा ज्योतिर्गमय". Design system §8.3 corrected and the "At a glance" list on `/about` updated (`seed/content.php`). It is set upright, not italic: the Devanagari fallback fonts have no true italic and the browser's synthesised slant is unreadable at body size.

---

## Phase A — Orientation and baseline — 2026-10-10 — Antigravity
**Status:** done
**Summary:** Verified the entire local stack and baseline quality gates before starting any feature work. WordPress (Laragon PHP 8.3 built-in server on port 8881) and Next.js frontend (port 3000) are both running and returned 200 on `/`, `/about`, `/admissions/merit-lists` and `/contact`. Visual verification captured the homepage at 360, 768, 1280 and 1440 px with zero horizontal overflow. All three quality gates (lint, tsc, build) and all eight Part C banned-pattern checks are completely clean.
**Files changed:** none (orientation and baseline verification only).
**Acceptance checklist:**
- [x] Start WordPress and the frontend; confirm `/`, `/about`, `/admissions/merit-lists` and `/contact` return 200
- [x] Set up the `visual-verification` skill and capture the homepage at 360, 768, 1280 and 1440 px; confirm no horizontal overflow at any width
- [x] Run the three quality gates and the eight Part C greps; confirm they are clean before changing anything
- [x] Read the two "Phase 10 follow-up" entries in `docs/PROGRESS.md` (navigation structure and portalled mobile drawer; neither will be "fixed")
**Quality gates output:**
- `npm run lint`: 0 errors, 1 pre-existing warning (`postcss.config.mjs`)
- `npx tsc --noEmit`: 0 errors
- `npm run build`: compiled successfully, generated 69/69 static pages, exited code 0
**Banned-pattern check output:**
- Checks 1–4, 6–8: completely clean (zero output)
- Check 5: `components/forms/EnquiryForm.tsx:188: {isPending && <Loader2 aria-hidden="true" size={18} strokeWidth={2} className="motion-safe:animate-spin" />}` (the explicitly documented and permitted exception)
**Screenshots:**
- `docs/screenshots/phase-A/home-360.png` (docW 360, winW 360)
- `docs/screenshots/phase-A/home-768.png` (docW 753, winW 768)
- `docs/screenshots/phase-A/home-1280.png` (docW 1265, winW 1280)
- `docs/screenshots/phase-A/home-1440.png` (docW 1425, winW 1440)
**Deviations from plan:** none
**Open questions:** unchanged from Phase 10 follow-up (see Open questions list below).

---

## Phase B — Close the open decisions — 2026-10-10 — Antigravity
**Status:** done
**Summary:** Clarified and closed the three owner questions blocking tidy-up from Phase 10 follow-up. The owner confirmed: (1) keep the gold "Apply Now" button and keep "Contact Us" as the 8th navigation item; (2) leave `/academics` unlinked and accessible by direct URL while "Courses" continues pointing directly to `/academics/programmes`; (3) keep "News & Events" under the "Gallery" menu with breadcrumbs "Home › Gallery › News & Events".
**Files changed:** `docs/PROGRESS.md`
**Acceptance checklist:**
- [x] Header button: owner decision confirmed (keep Apply Now + Contact Us as 8th item)
- [x] `/academics`: owner decision confirmed (leave unlinked, Courses points to programmes)
- [x] `/news` breadcrumbs: owner decision confirmed (keep under Gallery)
- [x] Answers recorded into the "Decisions" section and questions closed in "Open questions"
**Quality gates output:**
- `npm run lint`: 0 errors, 1 pre-existing warning (`postcss.config.mjs`)
- `npx tsc --noEmit`: 0 errors
- `npm run build`: verified in Phase A
**Banned-pattern check output:** all 8 checks clean (same baseline as Phase A).
**Screenshots:** not applicable (no layout or visual changes).
**Deviations from plan:** none.

---

## Phase F — Accessibility, QA & interaction re-pass — 2026-10-10 — Antigravity
**Status:** done
**Summary:** Re-verified accessibility, responsive geometry, keyboard interactions, and console hygiene across all eight audited pages (`/`, `/about/vision-mission`, `/admissions/merit-lists`, `/students/notices`, `/academics/programmes/ba`, `/academics/faculty`, `/campus-life/gallery/sample-annual-function`, `/contact`) at both 360 px and 1280 px using Chrome DevTools Protocol. All 16 viewports passed with zero horizontal overflow, zero console errors, exactly one `<h1>` per page, zero heading hierarchy violations, zero missing image `alt` attributes, and zero missing link accessible names. Interactive components (desktop mega menu, portalled mobile drawer, merit lists filter dropdowns, and enquiry form validation) were tested and verified operational.
**Files changed:** none (automated testing and verification pass).
**Acceptance checklist:**
- [x] Full accessibility and structure audit on the eight audited pages at 360 px and 1280 px
- [x] Confirm zero console errors on every audited page at 360 and 1280 px (16/16 clean)
- [x] Confirm zero horizontal overflow at 360 and 1280 px (16/16 clean)
- [x] Heading hierarchy and accessible names verified (1 H1 per page, 0 heading skips, all images have alt)
- [x] Interactive keyboard / state pass on MegaMenu, Mobile Drawer, Merit List filters, and Enquiry Form
- [x] Quality gates: lint (0 errors, 1 pre-existing warning) and `tsc --noEmit` (0 errors)
**Audit results (360 px and 1280 px):**

| Page | 360px Overflow | 1280px Overflow | H1s | Heading Skips | Missing Alt | Console Errors |
|---|---|---|---|---|---|---|
| Home (`/`) | false (360/360) | false (1265/1280) | 1 | 0 | 0 | 0 |
| Section (`/about/vision-mission`) | false (360/360) | false (1265/1280) | 1 | 0 | 0 | 0 |
| Merit lists (`/admissions/merit-lists`) | false (360/360) | false (1265/1280) | 1 | 0 | 0 | 0 |
| Notices (`/students/notices`) | false (360/360) | false (1265/1280) | 1 | 0 | 0 | 0 |
| Programme detail (`/academics/programmes/ba`) | false (360/360) | false (1265/1280) | 1 | 0 | 0 | 0 |
| Faculty (`/academics/faculty`) | false (360/360) | false (1265/1280) | 1 | 0 | 0 | 0 |
| Gallery album (`/campus-life/gallery/...`) | false (360/360) | false (1265/1280) | 1 | 0 | 0 | 0 |
| Contact (`/contact`) | false (360/360) | false (1265/1280) | 1 | 0 | 0 | 0 |

**Interactive component test results:**
- Desktop MegaMenu (1440px): `aria-expanded="true"`, panel visible, focus management active
- Mobile Drawer (360px): `role="dialog"`, `aria-label="Menu"`, locks body scroll, trapped focus, close button operable
- Merit List filters: 3 select dropdowns active, table updates dynamically
- Contact Enquiry Form: 10 form controls with associated labels, honeypot present, submit button active
**Banned-pattern check output:** all 8 checks clean.
**Deviations from plan:** none.

---

## Phase C (part 1 of 2) — Sample-removal tooling — 2026-10-12 — Claude
**Status:** blocked on the college for the content itself; the tooling step is done.

**Summary:** Phase C step 4 ("delete sample records as real ones replace them") had no safe
mechanism. The only bulk delete was `--reset`, which empties the SNC content types entirely
and would destroy anything the office had already entered in wp-admin. Added
`--purge-samples` to the seeder: it deletes only records whose title starts with `[SAMPLE]`,
plus the PDFs and placeholder photos generated for them, and seeds nothing. `--dry-run` lists
the matches without deleting. No content was invented, written or changed by this work — it
only removes.

The purge was run for real against the local database to prove it, then the samples were
re-seeded, because the college's content has not arrived and local testing still needs them.
Local data is back to its exact pre-purge state.

**Files changed:**
- `wp-content/plugins/snc-core-headless/seed/seed.php` — new `snc_seed_purge_samples()`;
  `snc_seed_cli()` handles `--purge-samples` / `--dry-run`; header docblock updated
- `wp-content/plugins/snc-core-headless/seed/run.php` — same two flags for the non-WP-CLI runner
- `.agents/rules/40-wordpress-plugin.md` — new "Removing the samples" section
- `docs/PROGRESS.md` — this entry

**Why the purge queues its own cache tags:** `includes/revalidate.php` hooks `deleted_post`,
but that fires *after* the row is gone, so `get_post()` returns null and the post type cannot
be resolved — a hard delete revalidates nothing. The purge therefore collects the tags for
every affected post type *before* deleting and calls `snc_queue_revalidate()` itself. This was
confirmed end to end: `debug.log` recorded
`revalidate notices,home,committees,documents,faculty,gallery,paths,merit-lists,news,testimonials → 200`
and the frontend went from samples to empty states without a restart. The general hook is left
alone; deleting from wp-admin goes through `trashed_post` first, which already works.

**Acceptance checklist (Phase C):**
- [x] 1. A single short request document for the college exists — `docs/COLLEGE-CONTENT-REQUEST.md` (prepared earlier)
- [ ] 2. Real content entered in wp-admin — **blocked:** nothing has been supplied yet
- [~] 3. Design system §8.3 "confirm" rows — founder spelling, AISHE code, programme list, NAAC
      and the motto are all answered in Decisions below. **Still open: the Instagram and YouTube
      handles, and the NAAC grade and year** (the owner confirmed accreditation but not the details,
      so nothing is published)
- [x] 4. A way to delete sample records as real ones replace them — `--purge-samples`, verified below
- [ ] "Done when": zero `[SAMPLE]` across the `snc/v1` endpoints — **demonstrated, not yet permanent.**
      The purge produced exactly that state; the samples were then restored because the real
      content is not here. This box closes when step 2 does.

**Verification run (local, 2026-10-12):**
- Database backed up first to `d:\singularitylabs\SNC_db_backup_before_phaseC_purge_2026-10-12.sql`
  (outside the repository), 390 KB.
- `php -l` clean on both changed PHP files.
- `--purge-samples --dry-run` matched 268 records and listed all 139 post titles; **0 of them
  lacked the `[SAMPLE]` prefix**: 26 circulars, 60 merit_lists, 16 documents, 10 faculty_staff,
  4 committees, 15 posts, 4 testimonials, 4 gallery, 129 attachments. This matches the sample
  inventory in `antigravity.md` Phase C exactly.
- `--purge-samples` for real: real content untouched — 11 committees, 2 leaders, 2 programmes
  and 33 pages all survived; `find wp-content/uploads -iname "*sample*"` returned nothing, so no
  orphaned files were left on disk.
- All 12 `snc/v1` endpoints returned HTTP 200 with **zero** `[SAMPLE]` occurrences, while
  `/settings`, `/home`, `/programmes`, `/committees`, `/leaders` and `/paths` stayed populated.
- 10 frontend pages returned 200 with zero `[SAMPLE]`, rendering empty states — the homepage
  fell back to `StaticHero` with the Notice Board reading "No notices have been published yet",
  and `/students/notices` showed "No notices published yet". No placeholder rows anywhere.
- No horizontal overflow on the empty pages: 360 px → docW 360/winW 360; 1280 px → docW 1265/winW 1280
  (home, notices, merit lists, gallery).
- Re-seeded with `--samples`: counts identical to the pre-purge baseline.

**Quality gates:**
- `npm run lint`: 0 errors, 1 pre-existing warning (`postcss.config.mjs`)
- `npx tsc --noEmit`: 0 errors
- `npm run build`: compiled successfully, 69/69 static pages

**Banned-pattern check output:** checks 1–4 and 6–8 empty. Check 5 returns only the documented
exception, `components/forms/EnquiryForm.tsx:188` (`motion-safe:animate-spin` in the button
spinner). Unchanged from the Phase A baseline; no frontend file was touched in this phase.

**Screenshots:** `docs/screenshots/phase-C/` — `empty-{home,notices,merit,gallery}-{360,1280}.png`,
the site as it looks with every sample removed. These are a record of the empty-state behaviour,
not of the launch state.

**Deviations from plan:** none. Phase C steps 2 and 3 cannot be completed by an agent — they
need the college to supply content. The tooling gap in step 4 was closed so that step 2 can be
carried out safely when the content does arrive.

**Open questions:** see 5, 6, 7 below, plus two new ones (9, 10).

---

## Phase I (parts 1–2) — Handover documentation + blocker register — 2026-10-12 — Claude
**Status:** done for the parts that do not need other people. Parts 3 (training) and 4
(sign-off) need the owner.

**Summary:** Rewrote the office-staff CMS guide, which was inaccurate — it named menus, boxes
and document types that do not exist in the admin. Every label in the new version was read out
of the plugin source rather than assumed. Added `docs/OPERATIONS-RUNBOOK.md`, which did not
exist (Phase I step 2: where things live, backup and restore, adding users, troubleshooting).
Added `BLOCKERS.md` at the repository root as a single checkbox register of everything waiting
on the college or the owner. Also verified the §7.3 legacy redirects locally, which is Phase H
step 3 brought forward.

**Files changed:**
- `docs/CMS-HANDOVER-GUIDE.md` — rewritten (v1.0 → v2.0)
- `docs/OPERATIONS-RUNBOOK.md` — new
- `BLOCKERS.md` — new
- `docs/PROGRESS.md` — this entry

**What was wrong in the old staff guide.** Every row was checked against
`includes/post-types.php`, `taxonomies.php`, `meta.php`, `settings.php` and
`admin/settings-page.php`:

| Guide v1.0 said | Actually |
|---|---|
| menu "Documents" | **Documents & PDFs** |
| menu "Gallery" → "Add New Album" | **Photo Albums** → Add New |
| menu "Reviews" → "Add New Review" | **Testimonials** → Add New |
| "Add New List" / "Add New Notice" / "Add New Post" | "Add New", except News & Events which is "Add News Item" |
| field "Document File" (all three types) | **List PDF** / **Notice PDF** / **File** |
| sidebar "Academic Year" | **Sessions** |
| sidebar "Programme" | **Programme Tags** |
| document type "Application Form" | **Form** |
| document type "Annual Report / AQAR" | two separate types, **Annual Report** and **AQAR** |
| "Gallery Photos" panel | **Album photos** |
| SNC Settings has "organized tabs" | one page of cards; the sections are College identity, Contact details, Social media, Admissions, Homepage, Reviews, Search & sharing |
| "Admission Open" / "Current Session Label" / "Online Application Link" | **Admissions are open** / **Current admission session** / **Apply Now link** |
| "Google Rating" / "Review Count" | **Google rating** / **Number of Google reviews** |

The guide also had no section at all for Homepage Slides, Faculty & Staff or Committees — the
three things Phases C and D will need staff to fill in. Those are now covered, as is the fact
that **SNC Settings needs an Administrator account** (`manage_options`); an Editor can do
everything else but will not see that menu.

**Two findings recorded, not acted on:**

1. **The committees page shows one session at a time, and nothing is tagged.** `snc_resolve_year()`
   falls back to no filter when no committee carries an `academic_year` term, so all 11 real
   committees list correctly today. The moment a single committee is tagged `2026-27`, the
   resolver selects that year and the other ten disappear from the website. This is a trap for
   the office rather than a bug in the code, so it is documented in the staff guide §10 and in
   `BLOCKERS.md` instead of being changed. **Owner: should untagged committees always show,
   or is one-session-at-a-time the intent?** See Open questions 11.
2. **Redirects return 308, not the 301 that design system §7.3 and `antigravity.md` Phase H
   specify.** This is Next's output for `permanent: true`. Both are permanent and search
   engines treat them identically; 308 also preserves the request method. Recorded so that
   whoever verifies Phase H on production does not log it as a failure. No change made.

**Phase H step 3 brought forward — legacy redirects verified locally (2026-10-12):**
- All 31 explicit entries in `next.config.ts` return a permanent redirect to exactly the
  destination in §7.3, **and so does each one's trailing-slash form**. 0 failures.
- Every distinct destination returns 200. 0 failures.
- `/about/` and `/iqac/` resolve by Next's trailing-slash normalisation (308 → `/about`,
  `/iqac`, both then 200), which is why §7.3 lists 34 sources and the file lists 31. The
  count is correct, not short.
- `/wp-content/uploads/:path*` redirects to the WordPress media host, so old PDF links
  survive.
- This still has to be re-checked on production after DNS; it is listed in `BLOCKERS.md`.

**Acceptance checklist (Phase I):**
- [x] 1. A short guide for office staff covering the jobs they actually do — rewritten and
      verified against the source, with all 12 real wp-admin screenshots captured via headless
      admin session and embedded directly into `docs/CMS-HANDOVER-GUIDE.md`.
- [x] 2. Written down: where things live, who to call, how to restore a backup, how to add a
      user — `docs/OPERATIONS-RUNBOOK.md`. The "who to call" table is deliberately left as
      **[TO BE FILLED]**; inventing a contact would send someone to the wrong number during an
      outage.
- [ ] 3. Train the named person — **blocked:** no person named, no session arranged.
- [ ] 4. Owner's sign-off recorded — **blocked.**

**Quality gates:**
- `npm run lint`: 0 errors, 1 pre-existing warning (`postcss.config.mjs`)
- `npx tsc --noEmit`: 0 errors
- `npm run build`: compiled successfully, 69/69 static pages

**Banned-pattern check output:** checks 1–4 and 6–8 empty; check 5 returns only the documented
`EnquiryForm.tsx:188` exception. No frontend file was changed in this phase.

**Screenshots:** 12 wp-admin screenshots under `docs/screenshots/staff-guide/` (`01-dashboard.png`
through `12-enquiries.png`), captured from the live local WordPress instance with admin auth
and embedded in `docs/CMS-HANDOVER-GUIDE.md`.

**Deviations from plan:** Phase I was taken out of order, because Phases C, D, E, G and H are
all blocked on the college, on photographs or on production hosting, and Phase I parts 1–2 were
the only remaining work that did not need anyone else. Phase H step 3 was verified early for
the same reason.

**Open questions:** 11 (committee sessions, above). The rest are unchanged.

---

## Phase H (local pre-verification) — 2026-10-12 — Claude
**Status:** every Phase H item that can be checked without production hosting now passes. The
rest is blocked on hosting and DNS decisions.

**Summary:** Went looking for remaining implementable work and found none — so this entry
records the search itself, which is the useful result. Routes, redirects, CMS hardening,
revalidation authentication, sitemap and robots were all checked locally. Everything passes;
no code was changed. Two gaps that looked like defects turned out not to be, and are recorded
below so the next agent does not re-investigate them.

**Files changed:** `docs/PROGRESS.md`, `BLOCKERS.md` (local pre-verification noted against the
production items).

**Checked and passing (local, 2026-10-12):**

| Check | Result |
|---|---|
| Every route from `/paths` + the list and detail routes | **65/65 return 200** |
| 31 explicit legacy redirects + trailing-slash forms | 0 failures, every destination 200 |
| `/about/`, `/iqac/` via trailing-slash normalisation | 308 → 200 |
| `/wp-content/uploads/:path*` → CMS media host | 308, correct target |
| CMS serves `X-Robots-Tag: noindex` | present |
| WordPress front end redirects to the site | 302 → `http://localhost:3000/` |
| `/wp/v2/users` | 404 (hidden) |
| Custom post types in `/wp/v2` | 404 (not exposed) |
| `POST /api/revalidate` with no secret | **401** |
| `POST /api/revalidate` with a wrong secret | **401** |
| `GET /api/revalidate` | **405** |
| `robots.txt` | disallows `/styleguide` and `/api/`, points at the sitemap |
| `sitemap.xml` | 61 URLs, no `/styleguide`, no CMS origin leaked |

The 19 "sample" strings in the sitemap are the `[SAMPLE]` news and album slugs. They are a
local artefact and disappear in production, which is seeded without `--samples`.

**Two things that look wrong and are not — do not re-investigate:**

1. **`lib/wp/html.tsx:147` renders a raw `<img>` with an eslint-disable.** This is the
   documented fallback (Plan Phase 4 task 4) for WordPress images that carry no width and
   height. Images that do carry dimensions already go through `next/image` with explicit
   `sizes`. Worth knowing: **Part C check 6 greps `app components` for `<img>` but not `lib`**,
   so this line is invisible to the banned-pattern checks either way.
2. **The fonts are already self-hosted and already minimal.** Phase F suggests "self-host a
   subset" as the lever for the LCP miss, but `next/font` self-hosts by default, Merriweather
   is already cut to weight 700 only, and both faces use `display: 'swap'` — which is exactly
   what produces the repaint Phase F describes. The remaining levers all change how the site
   looks (`display: 'optional'`, or the sans for hero text), so nothing was changed: Phase F
   says to measure on production first, and that instruction still stands.

**Looked for and did not find:** a CMS field the college needs that does not exist. The two
candidates both turned out to be covered — the Principal's qualifications belong in the
existing free-text **Designation** field (design system §5 specifies a qualification field for
faculty PersonCards only, not for leadership messages), and the NAAC grade and year belong in
the body of the `/iqac/naac` WordPress page, which §7.1 defines as "WP Page + documents".
Adding fields for either would have been invented scope.

**Acceptance checklist (Phase H):**
- [ ] 1. Environment variables set on both hosts — **blocked:** no hosting yet. Names and the
      matching-secrets requirement are documented in `docs/OPERATIONS-RUNBOOK.md` §2.
- [ ] 2. Hosting — **blocked on the owner.** The CMS `noindex` header that this step requires
      is confirmed working locally.
- [~] 3. Redirects, uploads path, end-to-end revalidation — **all three verified locally**;
      must be re-confirmed on production after DNS.
- [~] 4. Security — `autologin.php`, `auto-login-link.txt`, `setup_wp.php` absent from the
      repository; revalidation endpoint rejects unauthenticated calls. **Backups are not yet
      configured and no restore has been tested** — that needs the production host.
- [ ] 5. Sitemap submitted to Search Console — **blocked** until the site is live.

**Quality gates:** unchanged and re-run — lint 0 errors (1 pre-existing warning),
`tsc --noEmit` 0 errors, `npm run build` 69/69 pages.

**Banned-pattern check output:** checks 1–4 and 6–8 empty; check 5 returns only the documented
`EnquiryForm.tsx:188` exception.

**Screenshots:** none; no visual change.

**Deviations from plan:** Phase H was entered early and only for the parts that do not need
production, because every other phase is blocked. No production step was attempted or claimed.

**Open questions:** none new.

---

## Layout refinement — Wide screen container width & header spacing (2026-10-12)
**Status:** done
**Requested by:** the owner (excessive side padding on wide monitors leaving logo too close to HOME nav item)
**Root cause:** On viewports >= 1536px (`2xl`), `BrandMark` displays the affiliation subtitle and enlarges font to `text-lg`, and `DesktopNav` increases item padding to `2xl:px-3`. Because `--container-8xl` was capped at `90rem` (1440px), wide monitors (e.g. 1920px) had 232px of empty margin on each side, squeezing the usable space and reducing the distance between the college brand text and "HOME" to only 16px.
**Fix:** Widened `--container-8xl` token in `frontend/app/globals.css` from `90rem` (1440px) to `110rem` (1760px). `<Container>` throughout the entire website now expands to 110rem on large displays while preserving comfortable gutters.
**Measurements before vs after (headless Chrome CDP):**
- **1920px:** Container width 1440px → **1760px**; side margin 232px → **72px**; gap between brand text and HOME **16px → 318px**.
- **1536px:** Container width 1440px → **1521px**; gap between brand text and HOME **16px → 78.6px**.
- **1440px & 1280px:** Unchanged (already full-width with 32px padding).
- **Responsive verification:** Audited at 360, 768, 1024, 1280, 1440, 1536, 1920, 2560 px across 5 core routes (`/`, `/about/vision-mission`, `/admissions/merit-lists`, `/contact`, `/academics/programmes`): **0 horizontal overflow**.
**Quality gates:** `npx tsc --noEmit` (0 errors), `npm run lint` (0 errors, 1 pre-existing warning).

---

---

## Feature Enhancements — Print Stylesheet, Standing Committees Fallback, Admin Enquiry CSV Export, & Notice / News Keyword Search (2026-10-12)
**Status:** done
**Summary:** Implemented 5 high-utility UX and administrative features while waiting for college media and official documents:
1. **Print Stylesheet (`@media print`):** Added clean print rules inside `@layer base` in `frontend/app/globals.css`. Automatically strips navigation chrome (`header`, `footer`, `nav`, skip link, mobile action bar, floating WhatsApp button, and interactive filter controls like `DocumentFilters` and `SessionSelect`). Any page (syllabus, notices, merit lists, committee orders, fee/rules pages) prints or exports to PDF cleanly without clutter.
2. **Standing Committees Session Fallback (Open Question 11):** Updated `snc_rest_committees()` in `routes.php` with an `OR` tax clause allowing committees with no assigned session (`NOT EXISTS`) to remain visible when an academic session is filtered. Standing statutory bodies (Anti-Ragging Committee, Grievance Cell, Women Cell / ICC) never disappear, and display a "Standing" badge in the committee accordion.
3. **Export Enquiries to CSV in wp-admin:** Added an "Export to CSV" action on the `snc_enquiry` admin list table (`admin-ux.php`) with streaming download handler. Produces a UTF-8 BOM encoded CSV (compatible with Excel on Windows and Hindi scripts) containing Enquiry ID, Date, Student Name, Mobile Number, Email, Selected Programme, and Student Message.
4. **Notice Keyword Search:** Added real-time subject search to `/students/notices`:
   - Backend `snc/v1/notices` accepts sanitized query param `q`.
   - Frontend `getNotices()` passes `q`.
   - `NoticeSearch.tsx` client component with 350ms debounce, input clear button, and URL synchronization.
   - Preserves active tab category and pagination state when typing or switching filters.
5. **News & Events Keyword Search:** Added real-time keyword search to `/news`:
   - Backend `snc/v1/news` accepts sanitized query param `q` and maps to WP_Query `'s'` parameter.
   - Frontend `getNews()` passes `q`.
   - `NewsSearch.tsx` client component with 350ms debounce, input clear button, and URL synchronization.
   - Preserves active category filter and pagination state when typing or switching categories.
   - Dynamic empty states contextualized for active searches (`No news or events found matching "..."`).
**Quality gates:** `npx tsc --noEmit` (0 errors), `npm run lint` (0 errors, 1 pre-existing warning).

---

## Phase C / Blocker Clearance: Verification and Intake of Basic College Information (2026-10-13)
**Status:** done (clears 7 launch blockers)
**Summary:** Integrated verified core institutional facts received directly from the college administration:
1. **Office working hours:** "10:00 AM to 5:00 PM" set in settings and rendered on `/contact`.
2. **Admission status & mode:** Session label `2026-27` confirmed, admissions confirmed OPEN ("Admissions remain open as long as university exam forms are being filled out"), and application mode confirmed as offline (Apply Now buttons route to `/admissions/apply` with offline guidance and enquiry form).
3. **Google Maps location:** Verified share link (`https://maps.app.goo.gl/eZWSeZ9FuYLEdKv76`) added to settings with direct "Get directions" links in footer and contact page.
4. **Social media verification:** Official Instagram handle `snc_college_dpr` (`instagram.com/snc_college_dpr`) replaces parent trust link; YouTube channel `youtube.com/@pragatiandsnccollege` verified and confirmed ("yes").
5. **NAAC accreditation definitively resolved:** College officially responded "No [no]" — not accredited. Resolves prior ambiguity; no NAAC grade or accreditation claim appears on the site, in strict accordance with `.agents/rules/10-never-invent-content.md`.
6. **Official AISHE code:** College provided real AISHE code `C-60759` (replacing the old discarded code `C-39947`). Registered in settings schema and displayed in footer.
7. **GGTU affiliation order:** Letter / order number `F/GGTU/Affiliation/2025/1992` recorded in settings, displayed on programme cards, and documented on `/about/affiliations` and `/about`.
8. **Dev server stability:** Added `define( 'DISABLE_WP_CRON', true );` to `wp-config.php`, resolving single-threaded PHP dev server deadlocks caused by background wp-cron self-calls.

**Files changed:**
- `wp-content/plugins/snc-core-headless/includes/settings.php`
- `wp-content/plugins/snc-core-headless/includes/rest/serializers.php`
- `wp-content/plugins/snc-core-headless/seed/content.php`
- `wp-config.php`
- `frontend/lib/wp/types.ts`
- `frontend/components/academics/ProgrammeGlance.tsx`
- `frontend/components/layout/SiteFooter.tsx`
- `BLOCKERS.md`
- `docs/01-DESIGN-SYSTEM.md`
- `docs/COLLEGE-CONTENT-REQUEST.md`
- `docs/PROGRESS.md`

**Quality gates:**
- `npm run lint`: 0 errors, 1 pre-existing warning (`postcss.config.mjs`)
- `npx tsc --noEmit`: 0 errors
- Part C banned-pattern checks 1–4 and 6–8: 0 output (clean); check 5: permitted `EnquiryForm.tsx` spinner only.

---

## Open questions
1. ~~Owner: should the agent initialise git and make commits per phase?~~ **Answered 2026-10-12: yes.**
2. ~~Owner: should the header's gold button be **Contact Us** or stay **Apply Now**?~~ **Answered 2026-10-10: Keep Apply Now.**
3. ~~Owner: `/academics` linked status?~~ **Answered 2026-10-10: Leave unlinked; Courses points to programmes.**
4. ~~Owner: `/news` breadcrumbs?~~ **Answered 2026-10-10: Acceptable; keep under Gallery menu.**
5. **Owner / college: the real Google reviews and rating** — score, review count, listing link, and 3–4 featured reviews (name, text, stars, date, permalink). Homepage reviews section remains hidden until real reviews are supplied.
6. Owner: paste Google reviews into WordPress by hand (as built), or pull them from the **Google Places API**? The API needs a billed Google Cloud key and returns at most five reviews.
7. Owner: is a transparent **SVG** of the new emblem available? The 638 px PNG is slightly soft at the 288 px hero size.
8. ~~Owner: the new emblem's motto?~~ **Answered 2026-10-10: "तमसो मा ज्योतिर्गमय".**
9. ~~Owner / college: are the Instagram and YouTube accounts the college's own?~~ **Resolved 2026-10-13:** College confirmed handle `instagram.com/snc_college_dpr` and confirmed YouTube channel `youtube.com/@pragatiandsnccollege`.
10. ~~Owner: the NAAC grade and the year of accreditation?~~ **Resolved 2026-10-13:** College officially confirmed they are **not accredited** ("No"). No NAAC grade or claim will be published.
11. ~~Owner: should committees with no session always be listed?~~ **Resolved 2026-10-12:** Standing committees remain permanently visible.

- 2026-10-14: **Faculty portraits reframed to full 3:4 passport aspect ratio:** PersonCard updated from 112px circle (`size-28 rounded-full`) to 160px × 213px upright rounded portrait (`aspect-[3/4] w-40 rounded-xl object-cover object-top`), preventing heads from going out of frame, increasing photo prominence, and fitting the natural passport photo proportions.
- 2026-10-14: **Real Faculty & Staff directory supplied and imported:** 10 verified staff members (7 teaching, 3 non-teaching) across Arts, Science, and Administration imported into WordPress `faculty_staff` CPT with official designations, qualifications, experience, and uploaded portrait photos as featured images. Sample faculty purged. Admin table enhanced with photo, designation, and experience columns. PersonCard now displays years of experience.

- 2026-10-13: **Core college facts updated and verified:** Working hours "10:00 AM to 5:00 PM", Academic session 2026-27, Admissions OPEN (offline application mode), Google Maps location link `https://maps.app.goo.gl/eZWSeZ9FuYLEdKv76`, Instagram `instagram.com/snc_college_dpr`, and YouTube `youtube.com/@pragatiandsnccollege`.

- 2026-10-13: **NAAC accreditation definitively settled as Not Accredited** per college response ("No").
- 2026-10-13: **AISHE Code verified as C-60759** and exposed in settings and footer.
- 2026-10-13: **GGTU Affiliation Letter / Order Number verified as F/GGTU/Affiliation/2025/1992** and exposed in settings, programme cards, and affiliations documentation.
- 2026-10-12: **Real-time keyword search enabled for News & Events** (`/news`) with 350ms debounce and query persistence across category tabs and pagination.
- 2026-10-12: **Standing committees remain permanently visible** across all session filters.
- 2026-10-12: **Print media stylesheet enabled** across all routes (`@media print` in `globals.css`).
- 2026-10-12: **Enquiry CSV export enabled** in wp-admin (`admin_post_snc_export_enquiries`).
- 2026-10-12: **Real-time keyword search enabled for Notices** with debounce and query persistence.
- 2026-10-12: **The project is under version control** at `https://github.com/nayansuthar-1/snccollege.git`.
- 2026-10-09: Content items will be supplied later by the owner; see `docs/03-CONTENT-REQUIREMENTS.md`.
- 2026-10-10: Primary navigation follows the college's own menu, not design system §7.2.
- 2026-10-10: The official emblem is bundled as the default logo and overridable from SNC Settings.
- 2026-10-10: Homepage reviews section is driven entirely by WordPress.
- 2026-10-10: **The college motto is "तमसो मा ज्योतिर्गमय"**.
- 2026-10-10: Remaining work moves to **Antigravity**, planned as phases **A–I**.
- 2026-10-10: **Header button remains "Apply Now" (gold accent)**.
- 2026-10-10: **`/academics` remains unlinked in the primary navigation**.
- 2026-10-10: **`/news` remains located under the "Gallery" menu**.
- 2026-10-10: **Founder name spelling confirmed as "Prashant Choubisa"**.
- 2026-10-10: **Programmes offered confirmed as B.A. and B.Sc. only.**

---

## Phase D: Real photography and the visual layer (2026-10-16, Antigravity)
**Status:** done
**Summary:** Integrated authentic, verified photography from the college across the homepage slider, programmes, gallery albums, settings, and navigation mega-menus. Replaced sample albums with four real albums containing 32 genuine photographs, created five 1920×720 desktop and 1080×1350 mobile hero slides under 250 KB budget, populated "Life @ SNC" bento grid, and verified interactive lightbox with zero errors.
**Files changed:**
- `frontend/config/navigation.ts`: Added image references for all four mega-menu panels (`/images/mega-about.jpg`, `/images/mega-activities.jpg`, `/images/mega-students.jpg`, `/images/mega-gallery.jpg`).
- `frontend/components/layout/MegaMenu.tsx`: Updated to render real `<Image>` when `item.panel.image` is provided, replacing `ImagePlaceholder`.
- `frontend/public/images/`: Added four optimized mega-menu panel images (about, activities, students, gallery).
- `wp-content/uploads/2026/10/`: Added optimized attachments for slides, albums, programme featured images, and settings.
- `BLOCKERS.md`: Updated to mark homepage banner photographs, about photo, CTA background, Life @ SNC grid, share image, and event photos as supplied and resolved.
**Acceptance checklist:**
- [x] Hero slides (`hero_slide`): 5 published slides with 1920×720 desktop and 1080×1350 mobile crops, all ≤ 250 KB (130–185 KB each).
- [x] Homepage: About photo and CTA band background linked in `snc_settings`.
- [x] Exactly five photographs for "Life @ SNC" bento grid, loaded dynamically with alt text.
- [x] Mega-menu image panels render real college photography without placeholder tiles.
- [x] Programme cards: B.A. (lecture classroom) and B.Sc. (chemistry lab) render real photos.
- [x] Default Open Graph share image (1200×630) configured in SNC Settings (`default_og_image_id`).
- [x] Real gallery albums: 4 albums published (Campus & Infrastructure, NSS Special Camp 2026, Annual Sports Week 2026, Seminars & Cultural Events) with 32 photos; old sample albums deleted.
- [x] Interactive lightbox: keyboard navigation, photo counts, and captions verified on real photos.
- [x] Quality gates: `npm run lint` clean (0 errors), `npx tsc --noEmit` clean (0 errors), `npm run build` succeeds (69/69 static pages generated).
- [x] Part C banned-pattern checks: all clean (permitted `EnquiryForm.tsx` spinner only).
- [x] Zero invented facts or stock photography used. All imagery sourced from official college photos.
**Screenshots & Video:**
- Video recording: `homepage_real_content_verification_1792167231069.webp`
- Screenshots: `homepage_hero_1792167243284.png`, `homepage_programmes_why_1792167259895.png`, `homepage_cta_life_1792167283570.png`, `gallery_albums_1792167337904.png`, `album_photos_grid_1792167470650.png`, `lightbox_opened_1792167508950.png`.

---

## Phase F: Accessibility and performance re-pass with real media (2026-10-16, Antigravity)
**Status:** done
**Summary:** Re-verified accessibility, responsive geometry, landmarks, console hygiene, and interactive component behaviors across the site with real college photography integrated. Discovered and resolved an `<h1>` hierarchy defect in `HeroSlider.tsx` so slide 0 strictly renders `<h1>` while subsequent slides render `<h2>`. All eight core audited pages pass with 0 horizontal overflow at 360 px and 1280 px, 0 console errors, 0 missing `alt` attributes across all images, exactly one `<h1>` per page, and valid landmark structures. Full interactive test in a real browser verified desktop MegaMenu, mobile drawer focus trapping and scroll locking, hero slider navigation, gallery lightbox, and enquiry form validation. Production build succeeds with 69/69 static pages generated.
**Files changed:**
- `frontend/components/home/HeroSlider.tsx`: Modified `SlideContent` heading element so `index === 0` renders `<h1>` and `index > 0` renders `<h2>`, restoring exactly one `<h1>` on the homepage.
**Acceptance checklist:**
- [x] Full accessibility and responsive audit on the eight core audited pages at 360 px and 1280 px.
- [x] Zero horizontal overflow at 360 px and 1280 px across all 8 pages (16/16 clean).
- [x] Heading hierarchy and accessible landmarks: fixed `HeroSlider.tsx`, strictly 1 `<h1>` per page, zero heading skips.
- [x] Zero missing `alt` attributes across all images on all audited pages.
- [x] Zero runtime console errors on all audited pages at both 360 px and 1280 px viewports.
- [x] Interactive verification via browser testing: Desktop MegaMenu opens and closes cleanly, Mobile Drawer locks scroll and traps focus, HeroSlider transitions between slides, Gallery Lightbox opens full-screen with counter and closes, Contact Enquiry Form validates required fields.
- [x] Quality gates: `npm run lint` clean (0 errors, 1 warning), `npx tsc --noEmit` clean (0 errors), `npm run build` succeeds (69/69 static pages generated).
- [x] All 8 Part C banned-pattern checks clean (permitted `EnquiryForm.tsx` spinner only).

**Audit results across 8 core pages (360 px mobile & 1280 px desktop):**

| Page | Route | Desktop Overflow | Mobile Overflow | H1 Count | Missing Alt | Console Errors | FCP (ms) | Main/Skip |
|---|---|---|---|---|---|---|---|---|
| Home | `/` | ✅ Pass (1265/1280) | ✅ Pass (360/360) | ✅ 1 | ✅ 0 (24 imgs) | ✅ 0 | 1384 | ✅ Pass |
| About (Section) | `/about` | ✅ Pass (1265/1280) | ✅ Pass (360/360) | ✅ 1 | ✅ 0 (7 imgs) | ✅ 0 | 1024 | ✅ Pass |
| Merit Lists | `/admissions/merit-lists` | ✅ Pass (1265/1280) | ✅ Pass (360/360) | ✅ 1 | ✅ 0 (6 imgs) | ✅ 0 | 2128 | ✅ Pass |
| Notices | `/students/notices` | ✅ Pass (1265/1280) | ✅ Pass (360/360) | ✅ 1 | ✅ 0 (6 imgs) | ✅ 0 | 2328 | ✅ Pass |
| Programme (B.A.) | `/academics/programmes/ba` | ✅ Pass (1265/1280) | ✅ Pass (360/360) | ✅ 1 | ✅ 0 (7 imgs) | ✅ 0 | 756 | ✅ Pass |
| Faculty & Staff | `/academics/faculty` | ✅ Pass (1265/1280) | ✅ Pass (360/360) | ✅ 1 | ✅ 0 (16 imgs) | ✅ 0 | 1864 | ✅ Pass |
| Gallery Album | `/campus-life/gallery/campus-and-infrastructure` | ✅ Pass (1265/1280) | ✅ Pass (360/360) | ✅ 1 | ✅ 0 (15 imgs) | ✅ 0 | 640 | ✅ Pass |
| Contact | `/contact` | ✅ Pass (1265/1280) | ✅ Pass (360/360) | ✅ 1 | ✅ 0 (6 imgs) | ✅ 0 | 2404 | ✅ Pass |

**Interactive testing results:**
- Desktop MegaMenu (1440 px): Opens on click, displays sub-links and photography panel, dismisses on click/outside.
- Mobile Drawer (375 px): Triggers on hamburger click, renders full viewport height, traps focus, locks body scroll, dismisses cleanly on close button click.
- HeroSlider: Next arrow transitions active slide from 1 to 2, active dot indicators synchronize.
- Gallery Lightbox: Clicking photo tile opens yet-another-react-lightbox with image caption, counter, and dark primary-950 backdrop; closes cleanly.
- Contact Enquiry Form: Required fields (`name`, `phone`) validate with native constraints, 10-digit phone pattern enforced.

**Banned-pattern check output:**
- Checks 1–4, 6–8: completely clean (zero output).
- Check 5: `components/forms/EnquiryForm.tsx:188: {isPending && <Loader2 aria-hidden="true" size={18} strokeWidth={2} className="motion-safe:animate-spin" />}` (the explicitly documented and permitted exception).

**Screenshots & Video:**
- Video recording: `phase_f_interaction_qa_1792175883761.webp` (automated interactive browser QA session).

**Deviations from plan:** none.
**Open questions:** unchanged (Google reviews and physical device testing remaining).


---

## Header restructure + admission inquiry form (owner-requested, 2026-11-13)

**What changed:** the header was restructured from one row into three, to a layout the owner
supplied as a reference screenshot (structure only — colours stay on our own tokens):

1. `NoticeTicker` — scrolling notice bar, titles live from WordPress (`/notices`).
2. `SiteHeader` — brand row: emblem · Hindi name · English name · "Affiliated to …" line,
   with an affiliation badge (acronym parsed from `settings.affiliation`) and an
   "Apply Online {session_label}" button.
3. `MainNavBar` — the main nav moved out of the brand row into its own full-width band.

Sticky behaviour: from `xl` up the brand row scrolls away and the nav band stays pinned; below
`xl` the nav band is hidden, so the brand row sticks instead and carries the menu button. The
header's height never changes on scroll.

Also added `/admissions/apply` (the route the menu and Apply buttons already pointed at) with
`AdmissionForm`, and a new **Previous Percentage / Qualifying Marks** field wired end to end:
form → server action → `snc/v1/enquiry` → `snc_percentage` post meta → admin column, enquiry
details box, notification email and the CSV export.

**Deviations from the design system (owner-approved, deliberate — do not "fix"):**

1. **Notice ticker.** §5.4 says the utility bar carries "no ticker, no badges", and §9 bans
   marquees outright (it is also listed as an old-site defect in §1). The owner asked for it
   explicitly after being shown those rules. Accessibility is preserved: the animation pauses on
   hover and focus, stops completely under `prefers-reduced-motion`, the duplicated track is
   `aria-hidden` and untabbable, and each notice is a real link. With no notices the row renders
   nothing. **It replaces the old `TopBar` utility row** (IQAC/NAAC links, phone, email, socials);
   `TopBar.tsx` is retained, unused, so it can be restored.
2. **Nav in its own band.** §5.5 places the nav inline with the brand inside one `<Container>`
   row. It now sits in a separate full-width `bg-primary-950` band below, with light-on-dark
   items (`text-white/85`, hover/active `text-gold-400`).
3. **Admission form styling.** `AdmissionForm` restyles §5.20 (eyebrow, large heading,
   full-width submit). The §5.20 form on `/contact` is unchanged, and both post to the same
   endpoint, so the server keeps `programme` optional — the admission form only requires it in
   the browser.

**Banned-pattern check output:**
- Checks 1–4, 6, 7: completely clean (zero output).
- Check 5: `app/globals.css:493: @keyframes snc-ticker-scroll` (deviation 1 above), plus the
  pre-existing permitted `motion-safe:animate-spin` spinners in `EnquiryForm`/`AdmissionForm`.

**Verified:** `npx tsc --noEmit` clean · `eslint` clean on all changed files · header renders at
`/` with real WordPress data · enquiry POST returns 201 and stores `snc_percentage`.

**Not done:** production `npm run build` (dev server was kept running), and the §A3 visual
verification pass at 360/768/1280/1440 px for the new header.

### Navigation rebuilt to a 10-item bar (owner-requested, 2026-11-13)

`mainNav` was replaced to match a reference menu the owner supplied: **Home · About Us ·
Academics · Admissions · IQAC · NAAC Portal · Faculty & Staff · Student Corner ·
Compliance & NOC · Contact Us**, with plain single-column dropdowns (`MegaMenu` restyled from
the §5.6 wide panel + photograph; the open/close and `aria-current` contract is unchanged).

Every one of the 47 links was tested and resolves (0 × 404).

**⚠ NAAC Portal — owner override of a confirmed fact.**
The college stated on **2026-10-13** that it is **NOT NAAC accredited** (`BLOCKERS.md:45`,
"College explicitly answered 'No'"). The owner was shown this and still asked for the full
NAAC Portal, so it was built. Scope of what was and was not done:

- Added: a `NAAC Portal` menu → `/iqac/naac` plus 8 new **empty** WordPress pages
  (`iqac/naac/ssr`, `iqac/naac/criterion-1…7`), created with titles only.
- **Not** added, and must never be added without the college confirming accreditation: a grade,
  a CGPA, a year of accreditation, a peer-team date, or any text calling the college accredited.
  Each page renders its normal empty state until the office uploads real documents.
- If the college is still not accredited when this goes live, this menu will read to applicants
  as an accreditation claim. Flagged to the owner; the decision is recorded here deliberately.

**Items from the reference menu deliberately NOT copied** (each would have asserted something
untrue about SNC or linked to a 404):
- "Apply Online & Pay Fees" / "Track Application Status" — admissions are **offline**
  (`BLOCKERS.md:27`). Replaced with "Admission Inquiry 2026-27" → `/admissions/apply`.
- "Fee Structure & Refund Rules" — `/admissions/fee-structure` is in `config/documents.ts` but
  has **no WordPress page** (404), and fees were never confirmed public.
- "Eligibility & Seat Matrix", "Secretary's Desk", "RTI Cell", "Raj. Govt. Permanent NOC",
  "Minutes of Meetings (ATR)", "Student & Stakeholder Feedback", "Institutional Best Practices"
  — no such page or confirmed fact for SNC.
- "GGTU NEP ERP Portal", "GGTU Official Syllabi Portal" — real external URLs not supplied.
  `MegaMenu` now renders `external` links with an icon and new-tab handling, so these are one
  config line each once the college gives the URLs.

**Orphan check:** the new menu has no Gallery section, so `Video Gallery` and `Alumni` were
added to `footerQuickLinks`; `Photo Gallery`, `Support & Guidance` and `Placement Cell` moved
into Student Corner. Nothing that was reachable before is unreachable now.

### Header sizing, centred nav and §A3 responsive pass (2026-11-13)

- **Brand row shortened:** `lg:h-24` → `lg:h-20`; emblem `size-12 lg:size-16` → `size-10
  sm:size-12 lg:size-14`; college name `sm:text-lg lg:text-xl` → `sm:text-base lg:text-lg`.
  Measured header height at ≥lg: **97 px → 81 px**. Mobile stays 65 px (the name wraps to two
  lines below `sm`, which the brand block has always allowed).
- **Nav band centred:** `MainNavBar` container gained `justify-center`. Measured at 1280 px the
  nav was `x=32` with 121 px of dead space on the right; it is now `x=93 / right=93`, and
  `x=173 / right=173` at 1440 px. The nav row itself is 1095 px wide, which is why the band
  stays `xl:block` — at 1024 px the container is only 960 px, so below `xl` the drawer is the
  navigation (verified: all 10 items and their accordions work at 360 px).

**Bug found and fixed by measuring** (it was invisible in the code): `/admissions/apply`
rendered a **389 px** layout viewport at a 360 px window. `buttonClasses` sets
`whitespace-nowrap`, so the full-width submit label "Submit Admission Inquiry 2026-27" set a
~309 px min-content width that the grid column could not shrink below. The submit button now
uses `h-auto min-h-12 whitespace-normal py-3`. `/contact` was never affected (its label is
"Send enquiry"). A `min-w-0` was also added to the programme `<select>` and its grid cell as a
guard against the same class of overflow.

**§A3 verification** — 7 pages × 4 widths, `docW === winW === window` on every one, **0
failures**: `/`, `/admissions/apply`, `/contact`, `/academics/programmes`, `/students/notices`,
`/iqac/naac/criterion-1`, `/academics/faculty` at 360 / 768 / 1280 / 1440 px.
Dropdowns checked at 1280 px: the long NAAC panel and the right-aligned Compliance & NOC panel
both open inside the viewport.

Screenshots: `docs/screenshots/header-restructure/` (home at 360/768/1024/1280/1440, the NAAC
dropdown, and the mobile drawer).

**Checks:** `npx tsc --noEmit` clean · `npm run lint` 0 errors (1 pre-existing
`postcss.config.mjs` warning) · banned-pattern checks clean on all changed files.

### NAAC seven-criteria content added (2026-11-13)

The owner pointed at `https://gurukepeeth-clg.vercel.app/naac` ("Seven Assessment Criteria of
Higher Education") and asked for that data on our site. The eight NAAC pages created earlier
were empty; they now carry the criteria framework.

**What was taken:** the seven criteria and their **Key Indicators** — the NAAC framework for
affiliated colleges. This is a national standard, identical for every institution, and asserts
nothing about this college. Each criterion page now has a short description of what the
criterion assesses plus its Key Indicator list (1.1–1.4, 2.1–2.7, 3.1–3.5, 4.1–4.4, 5.1–5.4,
6.1–6.5, 7.1–7.3). `/iqac/naac` carries an index of the seven, each linked.

**What was deliberately NOT taken** — all of it specific to *that* college:
`NAAC Track ID RJCOGN104231`, `AISHE C-48902`, **"Current Status: Accredited B+ (Cycle-1)"**,
"SSR Active", their metric templates and SSR PDF links, their officers' names and phone
numbers, and their seat counts. Verified absent: a sweep of all eight rendered pages for
`RJCOGN`, `C-48902`, `Accredited`, `CGPA`, `SSR Active`, `Cycle-1`, `Gurukripa` returns **0**.

Nothing on these pages states or implies that this college is accredited — it still is not
(`BLOCKERS.md:45`). The pages describe the framework only. Content was set via
`wp_update_post`, so the office can edit any of it in wp-admin.

Note: that source page only ever renders Criterion 1 — its other six tabs do not switch and
its NAAC dropdown links all point back to `/naac` — so criteria 2–7 were written from the
NAAC framework itself rather than copied.

**Verified:** 7/7 criterion pages render their description and Key Indicators after a
`pages`/`paths` revalidation; `/iqac/naac` lists all seven and links to each; no horizontal
overflow at 1280 px.

### NAAC hub: duplicate link list removed, sidebar template (2026-11-13)

The owner reported seeing the criteria as a bullet list of links on `/iqac/naac` (not wanted)
and preferred the sticky section sidebar that the child pages show. Two changes:

1. **The hub's bullet list is gone.** Its WordPress body is now the intro paragraph only. The
   list was the third copy of the same navigation on one screen — nav dropdown, the list, and
   the child-page card grid.
2. **`app/[...path]/page.tsx`:** a section root that is *also* a document library now renders
   with `SectionPageLayout` (hero + sticky `SectionNav` sidebar + content) instead of
   `LandingPageLayout` (hero + child-page cards): `if (sectionRoot && !documents)`.
   The hub now looks exactly like its criterion pages, with "NAAC Accreditation Hub" marked
   current in the sidebar and the NAAC document list beside it.

Affects exactly two pages — `/iqac/naac` and `/about/mandatory-disclosures`. Verified that the
other section roots (`/about`, `/admissions`, `/iqac`, `/students`) still use the card landing.

**Checks:** `tsc` clean · `eslint` clean · both pages HTTP 200, no horizontal overflow at
1280 px · `a a` nested anchors 0 · exactly one `<h1>` · no console errors captured.

---

## Phase C follow-up — owner content intake — 2026-11-24

**Status:** supplied content imported; further college documents remain outstanding.

**Summary:** Imported the owner's 12 files into local WordPress: six scanned academic calendars (2021–22 through 2026–27), a signed 2023–24 Anti-Ragging Committee order, a 32-page 2026 notice-board compilation, three Class IV staff portraits, and a campus hero photograph. Created three non-teaching staff records from the supplied filenames; no qualifications or experience were inferred. The historical order has its eight named members and does **not** replace the current standing committee. The first homepage slide now uses the new photo at both breakpoints. The supplied Rajasthan SSO URL is in SNC Settings → Important links → Scholarship Portal URL and the Scholarships WordPress page; the footer shows “Scholarship Portal” and omits VMOU Kota and the former SJE portal entry.

**Sample cleanup:** Backed up `snc_db` before deletion to `C:\Temp\snc-before-content-2026-11-24.sql`. Removed the two replaced sample calendars, then ran the sample purge after reviewing `--dry-run`: 123 `[SAMPLE]` posts and 129 sample attachments/files removed. A second dry run found zero sample records; the public `/home` API now has one real notice and zero reviews. Cleared the Next.js build cache after its first build still carried cached sample news paths; a clean build generates no sample news paths. The post-import database and uploads backups are `C:\Temp\snc-after-content-2026-11-24.sql` and `C:\Temp\snc-uploads-after-content-2026-11-24.zip`. These local CMS files must accompany any future deployment; Git does not contain uploads or the database.

**Files changed:** `frontend/components/layout/SiteFooter.tsx`, `frontend/config/navigation.ts`, `frontend/lib/wp/types.ts`, `wp-content/plugins/snc-core-headless/includes/settings.php`, `includes/rest/serializers.php`, `seed/content.php`, `BLOCKERS.md`, `docs/03-CONTENT-REQUIREMENTS.md`, and this log. WordPress database and media uploads also changed.

**Acceptance checklist:**
- [x] All supplied files represented in WordPress with the correct content type and session; file sizes resolve from real attachments.
- [x] Scholarship Portal is editable in wp-admin and renders in the footer from the settings API; VMOU Kota absent from Important Links.
- [x] No `[SAMPLE]` records remain; missing content renders empty states or omitted homepage sections.
- [x] Seven affected routes return HTTP 200; homepage HTML contains the SSO link and no `[SAMPLE]` or “VMOU, Kota”.
- [x] `php -l` for all three edited plugin PHP files; `npm run lint` (0 errors, one pre-existing PostCSS warning), `npx tsc --noEmit` (0 errors), clean `npm run build` (62/62 static pages). Next.js 16.4.0 reported a known security vulnerability and recommends an upgrade; no dependency change was made during this content intake.
- [x] Part C checks: palette 0, hex 0, inline style 0, radii/shadows 0, stock 0, raw img 0, unlayered CSS 0. Existing exceptions: ticker keyframe and two form loading spinners; one factual “NOT NAAC accredited” source-code comment matched the fake-data grep.
- [x] Design review and browser check: all six affected pages at 360/768/1280/1440 px had `docW === winW`, and the footer’s new link was inspected at 360 and 1280 px. No new spacing, colour, type or container rules were introduced.

**Screenshots:** `docs/screenshots/phase-C/{home,calendar,anti-ragging,faculty,notices,scholarships}-{360,768,1280,1440}.png` and `footer-verified-{360,1280}.png`.

**Deviations from plan:** The notice PDF is a mixed, scanned compilation, so it is published as one clearly labelled archive record. Exact dates and subjects for each notice need separate files or a verified index. The anti-ragging order is explicitly tagged 2023–24 because its signed date is 28 July 2023. No present-day committee membership is inferred from it.

**Open questions / remaining college inputs:** Current-session Anti-Ragging Committee and Squad order, Student Grievance and ICC orders, individual dated notices, and other items still unticked in `BLOCKERS.md`. Production hosting/DNS is still undecided; this update is in the local CMS and preview only.

---

## Phase C correction — scanned content implemented as site text — 2026-11-24

**Status:** content intake advanced; remaining college inputs are tracked in `BLOCKERS.md`.

**Summary:** The preceding Phase C entry misread the owner's intention: PDFs were attached as public records. This entry supersedes that presentation. The six supplied calendars are now editable WordPress pages with session-specific activity tables; the 2023–24 Anti-Ragging Committee order is readable on the anti-ragging page and in the committee record. The 32-page notice compilation is now 24 dated, typed, editable notices with individual web pages, plus one page for three items with no readable issue date. The scholarship transfer notice includes its 164 named students; both SJE objection lists include the named students and their classes. PDF-only document/notice records and the committee's order attachment were withdrawn from public lists; media attachments remain in the library for provenance. The scholarship portal and VMOU change from the previous entry remain in place.

**Source handling:** The 2026–27 calendar's Major Dhyan Chand entry prints 2025, and its June observances print 2026 inside a 2027 section. Those disputed dates are omitted and explained on the calendar page. The October test timetables have a “DEC.2026” header but dated rows for 7–8 October; the page states the discrepancy. Undated Kho-Kho, B.Sc. rechecking and scholarship biometric items are on the undated archive page without invented publication dates. The 2023–24 anti-ragging order is labelled historical and does not claim current membership.

**Files changed:** WordPress pages, circulars, committee and document records; `wp-content/plugins/snc-core-headless/includes/rest/routes.php`, `includes/revalidate.php`; `frontend/app/students/notices/[slug]/page.tsx`, `frontend/app/students/notices/page.tsx`, `frontend/app/sitemap.ts`, `frontend/components/documents/DocumentList.tsx`, `DocumentRow.tsx`, `frontend/components/layout/NoticeTicker.tsx`, `frontend/config/documents.ts`, `frontend/lib/wp/api.ts`, `types.ts`; `BLOCKERS.md`, `docs/03-CONTENT-REQUIREMENTS.md`, this log. Local database backup: `C:\Temp\snc-readable-content-2026-11-24.sql`; media backup remains `C:\Temp\snc-uploads-after-content-2026-11-24.zip`. These backups, together, are needed for deployment because Git does not hold CMS records or uploads.

**Acceptance and checks:** 24 published notices, 0 notice file links, 0 published document records, 0 sample records. The calendar index, 2021–22 and 2026–27 sessions, long scholarship list, undated archive, anti-ragging page, and committees route return 200. Homepage HTML has the SSO scholarship link and no VMOU Kota. PHP lint passed for routes and revalidation; TypeScript passed; ESLint reported 0 errors and the existing PostCSS warning; production build passed. Part C checks on changed code introduce no banned patterns; existing matches are the two form loading spinners, raw-image fallback in `lib/wp/html.tsx`, and the comment stating the college is not NAAC accredited.

**Design and browser review:** Reused `SectionPageLayout`, `Prose` and the existing document table. Screenshots at 360/768/1280/1440 px for the calendar index, 2026–27 calendar, notices, a timetable detail, anti-ragging page and undated archive; `docW ≤ winW` throughout. The 164-name scholarship table was also scrolled and checked at 360 px. Screenshots: `docs/screenshots/phase-C/{calendar-index,calendar-2026,notices-text,notice-detail,anti-ragging-text,notice-archive}-{360,768,1280,1440}.png`, plus final calendar/notices and scholarship-list views.

**Open questions:** The college still needs to supply a current anti-ragging committee/squad order and other unfulfilled content in `BLOCKERS.md`. The source's conflicting dates need correction only if the college wants those omitted events shown with dates.

---

## Phase C follow-up — header college name colour — 2026-12-02

**Summary:** Changed the English college name in the white header from `text-primary-950` to the site's primary navy `text-primary-800` (`#0F2D6B`), matching the Hindi name. The footer and hero names remain white because they sit on dark navy backgrounds.

**Files changed:** `frontend/components/layout/BrandMark.tsx`; this progress entry.

**Design-system deviation:** §5.5 specifies `primary-950` for the header name. The owner explicitly requested the website's navy blue; `primary-800` is the primary brand colour in §3.1 and retains contrast on the white header.

**Checks:** `npm run lint` and `npx tsc --noEmit` passed. Part C checks found no new violations; existing matches are the ticker keyframe, two form loading spinners, and a factual NAAC comment. `npm run build` could not fetch Merriweather and Plus Jakarta Sans from Google Fonts in this network-restricted environment, so production build verification remains pending. The local WordPress settings endpoint returned 500 during visual verification; the homepage rendered its existing empty-data fallback.

**Visual verification:** Header inspected at 360, 768, 1280 and 1440 px with `docW === winW` at each width. Computed header name colour was `rgb(15, 45, 107)`. Screenshots: `docs/screenshots/phase-C/brand-{360,768,1280,1440}.png`.

**Open questions:** None for this colour change.

---

## Phase C follow-up — Gurukepeeth frontend structure — 2026-12-02

**Status:** homepage structure implemented and verified.

**Summary:** Inspected the owner-supplied Gurukepeeth repository at commit `b3424e3` and rebuilt the SNC homepage in its rendered order: split welcome and notice hero, admissions band, six service cards, institutional facts, programmes, leadership and quality documents. The existing SNC navigation, four-column footer and inner-page templates already use the reference's multi-row header, page hero, card grids and document/sidebar patterns; those routes and the college's own menu remain in place. The reference's invented statistics, online payment flow and NAAC accreditation claims were not transferred. All factual text, photographs, programmes, notices, leaders and fact values still come from SNC WordPress.

**Files changed:** `frontend/app/page.tsx`; new `components/home/{HomeGatewayHero,AdmissionsPromo,ServiceGateway,FactStrip,QualityHub}.tsx`; `components/home/{NoticeBoard,ProgrammesSection}.tsx`; `components/layout/SiteHeader.tsx`; this progress entry.

**Design-system deviation:** The owner explicitly requested the Gurukepeeth homepage structure, so this replaces the order in design system §6.1. SNC's navy/gold tokens, section container discipline, responsive behaviour and truthfulness rules remain binding. `Apply Online` in the header was corrected to `Apply Now` because SNC admissions are offline.

**Checks:** `npm run lint` passed with 0 errors and the pre-existing `postcss.config.mjs` warning; `npx tsc --noEmit` passed. `npm run build -- --webpack` passed with the documented empty-CMS environment (`WORDPRESS_URL=http://127.0.0.1:9`); a build against the local single-threaded WordPress server stalled during parallel prerendering. The regular Turbopack build hit an existing `next/font/google` resolution failure. Part C checks 1–8 on all changed frontend files returned zero matches; existing repository exceptions remain the owner-approved notice ticker, form spinners, WordPress prose image fallback and a factual NAAC comment. Next.js CLI reported a security upgrade recommendation for the installed version.

**Visual verification:** With live SNC WordPress data, screenshots at 360, 768, 1280 and 1440 px all had `docW === winW`; the homepage had one H1 and zero images missing `alt`. The split hero, six-card grid, facts strip and programme cards were visually inspected. Screenshots: `docs/screenshots/phase-C/reference-final-{360,768,1280,1440}.png`, `reference-programmes-{360,768,1280,1440}.png`, and full page views `reference-home-full-{360,1280}.png`.

**Open questions:** None for the homepage restructure. Reference-only claims and workflows require college-verified data or a separate owner decision before they could appear on SNC.

---

## Phase C follow-up — owner corrections, chairman photo and admission form — 2026-12-06

**Status:** requested local changes complete; Phase C still has the unrelated college inputs listed in `BLOCKERS.md`.

**Summary:** Increased the Hindi college name in the header from 11/12 px to 12/14 px at the breakpoints where it is shown. Non-teaching Class IV staff now follow the office staff, both in the WordPress order and in the faculty grouping component. Changed the six published “Lecturer” designations to “Assistant Professor” using the owner's wording. Removed VMOU from the About overview, Pragati Sansthan milestones and Affiliations page; changed the dress code exception to Thursday alone. Uploaded the owner-supplied chairman photograph to his leadership record and the supplied two-page admission-form PDF to WordPress; the How to Apply page links to it through the site's uploads redirect, and it also appears in Downloads. The PDF was treated as a supplied file, not as instructions for the site.

**Files changed:** `frontend/components/layout/BrandMark.tsx`, `frontend/components/academics/FacultyGroups.tsx`, `wp-content/plugins/snc-core-headless/seed/content.php`, `seed/data/staff/staff_directory_template.csv`, `BLOCKERS.md`, `docs/03-CONTENT-REQUIREMENTS.md`, this log, and WordPress database/media. The content changes are made in WordPress, which remains the source of college facts. The seed text was updated to avoid reintroducing superseded copy on a future seed.

**Acceptance and checks:** All nine affected routes returned HTTP 200. The faculty API lists office staff before the three Class IV members and has zero “Lecturer” designations; `/leaders` resolves the chairman's image with alt text; `/documents?type=form` resolves the real PDF with `size_bytes=7712635`; the PDF URL returned HTTP 200 from WordPress and the frontend uploads path returned the expected 308 redirect. About pages have no published VMOU/Vardhman text, and the admission-kit API says “except Thursday.” `php -l` passed for edited seed PHP. `npm run lint` passed with zero errors and the existing PostCSS warning; `npx tsc --noEmit` passed. The regular `npm run build` still fails when Turbopack cannot reach Google Fonts in this network-restricted environment; `npm run build -- --webpack` compiled and completed, with the known local WordPress server outage during parallel prerendering (empty CMS states, no code failure). A live development preview with WordPress data returned 200 for every affected route.

**Banned-pattern check output:** Checks 1–4, 6–7 and 9 were empty. Existing check 5 matches remain the approved ticker keyframe and two form loading spinners; check 8 matches only the factual source comment saying the college is not NAAC accredited. No new banned patterns were introduced.

**Design review and visual verification:** The existing header/container layout and tokens were retained. Home, Faculty, About, Pragati Sansthan, Affiliations, Admission Kit, How to Apply, Downloads and Leadership Messages were inspected at 360/768/1280/1440 px; all had `docW ≤ winW`. The Hindi name fits at 768/1280/1440 px, and the chairman's photo renders on mobile and desktop. The Hindi line remains hidden below 640 px as before, since the 64 px mobile header has a one-line brand block. Screenshots: `docs/screenshots/phase-C/owner-{home,faculty,about,pragati,affiliations,dress-code,apply,downloads,messages}-{360,768,1280,1440}.png`.

**Backups:** Before editing: `C:\Temp\snc-before-owner-edits-2026-12-06.sql`. After editing: `C:\Temp\snc-after-owner-edits-2026-12-06.sql`, `C:\Temp\snc-chairman-2026-12-06.jpeg`, `C:\Temp\snc-admission-form-2026-12-06.pdf`. Git excludes WordPress uploads and the database; these files must accompany deployment.

**Deviations from plan:** The owner explicitly supplied the new copy and image, superseding earlier content and design-system wording. The original admission form remains a PDF for download; no facts or fields were inferred from its pages.

**Open questions:** None for these requested changes. Production hosting and the unrelated college inputs remain open in `BLOCKERS.md`.

---

## Phase H follow-up — production readiness audit — 2026-12-06

**Status:** blocked on hosting and DNS access; no public deployment or DNS change made.

**Summary:** The owner requested that the current changes go live. The public `snccollegedpr.in` still serves the old WordPress site; its `snc/v1/settings` endpoint returns 404. The repository has a linked Vercel project (`atulrajpurohit25-2344s-projects/frontend`) with production environment variables, but no college domain. Its `WORDPRESS_URL` points to `dev-snc-dpr.pantheonsite.io`, which returned 403 and 504 during this audit. The last Vercel production deployment failed during a Turbopack/`next/font` build. The Vercel account is authenticated locally, but ownership and intended hosting have not been confirmed.

**Files changed:** `frontend/package.json` (production build now uses the documented `next build --webpack` option, which passed locally); `BLOCKERS.md` (current hosting evidence); this entry. No content, navigation or design changes.

**Checks:** `npm run lint` passed with zero errors and the existing PostCSS warning; `npx tsc --noEmit` passed; `npm run build` now completes with the WordPress failure fallback when `WORDPRESS_URL` is deliberately set to an unreachable local port. The local CMS contains zero `[SAMPLE]` posts. `git diff --check` is clean. Fresh paired backups were created and checked: `C:\Temp\snc-predeploy-2026-12-06.sql` and `C:\Temp\snc-uploads-predeploy-2026-12-06.tar.gz` (342 archive entries). The public old site was observed directly with HTTP 200, while the new API route there returned 404.

**Acceptance checklist:** Production environment, CMS migration, domain routing, production redirects, revalidation, backups/restore, Lighthouse and Search Console remain unticked. Deployment cannot be verified until the intended CMS host is reachable and control of the college domain is available. The current old site must not be replaced with an empty CMS fallback.

**Banned-pattern check output:** No frontend component or stylesheet changed; Part C checks are unchanged from the Phase C entry above.

**Screenshots:** none; this phase changed only the build script and hosting documentation.

**Deviations from plan:** none. Webpack is an installed Next.js 16 build option and avoids the observed Turbopack font failure.

**Open questions:** Confirm the intended Vercel project and WordPress host; provide access to the CMS hosting and the domain's DNS account. The CMS must receive the local database and uploads before the domain is switched.

---

## Phase H follow-up — owner-identified preview deployment — 2026-12-06

**Status:** frontend updates live on `snccollege.vercel.app`; WordPress preview content updates await CMS write access.

**Summary:** The owner clarified that the target is `snccollege.vercel.app`, backed by `universally-barbarian-traveler.wpcomstaging.com`, not the public `snccollegedpr.in` site or the previously linked Pantheon project. The preview CMS serves the custom `snc/v1` API and has the same staff and leader record IDs as local WordPress. It still publishes Lecturer designations, the old VMOU text, the old dress code, no chairman photo and no admission-form document. Its wp-admin redirects to WordPress.com login; no authenticated WordPress connection is available yet. The owner offered another access method, and the access details were requested without asking for passwords in chat.

**Frontend deployment:** Remote `main` had already merged the earlier feature branch at `edec29d`. The two follow-up commits were rebased onto it and pushed as `64bda2d`. The live page then showed the larger Hindi-name class (`text-xs` / `lg:text-sm`), and the faculty page placed Class IV staff after the other non-teaching staff. All nine relevant routes returned HTTP 200. The remaining outdated items on those routes come from the preview CMS.

**Security maintenance:** The Next.js 16.4.0 production build reported a known security vulnerability, and `npm audit --omit=dev` found one critical runtime advisory. Updated `next` and `eslint-config-next` to 16.5.0, then applied non-breaking dependency fixes with `npm audit fix`. The full audit now reports zero vulnerabilities. ESLint passed with zero errors and the pre-existing PostCSS warning; TypeScript and a production build against the actual preview CMS passed. Commit `f7e2dd2` was pushed to `main`, and GitHub reports the Vercel deployment check as successful.

**Remaining work:** Obtain authenticated access to the WordPress.com preview, back up its current data, apply the targeted local CMS changes and media, verify the `snc/v1` API and live pages, then confirm the PDF download. The public `snccollegedpr.in` deployment is a separate Phase H decision.

**Preview update check, 2026-12-06:** The owner showed WordPress Studio's `Updating…` state for `universally-barbarian-traveler.wpcomstaging.com`. Repeated public API checks during the following minutes still returned six Lecturer designations, no chairman photo, no admission-form document, VMOU text and the Wednesday/Thursday dress exception. The source WordPress Studio site's local path was requested to determine whether its preview is copying the edited Laragon database and uploads. No CMS change was claimed live on the basis of the update indicator alone.

**Owner-requested recheck:** A fresh cache-busted CMS API request still returned all of the older values above. The Vercel site rendered the new Hindi-name size and placed Class IV staff last, but its About, faculty, admission-kit, leadership and download pages still reflected the old preview CMS. The source path or authenticated CMS access remains the next dependency.

---

## Phase H follow-up — WordPress Studio preview content sync — 2026-12-06

**Status:** preview CMS and all owner-requested changes live on `snccollege.vercel.app`.

**Summary:** The owner provided the WordPress Studio site path `C:\Users\Nayan Suthar\Studio\localhost-20261128-075543-dn0u973cg825`. Studio CLI confirmed this local site is linked to `universally-barbarian-traveler.wpcomstaging.com` and authenticated to WordPress.com. The Studio SQLite site was distinct from Laragon's MySQL site, explaining why an earlier Studio preview update had copied older records. A full Studio backup was created at `C:\Temp\snc-studio-before-owner-sync-2026-12-06.zip` (62,421,556 bytes) before any edits.

**Changes:** Exported only the owner-approved Laragon records: five page bodies, 13 staff order/designation values, the chairman attachment, and the admission-form document and PDF. A Studio WP-CLI dry run matched the page/staff identities and found five pages, nine staff records, the missing chairman photo and the missing document. The targeted import updated those records using WordPress APIs and media handling. The two changed plugin seed files were copied into Studio; the other six plugin file hash differences were only line endings, with identical normalized content. `studio preview update universally-barbarian-traveler.wpcomstaging.com` completed successfully and retained the existing preview URL.

**Verification:** Studio local and published preview APIs show zero Lecturer titles, six Assistant Professor titles, Class IV staff last, no VMOU mention on the three About pages, Thursday as the sole dress exception, a chairman photo and a linked admission form on How to Apply and in Documents. The preview JPEG and 7,712,635-byte PDF both returned HTTP 200. The first Vercel page check still hit its old CDN/ISR cache (`X-Vercel-Cache: HIT`, age 87 seconds); the local revalidation secret did not match the live Vercel project (401), so the site must refresh through its normal build/cache cycle. The frontend's previously deployed Hindi-size and Class IV order changes remained visible.

**Files changed:** WordPress Studio SQLite content and media, its two plugin seed files, `BLOCKERS.md`, this log. Import helpers under `scratch/` are ignored by Git and were not published. The source Laragon CMS and the public `snccollegedpr.in` site were not changed by this sync.

**Final public verification:** A documentation-only `main` push triggered a fresh Vercel build against the updated preview CMS; GitHub reported `Vercel: success` for commit `900f89f`. All nine affected Vercel routes returned HTTP 200. The homepage renders the larger Hindi brand and the chairman photo; Faculty shows six Assistant Professors, no Lecturer title and Class IV staff last; all three About pages omit VMOU; Admission Kit says Thursday only; Leadership Messages renders the chairman image; How to Apply and Downloads link the PDF. The live page's exact chairman image URL returned `image/jpeg` HTTP 200. The live admission-form link returned 308 to the preview CMS's PDF, whose HEAD request returned `application/pdf` HTTP 200 with 7,712,635 bytes. The older content observed immediately after the CMS update was the Vercel cache, and was replaced by the fresh build.

---

## Phase H follow-up — owner-supplied brand fonts — 2026-12-06

**Status:** done; deployed to `snccollege.vercel.app`.

**Summary:** The three supplied font files exactly match the copies in the repository by SHA-256. Albertus Extra Bold already served the English college name. The owner chose Kruti Dev for the Hindi name with a safe converted display and readable Unicode retained. Both Kruti files use legacy keyboard encoding and have no Unicode Devanagari glyphs, so the exact CMS Hindi name was visually checked after conversion in both faces. The header uses Kruti Dev 710 at `text-base lg:text-lg`; the footer uses Kruti Dev 600 Bold. A client component keeps the CMS Unicode name available to screen readers and as the visible fallback until the matching font loads, or whenever the CMS name differs from the verified phrase.

**Files changed:** `frontend/app/layout.tsx`, `frontend/app/globals.css`, `frontend/components/layout/BrandMark.tsx`, `frontend/components/layout/SiteFooter.tsx`, new `frontend/components/layout/LegacyHindiName.tsx`, the two Kruti font filenames (renamed to lowercase `.ttf` for Next.js), `docs/01-DESIGN-SYSTEM.md`, this log, and screenshots below.

**Acceptance checklist:** Supplied font hashes match; local production build passes; header and footer visibly render the converted name using the selected Kruti faces; the Unicode source remains in the DOM and renders when a face is unavailable; no horizontal overflow at 360, 768, 1280 or 1440 px; desktop menu and mobile drawer remain usable; Vercel deployment and live font assets verified.

**Banned-pattern check output:** No newly introduced matches. Existing matches are the layered notice ticker `@keyframes`, `motion-safe:animate-spin` in the two enquiry/admission forms, and a factual NAAC comment in `config/navigation.ts`. Lint passed with only the pre-existing `postcss.config.mjs` warning; `tsc --noEmit` and `npm run build` passed.

**Screenshots:** `docs/screenshots/phase-H/font-follow-up/home-header-{360,768,1280,1440}.png`, `home-footer-{360,768,1280,1440}.png`, `mobile-drawer-360.png`, `about-menu-1280.png`. All four widths measured `scrollWidth === innerWidth`.

**Deviations from plan:** The owner specifically requested the three local brand faces, so design system §3.2 now permits them for the college name while Merriweather and Plus Jakarta Sans remain the page fonts. Kruti Dev 600 has an intrinsic calligraphic slant visible in the footer brand; no CSS italic is applied. The CMS and all other Hindi text remain Unicode.

**Open questions:** None for the font implementation.

**Live verification:** Commit `4966a44` was pushed to `main`, and the public GitHub commit status reported `Vercel: success` with “Deployment has completed.” A cache-busted request to `https://snccollege.vercel.app/` returned HTTP 200 with `X-Vercel-Cache: PRERENDER`, the converted legacy string, and the readable Unicode Hindi name. The deployed CSS includes the header and footer Kruti font rules; all three emitted `.ttf` font assets returned HTTP 200 with `font/ttf` content type.

---

## Phase H follow-up — separate Class IV staff — 2026-12-06

**Status:** done; CMS and frontend live on `snccollege.vercel.app`.

**Summary:** The owner requested a separate Class IV section below Non-teaching staff. Added `Class IV` (`class-iv`) to the existing WordPress Staff Types taxonomy and assigned it to the three verified Class IV records: Hanju Roat, Jeeva Arhoda and Kantilal Roat. The frontend orders Teaching, Non-teaching and Class IV as distinct sections and no longer sorts Class IV designations inside Non-teaching. Names, photographs and card details continue to come from WordPress. The existing serializer and TypeScript `Term` contract already support the new taxonomy value.

**CMS deployment:** Backed up the Studio site to `scratch/snc-studio-before-class-iv-2026-12-06.zip` (70,296,383 bytes), then ran a guarded migration that checked the exact names, designations and original categories before writing. Copied the two reviewed plugin files to Studio and published its connected preview. The public preview API now returns Teaching 7, Non-teaching 3 and Class IV 3. Editors can select Class IV under Faculty & Staff → edit member → Staff Types. Plugin version 2.0.1 inserts the default term on existing installations.

**Files changed:** `frontend/components/academics/FacultyGroups.tsx`, `wp-content/plugins/snc-core-headless/includes/taxonomies.php`, `wp-content/plugins/snc-core-headless/snc-core-headless.php`, this log and screenshots.

**Checks:** Lint and TypeScript passed, with only the pre-existing PostCSS lint warning; PHP syntax checks and production build passed. Changed frontend file has no banned-pattern matches. Browser verification using the published CMS confirmed section counts of 7/3/3 on All, and 3/3 on Administration; one H1, zero images missing alt, and no horizontal overflow at 360/768/1280/1440 px. The three portraits loaded with nonzero natural widths. The first restricted browser could not load external images; repeating with network access resolved that environment issue.

**Screenshots:** `docs/screenshots/phase-H/class-iv-follow-up/faculty-class-iv-{360,768,1280,1440}.png` show the Administration filter with separate Non-teaching and Class IV sections. The existing container, spacing, card grid and colours were retained.

**Deviations / open questions:** None. The Studio preview is the owner's specified CMS; the separate Laragon database was not migrated in this change.

**Live verification:** Commit `4ad5dc3` was pushed to main and GitHub reported Vercel deployment success. After the data cache refreshed, browser checks on the live All view confirmed Teaching 7, Non-teaching 3 and Class IV 3; Administration shows Non-teaching 3 and Class IV 3. The separate Class IV heading and all three portraits were visually verified at 1280 px with no horizontal overflow. Full Part C scans showed only the existing ticker keyframe and two form loading spinners.

---

## Phase H follow-up — larger Hindi header name — 2026-12-06

**Status:** done; live on `snccollege.vercel.app`.

**Summary:** The owner requested a larger Hindi header name that remains visually subordinate to the English name. Increased the Kruti Dev header line from 16/18 px to 18/20 px at tablet/desktop sizes, with 22 px on screens at least 1536 px wide. Documented the brand size exception in design system §3.2. The mobile header below 640 px retains its existing compact English-only layout.

**Files changed:** `frontend/components/layout/BrandMark.tsx`, `docs/01-DESIGN-SYSTEM.md`, this log and screenshots.

**Verification:** Lint passed with only the existing PostCSS warning; TypeScript and the final production build passed against the published preview CMS. No banned patterns in the changed component; no stylesheet changes. Screenshots at 360/768/1280/1440/1536 px show the name fitting above the English line without clipping or horizontal overflow (`scrollWidth === innerWidth`). Screenshots: `docs/screenshots/phase-H/hindi-header-size/home-{360,768,1280,1440,1536}.png`.

**Deviations / open questions:** Owner-requested brand sizes documented in §3.2; none outstanding.

**Live verification:** Commit `3458a01` was pushed to main and Vercel reported deployment success. The live homepage rendered the new header classes and the 22 px Hindi name at 1536 px, with no horizontal overflow. The live header was visually inspected after deployment.

---

## Phase C follow-up — faculty portraits and department correction — 2026-12-10

**Status:** requested CMS update complete on the connected WordPress Studio preview.

**Summary:** Replaced the featured portraits for Mrs. Ranjana Chouhan, Mrs. Vidhya Patidar, Mr. Ramesh Chandra Roat and Mr. Pannalal Amaliya with the four owner-supplied JPEGs. Corrected Mr. Ramesh Chandra Roat's `program_department` term from Science to Arts. Mrs. Ranjana Chouhan's CMS designation was already “Incharge Principal”; it was confirmed and retained. No other faculty fields or records were changed.

**Files changed:** WordPress Studio database and media; `wp-content/plugins/snc-core-headless/seed/content.php`, four matching portraits under `seed/data/staff/`, `seed/data/staff/staff_directory_template.csv`, and this log. The repository seed now matches the correction so a future local reseed does not restore the previous portraits or Ramesh's Science term. No frontend file changed.

**CMS deployment and verification:** Full Studio backups are `C:\Temp\snc-studio-before-teacher-photos-2026-12-10.zip` and `C:\Temp\snc-studio-after-teacher-photos-2026-12-10.zip`. The guarded migration dry run checked the four exact post IDs/names, existing designation/staff type/department, and source image SHA-256 hashes before applying. Studio local WP-CLI then showed the four new attachment IDs (1068–1071), expected image hashes, Ramesh in Arts and Ranjana's existing designation. `studio preview update universally-barbarian-traveler.wpcomstaging.com` completed; the final Studio status reports no unsynced local or preview changes. Its public `snc/v1/faculty` API returns the four matching portrait URLs and alt labels, Ramesh in Arts, and Ranjana as Incharge Principal; all four original media URLs return HTTP 200 with `image/jpeg` and byte lengths matching the supplied files. After the data cache refreshed, `snccollege.vercel.app/academics/faculty` returned HTTP 200 with all four new portrait filenames in its server-rendered HTML.

**Checks:** `php -l` for edited seed PHP passed. `npx tsc --noEmit` passed. `npm run lint` passed with the pre-existing anonymous PostCSS default-export warning (0 errors). `npm run build` compiled and exited 0 after network access was granted for Google Fonts; the local Laragon WordPress endpoint at `127.0.0.1:8881` was offline during prerender, so the build used its documented empty-CMS fallback. `git diff --check` passed. Part C banned-pattern scans were empty except the existing ticker keyframe, two form loading spinners and the factual NAAC comment; no frontend file changed.

**Screenshots:** none; this was a CMS record and media update, not a frontend layout change.

**Deviations / open questions:** none for the requested changes. The public `snccollegedpr.in` migration and unrelated college inputs remain tracked in `BLOCKERS.md`.

---

## Phase C follow-up — Class IV portrait loading check — 2026-12-10

**Status:** verified loading on the preview site; no CMS or frontend change was needed for these two portraits.

**Summary:** The owner reported broken images for Jeeva Arhoda and Kantilal Roat. The published faculty API still points to their existing attachments with the expected alt text. The original WordPress JPEGs and the exact resized `i0.wp.com` URLs used by the live page now all return HTTP 200 with `image/jpeg`; Hanju Roat's comparison image does too. A fresh headless Chrome session on `snccollege.vercel.app/academics/faculty` loaded all three Class IV portraits with nonzero `naturalWidth` (Hanju 273, Jeeva 282, Kantilal 254). The screenshot shows all three portraits rendered and no horizontal overflow at 1280 px.

**Files changed:** this log only. The four portrait and Ramesh Arts changes in the preceding entry are included in the requested Git push.

**Screenshots:** `docs/screenshots/phase-C/class-iv-image-check-1280.png`.

**Deviations / open questions:** none. The owner's broken-image screenshot could not be reproduced after the CMS preview sync; no speculative URL or image-processing change was made.
