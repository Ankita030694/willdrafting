import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { blogsCol } from "@/lib/db/collections";
import { revalidateBlogPages } from "@/lib/blogCache";
import type { BlogDoc, BlogFAQItem, BlogReferenceItem, BlogReviewItem } from "@/lib/db/types";
import { auth } from "@/auth";

// Admin-only API: every handler below refuses anyone who is not a signed-in superadmin.
async function requireAdmin() {
  try {
    const session = await auth();
    return session?.user?.role === "superadmin" ? session : null;
  } catch {
    return null;
  }
}

const denied = () =>
  NextResponse.json({ error: "Access denied. Administrator privileges required." }, { status: 403 });

export const dynamic = "force-dynamic";

function estimateReadTime(html: string): string {
  const plainText = html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const wordCount = plainText ? plainText.split(" ").length : 0;
  const minutes = Math.max(3, Math.ceil(wordCount / 220));
  return `${minutes} min`;
}

function normalizeBlogDate(rawValue: unknown, fallback?: unknown): string {
  const candidates = [rawValue, fallback];
  for (const val of candidates) {
    if (!val) continue;
    if (val instanceof Date && !isNaN(val.getTime())) {
      return val.toISOString().split("T")[0];
    }
    if (typeof val === "string") {
      const trimmed = val.trim();
      const dmyOrMdy = trimmed.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
      if (dmyOrMdy) {
        const p1 = Number(dmyOrMdy[1]);
        const p2 = Number(dmyOrMdy[2]);
        const year = Number(dmyOrMdy[3]);
        const day = p2 > 12 ? p2 : p1;
        const month = p2 > 12 ? p1 : p2;
        const d = new Date(Date.UTC(year, month - 1, day));
        if (
          !isNaN(d.getTime()) &&
          d.getUTCFullYear() === year &&
          d.getUTCMonth() + 1 === month &&
          d.getUTCDate() === day
        ) {
          return d.toISOString().split("T")[0];
        }
      }
      const ymd = trimmed.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
      if (ymd) {
        const year = Number(ymd[1]);
        const p1 = Number(ymd[2]);
        const p2 = Number(ymd[3]);
        const month = p1 > 12 ? p2 : p1;
        const day = p1 > 12 ? p1 : p2;
        const d = new Date(Date.UTC(year, month - 1, day));
        if (
          !isNaN(d.getTime()) &&
          d.getUTCFullYear() === year &&
          d.getUTCMonth() + 1 === month &&
          d.getUTCDate() === day
        ) {
          return d.toISOString().split("T")[0];
        }
      }
      const parsed = new Date(trimmed);
      if (!isNaN(parsed.getTime())) {
        return parsed.toISOString().split("T")[0];
      }
    }
  }
  return new Date().toISOString().split("T")[0];
}

