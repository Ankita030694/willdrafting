import type { ReactNode } from "react";

// Every page in this section is public and the same for every visitor, so it is
// built once and served from the CDN instead of running a function per request.
// The root layout reads request headers only to set <html lang> for the regional
// language templates; here that read returns nothing and the page keeps lang="en".
// Do not add `export const dynamic = "force-dynamic"` to pages in this section.
export const dynamic = "force-static";

export default function LocationsLayout({ children }: { children: ReactNode }) {
  return children;
}
