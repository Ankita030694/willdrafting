import { cache } from "react";
import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ObjectId } from "mongodb";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BlogInlineLeadCta from "@/components/BlogInlineLeadCta";
import BlogPost from "@/components/blog/BlogPost";
import CompanyProfile from "@/components/blog/CompanyProfile";
import { liveSource, prepareArticle } from "@/lib/blog-article";
import { blogImagesCol, blogsCol } from "@/lib/db/collections";
import type { BlogDoc } from "@/lib/db/types";
import {
  canonicalizeBlogSlug,
  getBlogSlugLookupCandidates,
  BLOG_TITLE_OVERRIDES,
  BLOG_META_TITLE_OVERRIDES,
  BLOG_H1_OVERRIDES,
  BLOG_DESCRIPTION_OVERRIDES,
} from "@/lib/blogSlugs";
import {
  DELHI_MUTATION_SLUG,
  DELHI_MUTATION_SHORT_VERSION,
  DELHI_MUTATION_ACTION_STEPS,
  DELHI_MUTATION_FAQS,
  DELHI_MUTATION_REFERENCES,
  DELHI_MUTATION_CONTENT_HTML,
  DELHI_MUTATION_FALLBACK_DOC,
} from "@/data/delhiMutationBlogData";

// Caching for this page is set in ../layout.tsx (static, refreshed on publish and
// once a day). Do not add `dynamic = "force-dynamic"` here.
export const dynamicParams = true;

// No posts are listed here on purpose: a slug without its own folder is built the
// first time it is requested and then cached like the rest.
export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return [];
}

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

const PUBLIC_DIR = path.resolve(process.cwd(), "public");

