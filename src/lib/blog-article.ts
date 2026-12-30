// Prepares a stored blog post for the shared post page: one h2 per page (SEO_AUDIT_RULES.md), ids for
// the contents list, safe links and pictures, and the place for the infographic.

const INDIA_CODE_DEEP_LINK = /https?:\/\/(?:www\.)?indiacode\.nic\.in\/(?:handle\/[^\s"'<>]+|bitstream\/[^\s"'<>]+|show-data[^\s"'<>]*|\?[^\s"'<>]+)/gi;

/** India Code's deep links time out, so they are replaced with the ministry's site. */
export const liveSource = (address: string) => address.replace(INDIA_CODE_DEEP_LINK, "https://legislative.gov.in/");

// Two stored posts use these colours in their own text. Tailwind only keeps classes it finds in the code: bg-[#F4EFE6]/80 bg-neutral-100

const plainText = (html: string) =>
  html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

/** Takes the "Popular Searches" lists out of the text. The page shows them in a box of their own. */
function takeSearches(html: string) {
  const searches: string[] = [];
  const text = html.replace(
    /(<div[^>]*>\s*)?<h3[^>]*>\s*Popular Searches[^<]*<\/h3>\s*<ul[^>]*>([\s\S]*?)<\/ul>(\s*<\/div>)?/gi,
    (_, open = "", items: string, close = "") => {
      searches.push(...(items.match(/<li[^>]*>[\s\S]*?<\/li>/gi) || []).map(plainText).filter(Boolean));
      return open && close ? "" : open + close; // half a pair belongs to the text around it
    },
  );
  return { text, searches: [...new Set(searches)] };
}

export function prepareArticle(raw: string, safeImage: (address: string) => string) {
  const { text, searches } = takeSearches(raw);
  const sections: { id: string; title: string }[] = [];
  const used = new Set<string>();
  // Main sections are h2 in the editor. Half of the older posts are stored with one h2 and h3 for
  // the other sections, and a few mark those h3 with a class.
  const h3IsSection = (text.match(/<h2\b|wd-article-section-h3/gi) || []).length < 3;

  let html = text.replace(/<h([1-3])\b([^>]*)>([\s\S]*?)<\/h\1>/gi, (heading, level: string, attrs: string, inner: string) => {
    if (level === "3" && !h3IsSection && !/wd-article-section-h3/.test(attrs)) return heading.replace(/^<h3/i, "<h3 data-sub");
    let label = plainText(inner);
    let content = inner;
    if (level !== "3" && label.length > 68) {
      label = label.slice(0, 66).replace(/\s+\S*$/, "").replace(/[.,;:\-–—]+$/, "");
      content = label.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    }
    if (!label) return "";
    const base = label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "section";
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    const tag = sections.length === 0 ? "h2" : "h3";
    sections.push({ id, title: label });
    return `<${tag} id="${id}"${attrs.replace(/\s*\bid=["'][^"']*["']/i, "")}>${content}</${tag}>`;
  });

  // No smaller heading may come before the first h2
  const firstH2 = html.search(/<h2\b/i);
  if (firstH2 > 0) {
    html = html.slice(0, firstH2).replace(/<h[34]\b[^>]*>([\s\S]*?)<\/h[34]>/gi, "<p><strong>$1</strong></p>") + html.slice(firstH2);
  }

  html = liveSource(html)
    .replace(/<table\b/gi, '<div class="blog-table"><table')
    .replace(/<\/table>/gi, "</table></div>")
    .replace(/<img\b([^>]*?)\/?>/gi, (_, attrs: string) => {
      const next = attrs
        .replace(/\bsrc=(["'])(\/images\/[^"'\s>]+)\1/i, (_src, quote: string, address: string) => `src=${quote}${safeImage(address)}${quote}`)
        .replace(/\balt=(["'])([\s\S]*?)\1/i, (_alt, quote: string, words: string) => `alt=${quote}${words.slice(0, 85).trim()}${quote}`);
      // Sizes keep the page from jumping while pictures load
      return `<img${next}${/\bwidth\s*=/i.test(next) ? "" : ' width="1200"'}${/\bheight\s*=/i.test(next) ? "" : ' height="675"'}${/\bloading\s*=/i.test(next) ? "" : ' loading="lazy"'}>`;
    })
    // Links in older posts to pages that have moved
    .replace(/\/services?\/muslim-will-wasiyat\b/gi, "/templates/muslim-will-wasiyat-format-india")
    .replace(/\/blogs\/stridhan-property-rights-married-woman-india\b/gi, "/blogs/hindu-woman-property-rights-stridhan-will")
    .replace(/\/blogs\/is-will-registration-mandatory-in-india-registration-charges-process-and-documents-2027\b/gi, "/blogs/is-will-registration-mandatory-in-india");

  // The infographic and the enquiry box go before the section nearest the middle that is not inside a box
  let split = html.length;
  const middle = Math.floor(sections.length / 2);
  const byDistance = sections.map((_, n) => n).slice(1).sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle));
  for (const n of byDistance) {
    const at = html.lastIndexOf("<h", html.indexOf(` id="${sections[n].id}"`));
    const before = html.slice(0, at);
    if ((before.match(/<div\b/gi) || []).length === (before.match(/<\/div>/gi) || []).length) {
      split = at;
      break;
    }
  }

  return { html: { first: html.slice(0, split), second: html.slice(split) }, sections, searches };
}
