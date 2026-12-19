import type { ReactNode } from "react";

// Templates are public and the same for every visitor, so they are built once and
// served from the CDN instead of running a function per request.
// Exception: the nine regional language templates (see src/lib/templateLanguages.ts)
// export `dynamic = "force-dynamic"` in their own page.tsx. That page-level setting
// wins over this one, so they still render per request and the root layout can set
// their <html lang> from the header that src/proxy.ts adds.
export const dynamic = "force-static";

export default function TemplatesLayout({ children }: { children: ReactNode }) {
  return children;
}
