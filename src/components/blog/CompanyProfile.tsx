import Link from "next/link";

const SERVICES = [
  { href: "/services", label: "Will Drafting Services" },
  { href: "/services/nri-will-india", label: "NRI and OCI Wills" },
  { href: "/tools/succession-calculator", label: "Succession Calculator" },
  { href: "/templates/will-format-india", label: "Will Format for India" },
];

/** About WillDrafting, shown under every blog post. */
export default function CompanyProfile() {
  return (
    <section aria-label="About WillDrafting.in" className="rounded-3xl border-2 border-[#EBD3DA] bg-white p-6 shadow-sm md:p-10">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/willdrafting_official_logo.png" alt="WillDrafting.in" width={800} height={538} loading="lazy" className="mb-4 h-20 w-auto object-contain sm:h-24" />
      <p className="mb-8 text-sm leading-relaxed text-[#49585F] md:text-base">
        WillDrafting.in helps families in India and abroad put their wishes in writing. Answer simple questions about your
        family and property online, and get a will drafted for you. We also help with registration, probate and succession papers.
      </p>
      <h3 className="mb-4 text-xl font-bold text-[#172228]">Our services and tools:</h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {SERVICES.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center justify-center rounded-xl border-2 border-[#C65378] bg-white px-4 py-3.5 text-center text-sm font-bold text-[#A53C5F] transition-colors hover:bg-[#C65378] hover:text-white"
          >
            {label}
          </Link>
        ))}
      </div>
    </section>
  );
}
