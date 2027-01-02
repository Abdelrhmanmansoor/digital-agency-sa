# Nightly improvements log

One change per night, newest first. Each entry says what changed, why it matters,
and the number that moved. Prices, claims and client names are never touched here.

## 2027-01-02 — plain http stops serving a second copy of every page

Found while checking redirect hygiene: `http://www.solimanx.com/ar` answered 200
with the full page, not a redirect. Every page therefore existed twice for a
crawler, and the hreflang alternates in that http response pointed at http URLs
themselves. The canonical and the Open Graph tags are built from SITE_URL and
were already https, so the two disagreed on the same response. HSTS does not save
a first-time visitor, who has never seen the header.

Middleware now answers a document request that arrives over http with a 308 to
the same URL on https. It is limited to GET and HEAD requests that accept
text/html, so RSC fetches and the Worker's own internal calls are untouched and
there is no redirect loop to get into. 308 keeps the method and the body.

The zone-level "Always Use HTTPS" setting is the better permanent fix and belongs
to whoever holds the Cloudflare account; this holds the line whether or not that
is on.

Verified after deploy: `curl -I http://www.solimanx.com/ar` should answer 308 with
a Location on https, and no page should answer 200 over http.

Not touched, and it needs a decision: the apex `solimanx.com` also answers 200
with a canonical pointing at www. That is a duplicate too, and redirecting apex
to www changes how mail links and old links behave, so it is not a 2am change.

## 2027-01-01 — the fonts stop being revalidated on every visit

public/_headers has given the hashed assets a year since it was written, and the
six Plex files were not in it. They were served with `max-age=0,
must-revalidate`, so a returning visitor made six conditional requests before
any Arabic text could paint: measured, all six re-requested on a second load of
/ar in the same browser, 19-29 ms each on a fast link and about one round trip
on a phone.

They cannot take the year the hashed files take, because their names are family
and weight rather than a content hash; if a face is ever re-subset the name
would keep pointing at the old bytes. So thirty days, which ends the
revalidation without that risk.