function serializeBlog(doc: BlogDoc) {
  const htmlBody = doc.description || doc.content || "";
  return {
    id: doc._id.toString(),
    title: doc.title,
    subtitle: doc.subtitle || "",
    slug: doc.slug,
    category: doc.category || "Indian Succession Law",
    readTime: doc.readTime || doc.readingTime || estimateReadTime(htmlBody),
    date: normalizeBlogDate(doc.date, doc.createdAt),
    image: doc.image || "/desktopusp.jpg",
    imageId: doc.imageId || null,
    infographic: doc.infographic || "",
    infographicId: doc.infographicId || null,
    description: htmlBody,
    metaTitle: doc.metaTitle || doc.title,
    metaDescription: doc.metaDescription || doc.subtitle || "",
    keywords: Array.isArray(doc.keywords) ? doc.keywords : [],
    shortVersion: Array.isArray(doc.shortVersion) ? doc.shortVersion : [],
    actionSteps: Array.isArray(doc.actionSteps) ? doc.actionSteps : [],
    author: doc.author || "Advocate Anuj Anand Malik",
    authorRole: doc.authorRole || "Senior Succession & Trust Counsel, WillDrafting.in",
    status: doc.status || "PUBLISHED",
    faqs: Array.isArray(doc.faqs) ? doc.faqs : [],
    reviews: Array.isArray(doc.reviews) ? doc.reviews : [],
    references: Array.isArray(doc.references) ? doc.references : [],
    disclaimer:
      doc.disclaimer ||
      "This legal guide is published for educational and estate planning awareness under the Indian Succession Act, 1925 and applicable personal laws. For tailored estate planning or Will review, consult an advocate on WillDrafting.in.",
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export async function GET(req: NextRequest) {
  if (!(await requireAdmin())) return denied();

  try {
    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get("status");
    const slugFilter = searchParams.get("slug");

    const col = await blogsCol();

    if (slugFilter) {
      const doc = await col.findOne({ slug: slugFilter.toLowerCase().trim() });
      if (!doc) {
        return NextResponse.json({ error: "Blog not found" }, { status: 404 });
      }
      return NextResponse.json({ success: true, blog: serializeBlog(doc) });
    }

    const filter: Record<string, unknown> = {};
    if (statusFilter === "PUBLISHED" || statusFilter === "DRAFT") {
      filter.status = statusFilter;
    }

    const docs = await col.find(filter).sort({ createdAt: -1 }).toArray();
    return NextResponse.json({
      success: true,
      blogs: docs.map(serializeBlog),
    });
  } catch (error) {
    console.error("GET /api/admin/blogs error:", error);
    return NextResponse.json({ error: "Failed to load blogs" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return denied();

  try {
    const body = await req.json();
    const title = String(body.title || "").trim();
    if (!title) {
      return NextResponse.json({ error: "Blog title is required" }, { status: 400 });
    }

    const rawSlug = String(body.slug || title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    const slug = rawSlug || `will-guide-${Date.now()}`;
    const description = String(body.description || "").replace(
      /https?:\/\/(?:www\.)?indiacode\.nic\.in\/(?:handle\/[^\s"'<>]+|bitstream\/[^\s"'<>]+|show-data[^\s"'<>]*|\?[^\s"'<>]+)/gi,
      "https://legislative.gov.in/"
    );
    const subtitle = String(body.subtitle || "").trim();
    const category = String(body.category || "Indian Succession Law").trim();
    const readTime = String(body.readTime || "").trim() || estimateReadTime(description);
    const date = normalizeBlogDate(body.date);
    const image = String(body.image || "/desktopusp.jpg").trim();
    const imageId = body.imageId ? String(body.imageId).trim() : null;
    const infographic = body.infographic ? String(body.infographic).trim() : null;
    const infographicId = body.infographicId ? String(body.infographicId).trim() : null;
    const metaTitle = String(body.metaTitle || title).trim();
    const metaDescription = String(body.metaDescription || subtitle).trim();
    const author = String(body.author || "Advocate Anuj Anand Malik").trim();
    const authorRole = String(
      body.authorRole || "Senior Succession & Trust Counsel, WillDrafting.in"
    ).trim();
    const status: "PUBLISHED" | "DRAFT" =
      body.status === "DRAFT" ? "DRAFT" : "PUBLISHED";

    const keywords: string[] = Array.isArray(body.keywords)
      ? body.keywords.map((k: unknown) => String(k).trim()).filter(Boolean)
      : [];

    const shortVersion: string[] = Array.isArray(body.shortVersion)
      ? body.shortVersion.map((s: unknown) => String(s).trim()).filter(Boolean)
      : [];

    const actionSteps: string[] = Array.isArray(body.actionSteps)
      ? body.actionSteps.map((s: unknown) => String(s).trim()).filter(Boolean)
      : [];

    const faqs: BlogFAQItem[] = Array.isArray(body.faqs)
      ? body.faqs
          .map((f: Record<string, unknown>) => ({
            question: String(f?.question || "").trim(),
            answer: String(f?.answer || "").trim(),
          }))
          .filter((f: BlogFAQItem) => f.question && f.answer)
      : [];

    const reviews: BlogReviewItem[] = Array.isArray(body.reviews)
      ? body.reviews
          .map((r: Record<string, unknown>) => ({
            name: String(r?.name || "").trim(),
            rating: Math.min(5, Math.max(1, Number(r?.rating) || 5)),
            review: String(r?.review || r?.text || "").trim(),
            location: r?.location ? String(r.location).trim() : undefined,
          }))
          .filter((r: BlogReviewItem) => r.name && r.review)
      : [];

    const references: BlogReferenceItem[] = Array.isArray(body.references)
      ? body.references
          .map((ref: Record<string, unknown>) => ({
            title: String(ref?.title || "").trim(),
            url: String(ref?.url || "")
              .trim()
              .replace(
                /^https?:\/\/(?:www\.)?indiacode\.nic\.in\/(?:handle\/.*|bitstream\/.*|show-data.*|\?.*)$/i,
                "https://legislative.gov.in/"
              ),
          }))
          .filter((ref: BlogReferenceItem) => ref.title)
      : [];

    const disclaimer =
      String(body.disclaimer || "").trim() ||
      "This legal guide is published for educational and estate planning awareness under the Indian Succession Act, 1925 and applicable personal laws. For tailored estate planning or Will review, consult an advocate on WillDrafting.in.";

    const col = await blogsCol();
    const now = new Date();

    const existing = await col.findOne({ slug });
    if (existing) {
      await col.updateOne(
        { _id: existing._id },
        {
          $set: {
            title,
            subtitle,
            category,
            readTime,
            date,
            image,
            imageId,
            infographic,
            infographicId,
            description,
            metaTitle,
            metaDescription,
            keywords,
            shortVersion,
            actionSteps,
            author,
            authorRole,
            status,
            faqs,
            reviews,
            references,
            disclaimer,
            updatedAt: now,
          },
        }
      );
      revalidateBlogPages();
      const updated = await col.findOne({ _id: existing._id });
      return NextResponse.json({
        success: true,
        blog: updated ? serializeBlog(updated) : null,
        updatedExisting: true,
      });
    }

    const newDoc: BlogDoc = {
      _id: new ObjectId(),
      title,
      subtitle,
      slug,
      category,
      readTime,
      date,
      image,
      imageId,
      infographic,
      infographicId,
      description,
      metaTitle,
      metaDescription,
      keywords,
      shortVersion,
      actionSteps,
      author,
      authorRole,
      status,
      faqs,
      reviews,
      references,
      disclaimer,
      createdAt: now,
      updatedAt: now,
    };

    await col.insertOne(newDoc);
    revalidateBlogPages();

    return NextResponse.json({
      success: true,
      blog: serializeBlog(newDoc),
    });
  } catch (error) {
    console.error("POST /api/admin/blogs error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create blog" },
      { status: 500 }
    );
  }
}