function extractBlogImageObjectId(rawValue?: string | null): string | null {
  if (!rawValue || typeof rawValue !== "string") return null;
  let pathname = rawValue.trim();
  if (/^https?:\/\//i.test(pathname)) {
    try {
      const parsed = new URL(pathname);
      const host = parsed.hostname.toLowerCase();
      if (host === "willdrafting.in" || host === "www.willdrafting.in") {
        pathname = parsed.pathname;
      } else {
        return null;
      }
    } catch {
      return null;
    }
  }
  pathname = pathname.split(/[?#]/)[0].trim();
  const match = pathname.match(/^\/api\/blog-images\/([^/]+)$/);
  if (!match) return null;
  const cleanId = match[1].replace(/\.(png|jpg|jpeg|webp|gif|svg)$/i, "").trim();
  return /^[a-fA-F0-9]{24}$/.test(cleanId) ? cleanId.toLowerCase() : null;
}

async function getValidBlogImageIds(
  rawValues: Array<string | null | undefined>
): Promise<Set<string> | undefined> {
  const candidateHexIds = Array.from(
    new Set(
      rawValues
        .map((v) => extractBlogImageObjectId(v))
        .filter((id): id is string => Boolean(id))
    )
  );
  if (candidateHexIds.length === 0) return new Set<string>();
  try {
    const imgCol = await blogImagesCol();
    const existingImgs = await imgCol
      .find(
        { _id: { $in: candidateHexIds.map((id) => new ObjectId(id)) } },
        { projection: { _id: 1 } }
      )
      .toArray();
    return new Set(existingImgs.map((doc) => doc._id.toString().toLowerCase()));
  } catch {
    return undefined;
  }
}

function resolveSafeBlogAsset(
  rawImage?: string | null,
  validBlogImageIds?: Set<string>,
  fallback: string | null = "/desktopusp.jpg"
): string | null {
  if (!rawImage || typeof rawImage !== "string") return fallback;
  const trimmed = rawImage.trim();
  if (!trimmed) return fallback;

  if (/^data:image\/[a-zA-Z0-9.+-]+;base64,/i.test(trimmed)) {
    return trimmed;
  }

  let candidatePath = trimmed;
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      const host = parsed.hostname.toLowerCase();
      if (host === "willdrafting.in" || host === "www.willdrafting.in") {
        candidatePath = parsed.pathname;
      } else {
        return trimmed;
      }
    } catch {
      return fallback;
    }
  }

  const cleanPathname = candidatePath.split(/[?#]/)[0].trim();
  if (!cleanPathname) return fallback;

  if (cleanPathname.startsWith("/api/")) {
    const objectId = extractBlogImageObjectId(cleanPathname);
    if (!objectId) return fallback;
    if (validBlogImageIds && !validBlogImageIds.has(objectId)) {
      return fallback;
    }
    return cleanPathname;
  }

  let decodedRelPath = cleanPathname.startsWith("/")
    ? cleanPathname.slice(1)
    : cleanPathname;
  try {
    decodedRelPath = decodeURIComponent(decodedRelPath);
  } catch {
    return fallback;
  }
  if (!decodedRelPath) return fallback;

  const fullPublicPath = path.resolve(PUBLIC_DIR, decodedRelPath);
  if (
    fullPublicPath !== PUBLIC_DIR &&
    fullPublicPath.startsWith(PUBLIC_DIR + path.sep)
  ) {
    try {
      if (fs.statSync(fullPublicPath).isFile()) {
        return cleanPathname.startsWith("/") ? cleanPathname : `/${cleanPathname}`;
      }
    } catch {
      // File does not exist in public/
    }
  }

  return fallback;
}

function resolveSafeBlogImage(
  rawImage?: string | null,
  validBlogImageIds?: Set<string>
): string {
  return resolveSafeBlogAsset(rawImage, validBlogImageIds, "/desktopusp.jpg") || "/desktopusp.jpg";
}

function resolveSafeInfographicImage(
  rawImage?: string | null,
  validBlogImageIds?: Set<string>
): string | null {
  return resolveSafeBlogAsset(rawImage, validBlogImageIds, null);
}

/* Hardcoded generateStaticParams commented out — blogs are rendered from MongoDB:
export async function generateStaticParams() {
  const params: { slug: string }[] = [];
  BLOG_ARTICLES.forEach((article) => {
    params.push({ slug: article.slug });
    if (article.aliases) {
      article.aliases.forEach((alias) => {
        params.push({ slug: alias });
      });
    }
  });
  return params;
}
*/

function parseStrictYmd(year: number, month: number, day: number): Date | null {
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    year < 1900 ||
    year > 2100 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return null;
  }
  const d = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
  if (
    isNaN(d.getTime()) ||
    d.getUTCFullYear() !== year ||
    d.getUTCMonth() + 1 !== month ||
    d.getUTCDate() !== day
  ) {
    return null;
  }
  return d;
}

function parseFlexibleDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) {
    return isNaN(value.getTime()) ? null : value;
  }
  if (typeof value === "number") {
    const d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const dmyOrMdy = trimmed.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
    if (dmyOrMdy) {
      const p1 = Number(dmyOrMdy[1]);
      const p2 = Number(dmyOrMdy[2]);
      const year = Number(dmyOrMdy[3]);
      const dmyDate = parseStrictYmd(year, p2, p1);
      if (dmyDate) return dmyDate;
      const mdyDate = parseStrictYmd(year, p1, p2);
      if (mdyDate) return mdyDate;
      return null;
    }
    const ymdOrYdm = trimmed.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
    if (ymdOrYdm) {
      const year = Number(ymdOrYdm[1]);
      const p1 = Number(ymdOrYdm[2]);
      const p2 = Number(ymdOrYdm[3]);
      const ymdDate = parseStrictYmd(year, p1, p2);
      if (ymdDate) return ymdDate;
      const ydmDate = parseStrictYmd(year, p2, p1);
      if (ydmDate) return ydmDate;
      return null;
    }
    const parsed = new Date(trimmed);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return null;
}

function toSafeIsoDateString(...candidates: unknown[]): string {
  for (const candidate of candidates) {
    const parsed = parseFlexibleDate(candidate);
    if (parsed) {
      try {
        return parsed.toISOString();
      } catch {
        // Ignore RangeError on out-of-range Date objects
      }
    }
  }
  return new Date().toISOString();
}

function normalizeBlogDateString(value: unknown, fallback?: unknown): string {
  return toSafeIsoDateString(value, fallback).split("T")[0];
}

