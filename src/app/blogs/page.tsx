import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ObjectId } from "mongodb";
import Navbar from "@/components/Navbar";
import FAQ from "@/components/faq";
import CTA from "@/components/cta";
import Footer from "@/components/Footer";
import { ArrowUpRight } from "lucide-react";
import { blogImagesCol, blogsCol } from "@/lib/db/collections";
import {
  canonicalizeBlogSlug,
  BLOG_TITLE_OVERRIDES,
  BLOG_DESCRIPTION_OVERRIDES,
} from "@/lib/blogSlugs";

export const metadata: Metadata = {
  title: {
    absolute: "Indian Succession Law & Will Guides | WillDrafting.in",
  },
  description:
    "Explore authoritative guides on Indian succession law, Section 63 Will rules, Hindu Succession Act, Muslim Wasiyat, and NRI estate planning in India.",
  keywords: [
    "indian succession law guides",
    "will drafting rules india blog",
    "indian succession act 1925 articles",
    "hindu succession act 1956 guides",
    "nri will drafting india blog",
    "nominee vs legal heir supreme court guide",
    "probate of will in india 2025 amendment",
    "will registration rules india",
    "muslim will wasiyat 1/3 rule guide",
    "estate planning blog india willdrafting.in",
  ],
  alternates: {
    canonical: "https://www.willdrafting.in/blogs",
    languages: {
      "en-IN": "https://www.willdrafting.in/blogs",
      "x-default": "https://www.willdrafting.in/blogs",
    },
  },
  openGraph: {
    title: "Indian Succession Law & Will Drafting Guides | WillDrafting.in",
    description:
      "Explore authoritative guides on Indian succession law, Section 63 Will rules, Hindu Succession Act, Muslim Wasiyat, and NRI estate planning in India.",
    url: "https://www.willdrafting.in/blogs",
    siteName: "WillDrafting.in",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/desktopusp.jpg",
        width: 1200,
        height: 630,
        alt: "WillDrafting.in - Indian Succession Law Guides & Will Drafting Blog",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Indian Succession Law & Will Guides | WillDrafting.in",
    description:
      "Explore authoritative guides on Indian succession law, Section 63 Will rules, Hindu Succession Act, Muslim Wasiyat, and NRI estate planning in India.",
    images: ["/desktopusp.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    "max-snippet": -1,
    "max-image-preview": "large",
    "max-video-preview": -1,
  },
};

const BLOGS_SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": "https://www.willdrafting.in/blogs#webpage",
      url: "https://www.willdrafting.in/blogs",
      name: "Indian Succession Law Guides & Will Drafting Rules Blog | WillDrafting.in",
      description:
        "Authoritative guides on Indian succession law, Will drafting rules under the Indian Succession Act 1925, Hindu Succession Act 1956, and Muslim Wasiyat.",
      publisher: {
        "@id": "https://www.willdrafting.in/#organization",
      },
      breadcrumb: {
        "@id": "https://www.willdrafting.in/blogs#breadcrumb",
      },
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://www.willdrafting.in/blogs#breadcrumb",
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
      ],
    },
  ],
};

interface UnifiedBlogCard {
  id: string;
  slug: string;
  title: string;
  lead: string;
  category: string;
  readTime: string;
  date: string;
  imageSrc: string;
}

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

