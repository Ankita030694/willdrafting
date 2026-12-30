// Where WillDrafting keeps its posts: MongoDB, for the text and the pictures.
import type { AdminBlog, BlogStore } from "@/components/blog/BlogAdmin";

const IMAGE_PATH = "/api/blog-images/";

let stored: AdminBlog[] = []; // as last read from the database

async function call<T>(path: string, method = "GET", body?: object): Promise<T> {
  const response = await fetch(path, {
    method,
    ...(body && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error || `The server answered with error ${response.status}`);
  return data;
}

// Pictures kept in the database are also stored by id, so they are deleted together with the post
const imageId = (address?: string) => (address?.startsWith(IMAGE_PATH) ? address.slice(IMAGE_PATH.length) : null);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const toAdminBlog = (post: any): AdminBlog => ({
  id: post.id,
  title: post.title || "",
  subtitle: post.subtitle || "",
  description: post.description || "",
  date: post.date || "",
  image: post.image || "",
  infographic: post.infographic || "",
  created: new Date(post.createdAt || post.date || 0).getTime() || 0,
  metaTitle: post.metaTitle || "",
  metaDescription: post.metaDescription || "",
  slug: post.slug || "",
  faqs: post.faqs || [],
  author: post.author || "",
  references: post.references || [],
  keywords: post.keywords || [],
  imageAlt: post.imageAlt || "",
  infographicAlt: post.infographicAlt || "",
  aiAssisted: post.aiAssisted === true,
  lists: { shortVersion: post.shortVersion || [], actionSteps: post.actionSteps || [] },
});

export const blogStore: BlogStore = {
  guard: () => () => {}, // src/proxy.ts only lets signed-in admins open the page

  async list() {
    const { blogs } = await call<{ blogs: unknown[] }>("/api/admin/blogs");
    stored = blogs.map(toAdminBlog).sort((a, b) => b.date.localeCompare(a.date) || b.created - a.created);
    return stored;
  },

  load: async (blog) => blog,

  async save(blog) {
    // The server would write over the other post
    if (stored.some((other) => other.slug === blog.slug && other.id !== blog.id)) {
      throw new Error("Another post already has this web address. Change the slug, or edit that post.");
    }
    const { lists, ...post } = blog;
    const data = {
      ...post,
      ...lists,
      imageId: imageId(blog.image),
      infographicId: imageId(blog.infographic),
      infographic: blog.infographic || null,
    };
    if (blog.id) await call(`/api/admin/blogs/${blog.id}`, "PUT", data);
    else await call("/api/admin/blogs", "POST", data);
  },

  async remove(blog) {
    await call(`/api/admin/blogs/${blog.id}`, "DELETE");
  },

  async upload(file, kind, slug) {
    const body = new FormData();
    body.append("file", file);
    body.append("kind", kind);
    body.append("blogSlug", slug);
    const response = await fetch("/api/blog-images", { method: "POST", body });
    const data = await response.json().catch(() => null);
    if (!response.ok || !data?.imageUrl) throw new Error(data?.error || "The picture could not be uploaded");
    return data.imageUrl;
  },

  async prompts() {
    const { prompts } = await call<{ prompts: { id: string; name: string; isDefault: boolean }[] }>("/api/admin/prompts");
    return prompts;
  },

  headers: async () => ({}), // the sign-in cookie is sent by itself
};