// A database error is thrown, not turned into "no such blog". These pages are
// cached, so a swallowed error would store a 404 for a real post until the next
// refresh. Throwing fails the build or keeps the last good cached copy instead.
// `cache` shares the one lookup between generateMetadata and the page.
const findMongoBlogBySlug = cache(async (slug: string): Promise<BlogDoc | null> => {
  const col = await blogsCol();
  const normalized = slug.toLowerCase().trim();
  const candidateSlugs = getBlogSlugLookupCandidates(normalized);
  const doc = await col.findOne({
    $or: [
      { slug: { $in: candidateSlugs } },
      { aliases: { $in: candidateSlugs } as any },
    ],
  });
  return doc || null;
});

async function findRelatedMongoBlogs(currentSlug: string, count: number) {
  try {
    const col = await blogsCol();
    const normalized = currentSlug.toLowerCase().trim();
    const excludedSlugs = getBlogSlugLookupCandidates(normalized);
    const docs = await col
      .find({ slug: { $nin: excludedSlugs }, status: "PUBLISHED" })
      .sort({ createdAt: -1 })
      .limit(count)
      .toArray();
    const validIds = await getValidBlogImageIds(docs.map((d) => d.image));
    return docs.map((d) => {
      const canonicalSlug = canonicalizeBlogSlug(d.slug);
      return {
        slug: canonicalSlug,
        title: BLOG_TITLE_OVERRIDES[canonicalSlug] || String(d.title || "Indian Succession Law Guide"),
        subtitle: BLOG_DESCRIPTION_OVERRIDES[canonicalSlug] || d.subtitle || d.metaDescription || "",
        date: normalizeBlogDateString(d.date, d.createdAt),
        image: resolveSafeBlogImage(d.image, validIds),
      };
    });
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  let dbBlog = await findMongoBlogBySlug(slug);
  const normalizedSlug = canonicalizeBlogSlug(slug);

  if (!dbBlog && normalizedSlug === DELHI_MUTATION_SLUG) {
    dbBlog = DELHI_MUTATION_FALLBACK_DOC as any;
  }

  if (dbBlog) {
    const rawCanonicalSlug = String(dbBlog.slug || slug);
    const canonicalSlug = canonicalizeBlogSlug(rawCanonicalSlug);
    const canonicalUrl = `https://www.willdrafting.in/blogs/${canonicalSlug}`;
    const validIds = await getValidBlogImageIds([dbBlog.image]);
    const safeImagePath = resolveSafeBlogImage(dbBlog.image, validIds);
    const imageUrl = safeImagePath.startsWith("http")
      ? safeImagePath
      : `https://www.willdrafting.in${safeImagePath.startsWith("/") ? "" : "/"}${safeImagePath}`;

    const rawH1Title =
      BLOG_H1_OVERRIDES[canonicalSlug] ||
      BLOG_H1_OVERRIDES[slug.toLowerCase().trim()] ||
      BLOG_TITLE_OVERRIDES[canonicalSlug] ||
      String(dbBlog.title || "Indian Succession Law Guide");
    const h1Title = rawH1Title.replace(/\s*\|\s*WillDrafting(?:\.in)?$/i, "").trim();

    let safeMetaTitle =
      BLOG_META_TITLE_OVERRIDES[canonicalSlug] ||
      BLOG_META_TITLE_OVERRIDES[slug.toLowerCase().trim()] ||
      String(dbBlog.metaTitle || "").trim() ||
      BLOG_TITLE_OVERRIDES[canonicalSlug] ||
      String(dbBlog.title || "").trim();

    // Guard against "Page Titles: Same as H1" opportunity flagged by Screaming Frog
    if (safeMetaTitle === h1Title) {
      if (!/WillDrafting/i.test(safeMetaTitle) && safeMetaTitle.length <= 44) {
        safeMetaTitle = `${safeMetaTitle} | WillDrafting`;
      } else if (!/Guide/i.test(safeMetaTitle) && safeMetaTitle.length <= 51) {
        safeMetaTitle = `${safeMetaTitle}: Guide`;
      }
    }

    if (safeMetaTitle.length > 58) {
      safeMetaTitle = safeMetaTitle.replace(/\s*\|\s*WillDrafting(?:\.in)?$/i, "").trim();
      if (safeMetaTitle.length > 58) {
        safeMetaTitle = safeMetaTitle.slice(0, 56).replace(/\s+\S*$/, "").replace(/[.,;:\-–—|]+$/, "");
      }
    }

    let safeMetaDesc = BLOG_DESCRIPTION_OVERRIDES[canonicalSlug] || String(dbBlog.metaDescription || dbBlog.subtitle || "").trim();
    if (safeMetaDesc.length > 154) {
      safeMetaDesc = safeMetaDesc.slice(0, 144).replace(/\s+\S*$/, "").replace(/[.,;:\-–—]+$/, "") + ".";
    }

    return {
      title: {
        absolute: safeMetaTitle,
      },
      description: safeMetaDesc,
      keywords: Array.isArray(dbBlog.keywords) ? dbBlog.keywords.filter(Boolean).map(String) : [],
      alternates: {
        canonical: canonicalUrl,
      },
      openGraph: {
        title: safeMetaTitle,
        description: safeMetaDesc,
        url: canonicalUrl,
        siteName: "WillDrafting.in",
        locale: "en_IN",
        type: "article",
        publishedTime: toSafeIsoDateString(dbBlog.date, dbBlog.createdAt),
        authors: [String(dbBlog.author || "Advocate Anuj Anand Malik")],
        images: [
          {
            url: imageUrl,
            width: 1200,
            height: 630,
            alt: String(dbBlog.title || "").slice(0, 85),
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: safeMetaTitle,
        description: safeMetaDesc,
        images: [imageUrl],
      },
    };
  }

  return {
    title: "Article Not Found",
    robots: { index: false, follow: false },
  };
}

const AUTHOR = {
  name: "Advocate Anuj Anand Malik",
  role: "Senior Succession & Trust Counsel, WillDrafting.in",
  bio: "Advocate Anuj Anand Malik writes and reviews WillDrafting.in's guides on wills, succession and family property. He is the founder of AMA Legal Solutions, a law firm based in Gurugram.",
  image: "/advocate-anuj-anand-malik.png",
  linkedInUrl: "https://www.linkedin.com/in/iamanujmalik/",
};

/** For the few posts signed by a team, not by a person */
const TEAM = {
  bio: "The WillDrafting.in team writes and reviews guides on wills, succession and family property in India.",
  image: "/willdrafting_official_logo.png",
};

const textList = (value: unknown): string[] => (Array.isArray(value) ? value.filter(Boolean).map(String) : []);

export default async function BlogSlugPage({ params }: PageProps) {
  const { slug } = await params;
  let dbBlog = await findMongoBlogBySlug(slug);
  if (!dbBlog && canonicalizeBlogSlug(slug) === DELHI_MUTATION_SLUG) {
    dbBlog = DELHI_MUTATION_FALLBACK_DOC as any;
  }
  if (!dbBlog) {
    notFound();
  }

  const validBlogImageIds = await getValidBlogImageIds([dbBlog.image, dbBlog.infographic]);
  const canonicalSlug = canonicalizeBlogSlug(String(dbBlog.slug || slug));
  const rawTitle =
    BLOG_H1_OVERRIDES[canonicalSlug] ||
    BLOG_H1_OVERRIDES[slug.toLowerCase().trim()] ||
    BLOG_TITLE_OVERRIDES[canonicalSlug] ||
    String(dbBlog.title || "Indian Succession Law Guide");
  const title = rawTitle.replace(/\s*\|\s*WillDrafting(?:\.in)?$/i, "").trim();
  const lead = BLOG_DESCRIPTION_OVERRIDES[canonicalSlug] || String(dbBlog.subtitle || dbBlog.metaDescription || "");
  const metaDescription = BLOG_DESCRIPTION_OVERRIDES[canonicalSlug] || String(dbBlog.metaDescription || dbBlog.subtitle || "");
  const dateStr = normalizeBlogDateString(dbBlog.date, dbBlog.createdAt);
  const updatedStr = normalizeBlogDateString(dbBlog.updatedAt, dateStr);
  const author = String(dbBlog.author || AUTHOR.name);
  const authorRole = String(dbBlog.authorRole || AUTHOR.role);
  const imageSrc = resolveSafeBlogImage(dbBlog.image, validBlogImageIds);
  const infographicSrc = resolveSafeInfographicImage(dbBlog.infographic, validBlogImageIds);

  // This one guide keeps its text in the code, not in the database
  const isDelhiMutation = canonicalSlug === DELHI_MUTATION_SLUG;
  const shortVersion = isDelhiMutation ? DELHI_MUTATION_SHORT_VERSION : textList(dbBlog.shortVersion);
  const actionSteps = isDelhiMutation ? DELHI_MUTATION_ACTION_STEPS : textList(dbBlog.actionSteps);
  const faqs = (isDelhiMutation ? DELHI_MUTATION_FAQS : dbBlog.faqs || []).filter((f) => f && f.question && f.answer);
  const references = (isDelhiMutation ? DELHI_MUTATION_REFERENCES : dbBlog.references || [])
    .filter((ref) => ref && ref.title)
    .map((ref) => ({ title: String(ref.title), url: ref.url ? liveSource(String(ref.url)) : undefined }));
  const { html, sections, searches } = prepareArticle(
    isDelhiMutation ? DELHI_MUTATION_CONTENT_HTML : dbBlog.description || dbBlog.content || "",
    (address) => resolveSafeBlogAsset(address, undefined, imageSrc) || imageSrc,
  );

  const canonicalUrl = `https://www.willdrafting.in/blogs/${canonicalSlug}`;
  const imageUrl = imageSrc.startsWith("http")
    ? imageSrc
    : `https://www.willdrafting.in${imageSrc.startsWith("/") ? "" : "/"}${imageSrc}`;

  const schemaGraph: Record<string, unknown>[] = [
    {
      "@type": "Article",
      "@id": `${canonicalUrl}#article`,
      isPartOf: {
        "@type": "WebPage",
        "@id": canonicalUrl,
      },
      headline: title,
      description: metaDescription,
      keywords: textList(dbBlog.keywords).join(", "),
      image: imageUrl,
      datePublished: toSafeIsoDateString(dateStr, dbBlog.createdAt),
      dateModified: toSafeIsoDateString(dbBlog.updatedAt, dateStr, dbBlog.createdAt),
      mainEntityOfPage: canonicalUrl,
      author: {
        "@type": "Person",
        name: author,
        jobTitle: authorRole,
        url: "https://www.linkedin.com/in/iamanujmalik/",
        sameAs: ["https://www.linkedin.com/in/iamanujmalik/"],
      },
      reviewedBy: {
        "@type": "LegalService",
        name: "WillDrafting.in Estate Planning Counsel",
        url: "https://www.willdrafting.in",
      },
      publisher: {
        "@id": "https://www.willdrafting.in/#organization",
      },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${canonicalUrl}#breadcrumb`,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: "https://www.willdrafting.in",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Blogs & Insights",
          item: "https://www.willdrafting.in/blogs",
        },
        {
          "@type": "ListItem",
          position: 3,
          name: title,
          item: canonicalUrl,
        },
      ],
    },
  ];

  if (faqs.length > 0) {
    schemaGraph.push({
      "@type": "FAQPage",
      "@id": `${canonicalUrl}#faq`,
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    });
  }

  const articleSchema = {
    "@context": "https://schema.org",
    "@graph": schemaGraph,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <BlogPost
        post={{
          slug: canonicalSlug,
          title,
          subtitle: lead,
          date: dateStr,
          updated: updatedStr > dateStr ? updatedStr : undefined,
          image: imageSrc,
          imageAlt: dbBlog.imageAlt,
          infographic: infographicSrc,
          infographicAlt: dbBlog.infographicAlt,
          references,
          aiAssisted: dbBlog.aiAssisted === true,
        }}
        html={html}
        sections={sections}
        author={{ ...(author.includes("Anuj") ? AUTHOR : TEAM), name: author, role: authorRole }}
        faqs={faqs}
        related={await findRelatedMongoBlogs(canonicalSlug, 4)}
        takeaways={shortVersion}
        steps={actionSteps}
        searches={searches.map((text) => ({ text }))}
        headingTag="h3"
        oneH2
        optimizeImages={false}
        header={<Navbar />}
        footer={<Footer />}
        leadForm={<BlogInlineLeadCta slug={canonicalSlug} />}
        company={<CompanyProfile />}
        topClass="pt-24 md:pt-28"
      />
    </>
  );
}
