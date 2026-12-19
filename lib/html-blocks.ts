/* ── تقسيم نص المقال إلى كتل ─────────────────────────────────────────────────
   محرر المقال يجب أن يحفظ ما لم يمسّه كما هو حرفيًا. لذلك لا نعيد بناء النص
   كله من DOM (الذي يعيد ترتيب الخصائص والمسافات)، بل نفصل المستند إلى
   [فراغ][كتلة][فراغ][كتلة]… ثم نعيد تركيبه بنفس الفراغات. الكتلة التي لم
   تُعدَّل يبقى نصها الأصلي كما دخل، والكتلة التي عُدِّلت وحدها هي التي تُعاد
   كتابتها من المتصفح. */

const VOID_TAGS = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta",
  "param", "source", "track", "wbr",
]);

const TAG = /^<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^>"'])*?)(\/?)>/;

export interface HtmlDocument {
  /** ما بين الكتل: مسافات وأسطر ونصوص حرة، تُحفظ حرفيًا. gaps.length = blocks.length + 1 */
  gaps: string[];
  /** كل كتلة: عنصر واحد على المستوى الأعلى أو نص حر. */
  blocks: string[];
}

/** نهاية عنصر يبدأ عند from: نتبع الوسوم حتى يعود العمق إلى الصفر. */
function elementEnd(html: string, from: number): number {
  let index = from;
  let depth = 0;
  while (index < html.length) {
    if (html.startsWith("<!--", index)) {
      const end = html.indexOf("-->", index);
      index = end === -1 ? html.length : end + 3;
      continue;
    }
    const match = TAG.exec(html.slice(index));
    if (!match) {
      index += 1;
      continue;
    }
    const closing = match[1] === "/";
    const name = match[2].toLowerCase();
    const selfClosing = match[4] === "/" || VOID_TAGS.has(name);
    index += match[0].length;
    if (closing) {
      depth -= 1;
      if (depth <= 0) return index;
      continue;
    }
    if (!selfClosing) depth += 1;
    else if (depth === 0) return index;
  }
  return html.length;
}

/** يقسّم المستند إلى كتل من المستوى الأعلى مع الحفاظ على كل بايت. */
export function splitHtml(html: string): HtmlDocument {
  const gaps: string[] = [];
  const blocks: string[] = [];
  let cursor = 0;
  let gapStart = 0;

  while (cursor < html.length) {
    if (html.startsWith("<!--", cursor)) {
      const end = html.indexOf("-->", cursor);
      cursor = end === -1 ? html.length : end + 3;
      continue;
    }
    const match = TAG.exec(html.slice(cursor));
    if (!match) {
      cursor += 1;
      continue;
    }
    if (match[1] === "/") {
      /* وسم إغلاق بلا فتح عند هذا المستوى: نتجاوزه كنص. */
      cursor += match[0].length;
      continue;
    }
    gaps.push(html.slice(gapStart, cursor));
    const end = elementEnd(html, cursor);
    blocks.push(html.slice(cursor, end));
    cursor = end;
    gapStart = end;
  }
  gaps.push(html.slice(gapStart));
  return { gaps, blocks };
}

/** يعيد تركيب المستند: نفس الفراغات، ونفس الكتل إلا ما استُبدل. */
export function joinHtml(doc: HtmlDocument, replacements: Record<number, string> = {}): string {
  let out = "";
  for (let i = 0; i < doc.blocks.length; i += 1) {
    out += doc.gaps[i] ?? "";
    out += replacements[i] ?? doc.blocks[i];
  }
  out += doc.gaps[doc.blocks.length] ?? "";
  return out;
}