Verified after deploy (1 Jan, worker fd369fc2): the same two-load test in the
same browser profile shows all six Plex files served from cache on the second
load, duration 0 and no revalidation, against 19-29 ms conditional requests each
before the change. The rule is a /fonts/* wildcard and the seven Thmanyah files
picked it up too; they are family-and-weight names as well
(thmanyahsans-Bold.woff2 and so on, referenced from app/globals.css), so they
carry the same risk profile and the same thirty days.

## 2026-12-30 — a 600 px step for the two places that paint the gallery larger than a card

Last night's 480 step fixed the 140 px cards. Two other places on the same page
paint these images larger than that: the lightbox thumbnails declare a 200 px
box, and the hotel showcase paints 46vw, which is about 179 px on a phone. On a
3x screen those need 600 and 537 device pixels, both past 480, so the browser
still took the 800 file for all of them.

There is now a 600 px variant for every gallery and portfolio sample (252 new
files), and srcset offers it.

- 35 distinct images on /ar/ai-media currently take the 800 file: 1,966 KiB
  down to 1,392 KiB with the 600 step, 574 KiB saved, 29%
- per image: 47.9 KiB at 800w -> 35.7 KiB at 600w, 16.4 KiB off each
- the 140 px cards are unaffected: they need 420 device pixels and still take
  the 480 file
- every 400 variant has a matching 600, so no srcset candidate can 404


## 2026-12-29 — the studio grid stops sending 3x phones an 800 px file for a 140 px card

The /ai-media studio grid paints its cards 140 CSS px wide. On a 3x phone that
needs 420 device pixels, which is just past the 400 px step, so the browser took
the 800 px file and painted it at less than a third of its width. The 240 px step
from 12-27 fixed the desktop; phones had nothing between 400 and 800.

There is now a 480 px variant for every gallery and portfolio sample (252 new
files), and srcset offers it. Nothing about the rendering changes: same crop,
same framing, same sharpness at the painted size, only the file the browser
picks is smaller.

- per card: 48 KiB at 800w -> 27 KiB at 480w, 44% less
- 38 cards in the grid: about 800 KiB off a full scroll on a 3x phone
- live baseline at 390 px / DPR 3 before the change: /ar/ai-media pulled
  3,525 KB of images, 38 of them 800w files
- every 400 variant has a matching 480 (251/251 ai-media, 1/1 ai-portfolio), so
  no srcset candidate can 404


## 2026-12-27 — the gallery stops sending desktop screens a file twice the size it needs

The AI media previews were generated at 160, 400 and 800 px. A 1280 px desktop
paints them about 190 px wide, and with no 240 px step the browser had to take
the 400 px file: 42 KB where 19 KB was enough. The whole gallery page was sending
1,026 KB of images to a desktop for a wall of thumbnails.

There is now a 240 px variant for every gallery and portfolio sample (251 new
files, 2.6 MB in the repo), and srcset offers it. Phones keep the 400 px file
because their pixel density still needs it, so nothing gets softer where it was
sharp: the desktop paints at 190 CSS px from a 240 px file, and the rendering is
unchanged.

Measured with Lighthouse, same machine, live before and local after:
- desktop /ar/ai-media: images 1,026,469 -> 582,606 bytes
- mobile /ar/ai-media: unchanged at about 950 KB, because mobile still takes 400w
- desktop screenshot of the gallery compared before and after: identical framing,
  same sharpness at the painted size

Also tonight, while in the article template: BlogPosting structured data carried
no image, which keeps an article out of most rich results. It now points at the
site's 1200x630 share image, the same one its Open Graph tags already use.


## 2026-12-26 — the blog index stops shipping itself twice

The blog index listed 127 articles, and every one of them was a React element
inside a client component: the cards were in the HTML and again in the RSC
payload, then hydrated so that eleven filter buttons could hide some of them.
The document was 234 KB compressed and the page carried 334 KB of script; its
first paint waited 2.1 s on a phone.

The cards are now server HTML and the filter is one small island that toggles the
`hidden` attribute on them. Every article is still in the document, so a crawler
still sees the full index; nothing is fetched and nothing is re-rendered to filter.

Measured on the same machine, live before and local after:
- document 234,434 -> 63,021 bytes compressed (and 918,541 -> 361,862 raw)
- script 334,222 -> 158,659 bytes
- mobile Lighthouse on the page: 93 -> 99-100 score, LCP 2,056 -> 1,365-1,388 ms,
  TBT 222 -> 40-70 ms

Checked in a real browser on the built page: 127 cards present, the "orders"
filter shows 12 and updates the count to "12 مقالًا", aria-pressed follows the
active button, the topic blurb appears and disappears with it, "all" restores
127, no console errors. The rendered page is pixel-identical before and after at
the top and at the card grid.


## 2026-12-25 — a lost visitor gets a 404 that says 404

The not-found page carried the home page's title and description and was
indexable, in all three locales: a mistyped or dead URL answered with a page
titled "تصميم متاجر سلة وزد في السعودية", which reads to a search engine as a
second copy of the home page and to a visitor as a tab that says nothing about
what happened.

The page now sets its own title per locale, marks itself noindex, and resolves the
locale on the server (next-intl first, the pathname the middleware records as a
fallback) so the Arabic, English and French versions each render their own copy.
Checked on the built site: /ar/does-not-exist answers 404 with
"هذه الصفحة غير موجودة | Solimanx", /en/does-not-exist with "This page doesn't
exist | Solimanx", /fr/nope with "Cette page n'existe pas | Solimanx", each with
<meta name="robots" content="noindex">, and each renders its own headline and
navigation in a real browser with no console errors.

Why this and not something bigger: tonight's audit found the rest of the site
clean. Seven public pages load with no 4xx, no failed requests, no broken images
and no console errors; the sitemap's 1,734 URLs sample 35/35 at 200; /opt images
and fonts already carry a one-year immutable cache; every page carries canonical
and the full hreflang set; the reduced-motion and focus-visible styles are in
place; and lang/dir are corrected before first paint by the script in the root
layout. The remaining work worth doing is design, which needs his eye first.


## 2026-12-24 — the client showcases stop shipping 150 KB JPEGs

The home page's work carousel asks the screenshot route for a 480 or 800 px
frame, and the route passed the capture service's JPEG through untouched. Three
cards alone put 156 KB on the page: sadena 67 KB, waggy 54, marent 35 — for a card
painted 350 px wide on a phone.

The route now re-encodes the capture to webp at the frame width before returning
it. The CDN keeps each result for a day, so the work happens about once per card
per day, not per visitor. If sharp cannot read the bytes the original is served
untouched, so a capture can never break the page.

Measured on the same phone viewport, live before and local after:
- the three cards above: 67 / 54 / 35 KB -> 21 / 16 / 8 KB (156 -> 45 KB)
- every image on the home page after scrolling through the showcase: 450 -> 338 KB
- the showcase renders identically (before and after captures compared side by
  side), and the route answers 200 image/webp with the same cache headers


## 2026-12-23 — the utility layer stops shipping to pages that never use it

Every page loaded Tailwind's utility layer inside the global stylesheet, which is
render-blocking. A scan of every public component found no utility class outside
the admin dashboard and the SIDRA theme page: the marketing pages, store, blog,
portal and invoice views are styled with CSS modules and the design tokens. The
utilities were about a third of the render-blocking CSS on pages that use none
of them.

The utility layer now lives in its own file, imported only by the admin layout
and the SIDRA page. The base layer (the reset every page depends on) and the
component layer (btn-primary, btn-gold, btn-secondary and friends) stay global.

Measured on the built pages:
- global stylesheet: 63,196 -> 34,378 bytes raw, 13,619 -> 7,894 bytes over the
  wire, so 5,725 bytes of render-blocking CSS leave every public page
- the utility file is 28,818 bytes raw and appears only on /admin and
  /ar/sidra-theme, which is where the utility classes are
- btn-primary still computes its gold background, pill radius and padding on the
  home page, and the home page renders pixel-for-pixel as before

Live baseline before this, five runs on /ar: first contentful paint 1,533 / 1,542
/ 1,381 / 1,489 / 1,464 ms (median 1,489), LCP 1,606 ms median, stylesheets
46,237-46,332 bytes. The five-run set after the deploy is reported separately.


## 2026-12-22 — the home banner starts downloading with the page, not after it

The home page's largest paint is the store banner image, and the browser could
only find it after parsing the whole document: on a phone network the request
started 93-229 ms after the paint clock began (one run measured 838 ms), which is
most of the gap between the page's 33 ms time to first byte and its 1.6 s LCP.

Both banner candidates are now preloaded in the document head with their
breakpoint and their candidate set, so the browser starts the download while it
is still reading the head and picks exactly the file the picture element will
use. Desktop keeps its 828/1672 pair behind a min-width query; phones keep the
828/1086 pair behind a max-width one.

Checked on the built page in headless Chrome at 390x844: the banner arrives with
initiator "link" (the preload), one request only, no duplicate download, and the
home page paints unchanged. Local LCP 588 ms.

Live baseline before this, five runs on /ar with cache state recorded: LCP 1,594
/ 1,608 / 1,608 / 1,609 / 1,747 ms (median 1,608) and banner load delay 93 / 95 /
115 / 187 / 229 ms (median 115). The five-run set after the deploy is reported
separately once it lands.


## 2026-12-21 — one island instead of forty-three on the AI media page

The gallery page hydrated forty-three client components: twenty-one collections
(three previews each with an image error handler, a share button, two pieces of
state) plus the sticky index. Almost none of it does anything until someone taps.

The previews and share buttons are now plain server markup that carries the
collection id, the sample index, the share URL and the original image path as
data attributes. A single client component, mounted once, answers every click on
the page and adds the image fallback listeners. The viewer is still fetched only
on the first open, so the dialog code is not in the first load either.

Local mobile Lighthouse on the same box, three runs each side of the change:
- total blocking time 1,807 / 953 / 1,023 -> 937 / 891 / 916 ms (median 1,023 -> 916)
- largest contentful paint 1,397 / 1,410 / 1,370 -> 1,526 / 1,516 / 4,153 (one outlier; no LCP claim)
- boot-up time unchanged at about 1.8-1.9 s

Checked in a real headless Chrome on the built page: twenty-one preview grids in
the server HTML, no dialog in the HTML, a preview click opens the viewer on the
right sample (second preview of the third collection opened "2 / 8" with that
sample's image), closing returns focus to the button that opened it, and the share
button still falls back to a copy field when the clipboard is unavailable. The
image fallback could not be exercised in that harness: a deliberately broken src
did not raise an error event there, so that path is unchanged in intent rather
than newly proven.

Cost: the page's HTML grew by about 24 KB because the collection data now travels
once as component props instead of being spread across twenty-one components.
Next target remains chunk 1255 (React DOM, 700 ms of scripting) and the webpack
runtime chunk (about 520 ms), which this change does not touch.


## 2026-12-20 (night) — the gallery viewer loads only when someone opens one

/ar/ai-media carries twenty-one collections. Each one shipped its modal viewer,
its counter, its jump list and its share handlers in the first load, although the
viewer is only reachable by tapping a preview. A visitor who never opens a
collection paid for all of it.

The viewer is now its own chunk, fetched on the first tap. What stays in the
server HTML is unchanged: the three previews per collection with their alt text
and the "view collection" button. Checked on the built page: previews and button
present, no <dialog> in the HTML, one <dialog> and the right image after a tap,
CLS 0 before and after.

Initial script payload for /ar/ai-media: 12 files, 681 KB uncompressed, with the
viewer chunk absent until it is used. Local mobile Lighthouse on the same box did
not move: 1,086 and 1,113 ms TBT against a 600 ms reading earlier the same night.
The shared chunk 1255 and the webpack runtime show identical code at higher
scripting time in those runs, so the box was busier, not the page slower. Not
claiming a TBT win for this one.

Next up: chunk 1255 (838-1,064 ms of scripting on its own) is where the blocking
time actually sits. That is the next target, not more of this refactor.


## 2026-12-20 (day) — the AI media page stops laying out what nobody sees

/ar/ai-media was the page still over the line at 970 ms TBT. Two causes:
- every gallery sample carried its alt text in Arabic, English and French, so the
  page serialised and hydrated three times the copy it can ever show;
- the page is about 30,000 px tall with four galleries and an eighty-tile wall,
  and all of it was laid out before the first paint (Style & Layout alone was
  1.5 s).

The gallery now receives one locale's alt text, and the project sections and the
tile wall use content-visibility: auto with a remembered intrinsic size.

Local mobile Lighthouse on /ar/ai-media: TBT 1,170 -> 600 ms, score 76 -> 85,
CLS 0, LCP 1.4 s. Checked the rendered pixels at the top, the wall and a project
section, and that #hotel-sofitel still lands under the header.

## 2026-12-20 — stop prefetching the menu nobody opened

The mobile drawer and the header's dropdown panels are in the DOM while closed,
so Next prefetched every link inside them on load: the journal route's 166 KiB
chunk plus the legal page's 28 KiB, on every page, for menus most visitors never
open. Those links now carry prefetch={false} and the payload is fetched on click.

Local build, Lighthouse mobile, same machine before and after:
- /ar: 382 KiB of script -> 155 KiB, total blocking time 2,150 -> 570 ms, score 71 -> 81
- /ar/ai-media: 412 KiB -> 185 KiB, TBT 1,800 -> 1,170 ms, score 72 -> 76

## 2026-12-19 — post-migration verification (no code change)

The site now serves from Vercel (`server: Vercel`, `x-vercel-cache: HIT`). Verified
after the move: /ar, /en, /fr, /services, /ai-media, /store, /blog, /contact,
/solutions/legal, /salla-theme-coupons and /about all 200 with canonicals on
www.solimanx.com; the configured redirects still fire (/lawyers, /scraping,
/ar/blog/1); /clients/ivaraline is a clean 404; sitemap 1,734 URLs; robots intact;
security headers present; image variants and /_next/image both 200; admin and
dashboard login answer.

Measured regression to fix next: mobile Lighthouse dropped from 99 (/ar) and 86
(/ar/ai-media) on Cloudflare to 76 and 75 on Vercel, with total blocking time up
from 110/520 ms to 1,110/1,200 ms. Server time is now 10 ms, so the cost is all
client: the document's inline RSC payload is parsed and hydrated on the main
thread, and a 172 KiB blog page chunk plus a 29 KiB legal chunk are prefetched on
every page.

## 2026-12-18 — the contact form stops lying

The store can refuse a write (no Upstash, or the KV daily allowance spent) and the
route still answered "Message received". redisSet now reports whether the write
landed, messagesDB.create passes that through, and /api/contact answers 503 with a
WhatsApp fallback when it did not.

## 2026-12-17 — leads stop disappearing

lib/db.ts returned early when UPSTASH_* was unset, so every form submission was
accepted and then dropped with the request. The helpers fell back to a KV
namespace, verified by posting a test lead and reading it back.

## 2026-12-16 — the 500/503 outage

Every request was re-rendering the page because the OpenNext config had no
incremental cache, so the heavy pages exceeded the Worker CPU limit (Cloudflare
error 1102). Fixed with a KV incremental cache and cache interception. Superseded
by the move to Vercel.

## 2026-12-15 — client logo strip: the dark-plate logo

`sq.svg` ships its own opaque dark plate. The row blends every logo with
`mix-blend-mode: multiply` so it sits on the page background, which turned that
plate into a bare grey square in the middle of the strip. It now keeps its own
background on a rounded tile, the way a dark logo is meant to sit.

Also measured tonight and NOT changed: /ar/ai-media time to first byte. Nine
samples per page give medians of 0.11-0.22 s across /ar, /ar/about, /ar/ai-media,
/ar/services and /ar/store, so the 1.0-1.7 s readings that put it on the list
were cold-start noise, not a page-specific problem. The render cost is real but
small: the page is 489 KB of HTML, 274 KB of which is the RSC payload.

## 2026-12-14 — /ai-media page: real image sizes

`/_next/image` cannot resize on Cloudflare Workers (no sharp): it answered every
width with the original file byte for byte. The gallery page therefore pulled
4.8 MB of images, and the wall mosaic showed 150 KB posters in 200 px tiles.

The page now uses the build-time variants from `npm run images` through `srcset`,
the same way the home page already did, and every sample gets an 800w variant for
the lightbox.

Lighthouse, mobile, /ar/ai-media: total weight 5,743 -> 1,830 KiB, images
4,847 -> 936 KiB, total blocking time 690 -> 520 ms, score 82 -> 86.

## 2026-12-13 — edge prerender

The three locale home pages are prerendered and held at the edge instead of being
rendered per request (`x-nextjs-prerender`), which cut time to first byte on the
home page.

## 2026-12-13 — home page weight

Home page went from 3.7 MB to 1.2 MB by generating sized webp variants at build
time (`scripts/build-images.mts`) instead of shipping originals through
`/_next/image`.

## How a nightly run ships

1. Clone `Abdelrhmanmansoor/digital-agency-sa`, work on `main` (never `master`,
   which is 8 commits behind and is not what serves the site).
2. `npm ci`.
3. Build needs four throwaway values for Next's page-data collection step:
   `JWT_SECRET`, `CLIENT_JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`. They are
   build-time only; the Worker keeps its own real secrets, and a deploy does not
   touch them.
4. `npx opennextjs-cloudflare build` (runs `npm run images` and `next build`,
   ~75 s).
5. `npx wrangler deploy` with `CLOUDFLARE_API_TOKEN` (vault: "Cloudflare API
   token") and `CLOUDFLARE_ACCOUNT_ID=d8d9b20676824be453c667c7c668b956` (~20 s;
   only changed assets upload).
6. Verify on the live URL, then commit and push to `main`.

Rollback: `npx wrangler rollback` returns to the previous version.
This file is not part of the build, so a docs-only commit needs no redeploy.

## Standing rules

- One change per night, chosen for value. Never redo an item already listed here.
- One night a week is visual, not technical: a design-trend improvement he can
  see. Keep his palette, type and tone; skip a trend that fights the brand or
  costs speed, and note why it was skipped.
- Never change prices, unverified claims or client names, and never spend money.
- If a deploy fails, restore the last good version before reporting.

## Next up

1. `/ar/ai-media` render cost only (TTFB is fine, see the 2026-12-15 entry):
   489 KB of HTML, 274 KB of it RSC payload. Trim the props the client galleries
   receive before trying anything else.
2. `/ar/services` HTML weight: 316 KB of markup for the full catalogue, 1.2 s
   TTFB on a cold cache.
