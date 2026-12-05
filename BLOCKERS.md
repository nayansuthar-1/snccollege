# BLOCKERS — what the website is waiting for

**Last checked:** 6 December 2026

Everything below is work that **cannot be done by the development team**. It needs a fact, a
file, a photograph or a decision from someone else. The engineering is finished and verified;
these items are what stand between the current build and launch.

The college-facing version of the content list, written in plain language for the office, is
`docs/COLLEGE-CONTENT-REQUEST.md`. This file is the internal tracker — tick items here as
they arrive.

**The rule that governs all of it:** nothing on this list may be filled in with a plausible
guess. A missing fact leaves an empty space on the website, which is correct and safe. An
invented fact is published as if the college had said it. See
`.agents/rules/10-never-invent-content.md`.

---

## P1 — Blocks launch

### A. College office

- [x] ~~**Office working hours**~~ — **Supplied 2026-10-13:** "10:00 AM to 5:00 PM". Set in settings; rendered on contact page.
- [x] ~~**Current admission session label**~~ — **Supplied 2026-10-13:** `2026-27` (college stated 2026-2027). Set in settings.
- [x] ~~**Is admission currently open?**~~ — **Confirmed open 2026-10-13:** "Admissions remain open as long as university exam forms are being filled out". Enabled in settings (`admission_open = true`).
- [x] ~~**Online application link**~~ — **Confirmed offline admission 2026-10-13:** Admissions are conducted offline at the college. Apply Now buttons route to `/admissions/apply` (How to Apply + offline procedure + enquiry form).
- [x] ~~**Google Maps location pin**~~ — **Supplied 2026-10-13:** `https://maps.app.goo.gl/eZWSeZ9FuYLEdKv76`. Set in `map_link`; footer and contact page now link "Get directions". (Embed iframe URL was left blank; contact aside renders office hours and direct directions link cleanly).
- [x] ~~**5–10 recent notices with exact dates and subjects**~~ — The supplied 32-page compilation was transcribed into 24 dated, filterable text notices and an additional page for three items whose issue dates were not readable. The compilation PDF is no longer a public notice record. New notices after October 2026 must still be supplied by the college.
- [ ] **Committee orders with member lists** — Anti-Ragging Committee and Squad (with
      convener contact numbers), Student Grievance Redressal Cell, Internal Complaints
      Committee (ICC / Women Cell). The 11 committees exist on the site by name only; no
      current-session member orders have been supplied. A signed Anti-Ragging Committee order
      for **2023–24** was supplied on 2026-11-24 and published as a historical record with its
      eight named members; it does not verify the current committee or squad.
- [ ] **Which session each committee belongs to** (e.g. 2026-27). None of the 11 is taggedw
      with a session today. *(Note: Solved on backend via standing committee fallback — untagged
      statutory committees now remain permanently visible across all sessions with a "Standing"
      badge, so tagging any committee no longer hides the rest).*

### B. Principal and management

- [ ] **Principal's full name**, qualifications and photograph. The leadership message is
      currently published under the title "The Principal" because the name is not known.
- [ ] **Principal's message text** (150–300 words).
- [x] ~~**Chairman's photograph.**~~ **Supplied 2026-12-06:** the owner's photograph of Mr. Prashant Choubisa is uploaded to WordPress and shown in his leadership message.
- [x] ~~**NAAC status**~~ — **Confirmed NOT accredited 2026-10-13:** College explicitly answered "No"
      to accreditation. Settles all prior questions; no NAAC grade or false accreditation claim
      is published anywhere, perfectly adhering to `.agents/rules/10-never-invent-content.md`.
- [x] ~~**Staff directory**~~ — **Supplied 2026-10-14:** 10 staff members (7 teaching, 3 non-teaching) across Arts, Science, and Administration, with official designations, qualifications, experience, and passport-style photographs. Imported into WordPress `faculty_staff` CPT with featured images and taxonomies; editable in wp-admin under Faculty & Staff; rendered dynamically on `/academics/faculty`.
- [x] ~~**GGTU affiliation letter number**~~ — **Supplied 2026-10-13:** `F/GGTU/Affiliation/2025/1992`.
      Recorded in settings and displayed on programme cards and affiliations pages.

### C. Media / IT coordinator

- [x] ~~**Confirm the Instagram and YouTube accounts are the college's own.**~~ **Resolved 2026-10-13:**
      College provided official handle `instagram.com/snc_college_dpr` (replaces parent trust
      account) and confirmed `youtube.com/@pragatiandsnccollege` ("yes"). Facebook (`/SNCsimalwara`)
      remains verified.