function resolveSafeBlogImage(
  rawImage?: string | null,
  validBlogImageIds?: Set<string>
): string {
  if (!rawImage || typeof rawImage !== "string") return "/desktopusp.jpg";
  const trimmed = rawImage.trim();
  if (!trimmed) return "/desktopusp.jpg";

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
      return "/desktopusp.jpg";
    }
  }

  const cleanPathname = candidatePath.split(/[?#]/)[0].trim();
  if (!cleanPathname) return "/desktopusp.jpg";

  if (cleanPathname.startsWith("/api/")) {
    const objectId = extractBlogImageObjectId(cleanPathname);
    if (!objectId) return "/desktopusp.jpg";
    if (validBlogImageIds && !validBlogImageIds.has(objectId)) {
      return "/desktopusp.jpg";
    }
    return cleanPathname;
  }

  if (cleanPathname.startsWith("/")) {
    return cleanPathname;
  }

  return `/${cleanPathname}`;
}

export default async function BlogsPage() {
  const unifiedCards: UnifiedBlogCard[] = [];
  const seenSlugs = new Set<string>();

  try {
    const col = await blogsCol();
    // High-performance projection: omits heavy HTML description, faqs, reviews, etc.
    // Drops payload from 4.1 MB down to 77 KB and query time from 43s to <1s.
    const dbBlogs = await col
      .find(
        { status: "PUBLISHED" },
        {
          projection: {
            _id: 1,
            slug: 1,
            title: 1,
            subtitle: 1,
            metaDescription: 1,
            category: 1,
            readTime: 1,
            readingTime: 1,
            date: 1,
            createdAt: 1,
            image: 1,
          },
        }
      )
      .sort({ createdAt: -1 })
      .toArray();

    const candidateHexIds = Array.from(
      new Set(
        dbBlogs
          .map((b) => extractBlogImageObjectId(b.image))
          .filter((id): id is string => Boolean(id))
      )
    );
    const validBlogImageIds = new Set<string>();
    if (candidateHexIds.length > 0) {
      const imgCol = await blogImagesCol();
      const existingImgs = await imgCol
        .find(
          { _id: { $in: candidateHexIds.map((id) => new ObjectId(id)) } },
          { projection: { _id: 1 } }
        )
        .toArray();
      for (const doc of existingImgs) {
        validBlogImageIds.add(doc._id.toString().toLowerCase());
      }
    }

    for (const b of dbBlogs) {
      if (!b.slug) continue;
      const canonicalSlug = canonicalizeBlogSlug(b.slug);
      seenSlugs.add(canonicalSlug.toLowerCase());
      unifiedCards.push({
        id: b._id.toString(),
        slug: canonicalSlug,
        title: BLOG_TITLE_OVERRIDES[canonicalSlug] || b.title,
        lead: BLOG_DESCRIPTION_OVERRIDES[canonicalSlug] || b.subtitle || b.metaDescription || "",
        category: b.category || "Indian Succession Law",
        readTime: b.readTime || b.readingTime || "10 min",
        date: b.date || new Date(b.createdAt).toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        }),
        imageSrc: resolveSafeBlogImage(b.image, validBlogImageIds),
      });
    }
  } catch (error) {
    // This page is cached. Rendering an empty list here would store an empty
    // /blogs page until the next refresh, so fail instead: the build stops, or
    // the last good cached copy keeps being served.
    console.error("Could not load blogs from MongoDB on /blogs:", error);
    throw error;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F0] text-[#172228]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(BLOGS_SCHEMA) }}
      />
      <Navbar />

      <main className="flex-1 w-full max-w-8xl mx-auto px-5 sm:px-8 lg:px-12 pt-28 sm:pt-36 lg:pt-40 pb-24">
        {/* =========================================================================
            CENTERED HERO HEADER
            Strict SEO: Single H1 (35 chars) + Single H2 (54 chars)
            ========================================================================= */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-14 sm:mb-20">
          <h1 className="text-[2rem] sm:text-[2.2rem] lg:text-[3.4rem] font-medium leading-[1.12] tracking-[-0.025em] text-[#111827]">
            Indian Succession Law &amp; Will Guides
          </h1>
          <h2 className="mt-3 text-base sm:text-lg font-medium text-[#49585F]">
            Indian Succession Law, Probate &amp; Will Drafting Guides
          </h2>
        </div>

        {/* =========================================================================
            CARDS GRID (Card titles as H3 for strict SEO heading hierarchy)
            ========================================================================= */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10">
          {unifiedCards.map((article) => (
            <article
              key={article.id}
              className="flex flex-col justify-between group cursor-pointer"
            >
              <div>
                <Link href={`/blogs/${article.slug}`} className="block">
                  <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden mb-6 bg-neutral-200 border border-[#172228]/5 shadow-xs">
                    <Image
                      src={article.imageSrc}
                      alt={article.title.slice(0, 85)}
                      width={800}
                      height={500}
                      unoptimized
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                    />
                  </div>
                </Link>

                <div className="flex items-center justify-between text-[11px] font-bold tracking-[0.14em] uppercase text-[#6B7280] mb-3">
                  <span>{article.category}</span>
                  <span>{article.readTime}</span>
                </div>

                <Link href={`/blogs/${article.slug}`}>
                  <h3 className="text-xl sm:text-[1.35rem] font-medium leading-[1.25] text-[#111827] mb-3 group-hover:text-[#C65378] transition-colors duration-200">
                    {article.title}
                  </h3>
                </Link>

                <p className="text-[#49585F] text-[15px] leading-[1.6] mb-6 line-clamp-3">
                  {article.lead}
                </p>
              </div>

              <div className="pt-4 border-t border-[#172228]/10 flex items-center justify-between mt-auto">
                <span className="text-xs text-[#55636D] font-medium">
                  {article.date}
                </span>

                <Link
                  href={`/blogs/${article.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#111827] group-hover:text-[#C65378] transition-colors"
                >
                  <span>Read Article</span>
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </main>

      <FAQ />
      <CTA />
      <Footer />
    </div>
  );
}
