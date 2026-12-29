/* ═══════════════════════════════════════════════════════════════════════════
   RESPONSIVE IMAGE VARIANTS

   The site runs on Cloudflare Workers, where Next's own image optimizer has no
   sharp to resize with: /_next/image returns the original file byte for byte at
   every requested width. That turned a 56px thumbnail into a 724x1288 webp and
   put 2.8 MB of images on the home page.

   So the resizing happens here instead, at build time, and the components ask
   for the generated files directly with srcset (see lib/responsive.ts).

   Where the list comes from: the same homeFeed() the home page renders, plus
   every literal image path in app/, components/ and lib/. Nothing hand-kept.

   Run it with `npm run images`. Idempotent: a variant older than its source is
   rebuilt, everything else is left alone.
═══════════════════════════════════════════════════════════════════════════ */

import { readdirSync, readFileSync, statSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { homeFeed } from "../lib/ai-portfolio";
import { AI_PROJECTS } from "../lib/ai-media-samples";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = join(ROOT, "public");
const OUT = join(PUBLIC, "opt");

/* Widths per folder: the CSS display width times the densest screen we care
   about. Strip chips render at 56px, wheel cards at 180px, category cards at
   280px, the mobile hero fills a 412px phone at up to 3x. */
const PLAN: Record<string, { widths: number[]; quality: number }> = {
  /* The /ai-media gallery shows these from a 140px card up to a 750px
     lightbox, so 800w is the largest size actually painted. */
  "ai-media": { widths: [160, 240, 400, 480, 600, 800], quality: 72 },
  "ai-portfolio": { widths: [160, 240, 400, 480, 600, 800], quality: 72 },
  categories: { widths: [280, 560], quality: 72 },
  hero: { widths: [828], quality: 78 },
  "": { widths: [208], quality: 90 }, // files at the root of public/
};

const SCAN_DIRS = ["app", "components", "lib"];
const SCAN_EXT = new Set([".ts", ".tsx", ".css"]);

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (SCAN_EXT.has(extname(entry.name))) out.push(full);
  }
  return out;
}

/* Every image the app can render: what the home feed builds, plus literal
   "/folder/name.ext" strings and the root logo. */
function referencedImages(): string[] {
  const found = new Set<string>();

  const feed = homeFeed("ar");
  for (const item of feed.wheel) found.add(item.poster);
  for (const group of feed.groups) if (group.items[0]) found.add(group.items[0].poster);

  /* The gallery builds its paths with aiImage("name"), so the file name is a
     bare string with no /ai-media/ path for the scan below to catch. Take the
     samples from the data itself rather than from a second hand-kept list. */
  for (const project of AI_PROJECTS) {
    for (const sample of project.samples) found.add(`ai-media/${sample.file}.webp`);
  }

  const literal = /\/(ai-media|ai-portfolio|categories|hero)\/([a-z0-9-]+\.(?:webp|png|jpe?g))/gi;
  const rootLogo = /["']\/(logo-ink\.png)["']/gi;
  for (const file of SCAN_DIRS.flatMap((d) => walk(join(ROOT, d)))) {
    const text = readFileSync(file, "utf8");
    for (const m of text.matchAll(literal)) found.add(`${m[1]}/${m[2]}`);
    for (const m of text.matchAll(/aiImage\("([a-z0-9-]+)"\)/g)) found.add(`ai-media/${m[1]}.webp`);
    for (const m of text.matchAll(rootLogo)) found.add(m[1]);
  }

  return [...found].map((p) => p.replace(/^\//, "")).sort();
}

async function main() {
  const args = process.argv.slice(2).filter((a) => !a.startsWith("-"));
  const targets = args.length ? args : referencedImages();
  let made = 0;
  let bytes = 0;
  let skipped = 0;
  let missing = 0;

  for (const rel of targets) {
    const source = join(PUBLIC, rel);
    if (!existsSync(source)) {
      missing++;
      continue;
    }
    const folder = dirname(rel) === "." ? "" : dirname(rel);
    const { widths, quality } = PLAN[folder] ?? PLAN[""];
    const stem = rel.slice(0, -extname(rel).length);
    const sourceTime = statSync(source).mtimeMs;

    for (const width of widths) {
      const dest = join(OUT, `${stem}-${width}.webp`);
      if (existsSync(dest) && statSync(dest).mtimeMs >= sourceTime) {
        skipped++;
        continue;
      }
      mkdirSync(dirname(dest), { recursive: true });
      const info = await sharp(source)
        .resize({ width, withoutEnlargement: true })
        .webp({ quality, effort: 5 })
        .toFile(dest);
      made++;
      bytes += info.size;
    }
  }

  console.log(
    `build-images: ${targets.length} sources (${missing} missing), ${made} variants written (${(bytes / 1024).toFixed(0)} KiB), ${skipped} already current`
  );
}

main().catch((err) => {
  console.error("build-images failed:", err);
  process.exit(1);
});