- [x] ~~**3–5 homepage banner photographs**~~ — **Supplied 2026-10-16:** 5 rich homepage slides created and published (Campus Front Building, Chemistry Science Lab, Lecture Classroom, NSS Community Service, and Annual Sports Week) with 1920×720 desktop banners and 1080×1350 mobile banners (all ≤ 250 KB).
- [x] ~~**The "About SNC" homepage photograph.**~~ — **Supplied 2026-10-16:** Real campus photo uploaded and linked in `snc_settings` (`about_image_id`).
- [x] ~~**The admission banner background photograph.**~~ — **Supplied 2026-10-16:** College main gate campus photo uploaded and linked in `snc_settings` (`cta_image_id`).
- [x] ~~**Exactly five photographs for the "Life @ SNC" homepage grid.**~~ — **Supplied 2026-10-16:** 5 real campus life photos actively populate the homepage bento grid with descriptive alt labels.
- [ ] **A transparent SVG of the college emblem.** The bundled 638 px PNG is slightly soft at
      the size the homepage uses it.
- [x] ~~**A default sharing image**, 1200 × 630.~~ — **Generated 2026-10-16:** 1200×630 campus front photo uploaded and linked in `snc_settings` (`default_og_image_id`).

> **Stock photography is banned outright**, including as a temporary stand-in. A photograph
> presented as the college's own when it is not is the same error as an invented fact.

---

## P2 — Needed shortly after launch

- [ ] Recent merit lists and waiting lists as PDFs (B.A. and B.Sc., by category).
- [x] ~~Academic calendar 2026–27 (PDF).~~ **Supplied 2026-11-24:** the 2026–27 calendar and five earlier sessions (2021–22 through 2025–26) were uploaded to WordPress.
- [ ] GGTU syllabus copies for B.A. and B.Sc. (PDFs).
- [ ] Previous years' university question papers.
- [ ] Names of the scholarship schemes the college accepts.
- [ ] Faculty portrait photographs, if not supplied with the staff directory above.
- [ ] Photographs for the mega-menu panels and page hero backgrounds.

## P3 — Nice to have

- [ ] Blank student forms — transfer certificate, character certificate, bonafide
      certificate, railway concession. **The admission form was supplied 2026-12-06** and is available on the How to Apply page and in Downloads.
- [x] ~~**5–10 photographs each for recent events (sports week, NSS camp, cultural day, science exhibition).**~~ — **Supplied 2026-10-16:** 32 verified event photos imported across 4 published albums: NSS Special Camp 2026 (8 photos), Annual Sports Week 2026 (9 photos), Campus & Infrastructure (9 photos), and Seminars & Cultural Events (6 photos). Old sample albums deleted. Live on `/campus-life/gallery` with interactive lightbox.

---

## Google reviews

The homepage reviews section is built and working, and stays hidden until real data arrives.
It currently holds four `[SAMPLE]` placeholders that exist only for local testing.

- [ ] The **star rating** and **total review count** from the college's Google Business
      profile.
- [ ] The **link to the Google listing**.
- [ ] **3–4 reviews**, each with the reviewer's name exactly as Google shows it, the full text
      unedited, the star rating, the date and the permalink to that review.
- [ ] **Owner decision:** enter reviews by hand (as built), or pull them from the Google
      Places API? The API needs a billed Google Cloud key, returns at most five reviews, and
      requires Google attribution plus a link to the original. Adding that dependency needs
      the owner's approval.

**No review, score or review count may ever be written into the code, the seed or the
settings as a placeholder.**

---

## Owner decisions

- [x] ~~**Should the development team initialise git and commit each phase?**~~ **Done
      2026-10-12** — pushed to `https://github.com/nayansuthar-1/snccollege.git`. Note that the
      repository is **not a backup**: it excludes WordPress core, `wp-config.php` and
      `wp-content/uploads/`, so a restore also needs a database dump and the uploads folder.
- [ ] **Hosting for the website** (Next.js) — confirm that the linked Vercel project
      `atulrajpurohit25-2344s-projects/frontend` is the intended production host. It has
      previous deployments, but no college domain attached. **Preview clarified 2026-12-06:**
      the owner means `snccollege.vercel.app`, which is a different Vercel project. A push to
      `main` deployed the frontend changes there; the locally authenticated Vercel account
      cannot inspect that project.
- [ ] **Hosting for the CMS** (WordPress). The plan assumes `cms.snccollegedpr.in` unless the
      owner says otherwise. The linked Vercel project's current `WORDPRESS_URL` points to
      `dev-snc-dpr.pantheonsite.io`, which returned 403/504 on 2026-12-06. The public
      `snccollegedpr.in` WordPress host does not serve the `snc/v1` API (404). The owner's
      actual preview CMS is `universally-barbarian-traveler.wpcomstaging.com`; its public
      `snc/v1` API works. **Preview access resolved 2026-12-06:** WordPress Studio CLI is
      authenticated and its linked local site was updated from Laragon; the existing preview
      was refreshed and its API now serves the owner-approved content and media. This does not
      settle the CMS host for the future public `snccollegedpr.in` launch.
