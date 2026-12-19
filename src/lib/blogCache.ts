import { revalidatePath } from "next/cache";

/**
 * Blog pages are cached (see src/app/blogs/layout.tsx). Call this after any write
 * to the `blogs` collection so the change shows on the next visit instead of
 * waiting for the daily refresh.
 *
 * It clears the listing and every post (posts show a "related articles" list, so
 * one publish can change other posts too), plus the HTML sitemap. Pages are
 * rebuilt lazily, one at a time, when they are next requested.
 */
export function revalidateBlogPages(): void {
  try {
    revalidatePath("/blogs", "layout");
    revalidatePath("/sitemap");
  } catch (error) {
    // A failed refresh must not fail the write that triggered it; the daily
    // revalidate in the blogs layout still picks the change up.
    console.error("revalidateBlogPages failed:", error);
  }
}
