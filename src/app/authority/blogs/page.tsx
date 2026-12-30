"use client";

import BlogAdmin from "@/components/blog/BlogAdmin";
import { blogStore } from "./blog-store";
import TiptapEditor from "./TiptapEditor";

export default function AuthorityBlogsPage() {
  return (
    <BlogAdmin
      store={blogStore}
      Editor={TiptapEditor}
      listLabels={{ shortVersion: "Key takeaways", actionSteps: "What to do next" }}
    />
  );
}
