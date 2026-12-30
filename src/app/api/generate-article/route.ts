import { ObjectId } from "mongodb";
import { requireAdmin } from "@/lib/admin-auth";
import { draftResponse } from "@/lib/blog-api";
import { canonicalizeBlogSlug } from "@/lib/blogSlugs";
import { blogsCol, promptsCol } from "@/lib/db/collections";

// Research, writing and the fact check together take about two and a half minutes
export const maxDuration = 300;

async function getLivePosts() {
  const posts = await (await blogsCol())
    .find({ status: "PUBLISHED" }, { projection: { title: 1, slug: 1 } })
    .toArray();
  return posts
    .filter((post) => post.title && post.slug)
    .map((post) => ({ url: `/blogs/${canonicalizeBlogSlug(post.slug)}`, title: String(post.title) }));
}

async function getStyleProfile(promptId: unknown): Promise<string | undefined> {
  const prompts = await promptsCol();
  const chosen = typeof promptId === "string" && ObjectId.isValid(promptId)
    ? await prompts.findOne({ _id: new ObjectId(promptId) })
    : null;
  return (chosen || (await prompts.findOne({ isDefault: true })))?.coreInstructions;
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const body = await request.json().catch(() => ({}));
  return draftResponse(body.primaryKeyword, {
    posts: getLivePosts,
    styleProfile: () => getStyleProfile(body.promptId),
  });
}