- [ ] **DNS access** for `snccollegedpr.in`, to point the domain at the new hosting. The
      domain still serves the old site as of 2026-12-06.
- [x] ~~**wp-admin login for the development team**~~ **Done 2026-10-12** — Admin session
      established locally via WP auth cookies; all 12 wp-admin screenshots captured and
      embedded in `docs/CMS-HANDOVER-GUIDE.md` (`docs/screenshots/staff-guide/`).
- [ ] **Contact details for the runbook** — the development team, both hosting providers, the
      domain registrar, and the college staff member responsible for the website. These are
      deliberately blank in `docs/OPERATIONS-RUNBOOK.md` §11; a wrong number there sends
      someone to the wrong place during an outage.
- [ ] **Name the staff member to be trained** on the CMS, and arrange a time.
- [ ] **Final sign-off** that the site is ready to go live.

---

## Needs a real device — cannot be done headlessly

Everything here was verified in headless Chrome at 360 / 768 / 1280 / 1440 px with zero
overflow, zero console errors and a clean accessibility pass. These remain:

- [ ] Chrome, Firefox, Safari on iOS and Samsung Internet on Android.
- [ ] On a real iPhone: the mobile action bar, `env(safe-area-inset-bottom)`, and that the
      footer is not hidden behind the bar.
- [ ] The mobile drawer on a real device — focus trap, scroll lock, and that it is not
      clipped. *(It is portalled to `<body>` on purpose. Do not "fix" that.)*
- [ ] Devanagari rendering on Windows, Android and iOS. It uses system font fallbacks, so it
      genuinely looks different on each.
- [ ] Forms on mobile keyboards, and `tel:` and WhatsApp links on a real phone.

---

## Must be verified on production, not locally

- [ ] All 34 legacy redirects from design system §7.3. *(Verified locally on 2026-10-12:
      every one redirects with and without a trailing slash, and every destination returns
      200. Re-check after DNS.)*
- [ ] `/wp-content/uploads/:path*` still resolves, so PDF links printed on paper and shared
      on WhatsApp keep working. *(Verified locally 2026-10-12.)*
- [ ] End-to-end revalidation: edit in wp-admin, confirm the change appears on the live site.
      *(Verified locally 2026-10-12, including that `/api/revalidate` returns 401 without the
      secret, 401 with a wrong one, and 405 on GET.)*
- [ ] The CMS serves `X-Robots-Tag: noindex`. *(Verified locally 2026-10-12; the WordPress
      front end also redirects to the site, and `/wp/v2/users` and the custom post types both
      return 404.)*
- [ ] `autologin.php`, `auto-login-link.txt` and `setup_wp.php` absent from the server.
      *(Absent from the repository as of 2026-10-12.)*
- [ ] Database and uploads backups scheduled, **and a restore actually tested**.
- [ ] Lighthouse re-run on production with real content. The known miss is LCP at 2.9–3.1 s
      against a 2.5 s budget, measured locally with no CDN; measure again on real hosting
      before changing anything.
- [ ] Sitemap submitted to Google Search Console.

---

## Already settled — do not re-ask

| Question | Answer | When |
|---|---|---|
| Founder's name spelling | **Prashant Choubisa** (one `s`) | 2026-10-10 |
| AISHE code | **C-60759** (verified from college) | 2026-10-13 |
| NAAC accreditation | **Not accredited** (college explicitly confirmed "No") | 2026-10-13 |
| GGTU affiliation letter | **F/GGTU/Affiliation/2025/1992** | 2026-10-13 |
| Office working hours | **10:00 AM to 5:00 PM** | 2026-10-13 |
| Admission session & status | **2026-27**, admissions **OPEN**; application mode is offline | 2026-10-13 |
| Google Maps pin | `https://maps.app.goo.gl/eZWSeZ9FuYLEdKv76` | 2026-10-13 |
| Instagram handle | `instagram.com/snc_college_dpr` | 2026-10-13 |
| YouTube channel | `youtube.com/@pragatiandsnccollege` (verified) | 2026-10-13 |
| Programmes offered | **B.A. and B.Sc. only.** M.A., B.Com, BCA and M.Sc. on legacy pages are inactive | 2026-10-10 |
| College motto | **तमसो मा ज्योतिर्गमय.** "Vidya Vinayen Shobhate" is superseded | 2026-10-10 |
| Header button | Stays **Apply Now**; Contact Us stays the 8th nav item | 2026-10-10 |
| `/academics` | Left unlinked; Courses points at `/academics/programmes` | 2026-10-10 |
| `/news` breadcrumbs | Stay under the Gallery menu | 2026-10-10 |
| Contact details, address, WhatsApp, Facebook | Verified and live | 2026-10-09 |
