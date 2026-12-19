import type { ReactNode } from "react";

// The blog listing and every blog post are cached and served from the CDN.
// They are refreshed in two ways:
//   1. On publish/edit/delete: the admin blog API calls revalidateBlogPages()
//      (src/lib/blogCache.ts), so changes show on the next visit.
//   2. Safety net: once a day (`revalidate`), in case a refresh call was missed.
// A new deploy also rebuilds all of them.
// Do not add `export const dynamic = "force-dynamic"` to blog pages: it overrides
// this file and makes that page run a function and read MongoDB on every view.
export const dynamic = "force-static";
export const revalidate = 86400;

export default function BlogsLayout({ children }: { children: ReactNode }) {
  return children;
}
