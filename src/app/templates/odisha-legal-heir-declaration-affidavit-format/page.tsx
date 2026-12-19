import React from "react";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import OdishaLegalHeirClient from "./OdishaLegalHeirClient";

// Screaming Frog SEO Rules: Title strictly 50-60 chars, Meta Description strictly 140-155 chars, 0 em-dashes
// Public page, same for every visitor: build once and serve from the CDN.
export const dynamic = "force-static";

export const metadata: Metadata = {
  title: {
    absolute: "Odisha Legal Heir Affidavit Format | WillDrafting.in", // 52 characters
  },
  description:
    "Download free Odisha legal heir affidavit format for Tahasildar and Bhulekh RoR mutation under Odisha Miscellaneous Certificates Rules 2019.", // 140 characters
  keywords: [
    "odisha legal heir affidavit format for ror",
    "odisha tahasildar legal heir declaration sample",
    "bhulekh odisha inheritance affidavit format",
    "ror correction affidavit draft odisha",
    "odia legal heir affidavit format",
    "odisha miscellaneous certificates rules 2019 form ii",
    "no partition suit pending declaration odisha",
    "bhubaneswar tahasil legal heir affidavit",
    "odisha survey and settlement act 1958 ror mutation",
    "form 2 legal heir certificate affidavit odisha",
    "tahasildar hearing checklist odisha mutation",
    "ama legal solutions odisha revenue lawyer",
  ],
  alternates: {
    canonical:
      "https://www.willdrafting.in/templates/odisha-legal-heir-declaration-affidavit-format",
    languages: {
      "en-IN":
        "https://www.willdrafting.in/templates/odisha-legal-heir-declaration-affidavit-format",
      "x-default":
        "https://www.willdrafting.in/templates/odisha-legal-heir-declaration-affidavit-format",
    },
  },
  openGraph: {
    title: "Odisha Legal Heir Affidavit Format | WillDrafting.in",
    description:
      "Download free Odisha legal heir affidavit format for Tahasildar and Bhulekh RoR mutation under Odisha Miscellaneous Certificates Rules 2019.",
    url: "https://www.willdrafting.in/templates/odisha-legal-heir-declaration-affidavit-format",
    siteName: "WillDrafting.in",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "https://www.willdrafting.in/images/odisha-legal-heir-declaration-affidavit-format-og.jpg",
        width: 1200,
        height: 675,
        alt: "Odisha Legal Heir Affidavit Format English and Odia Template for Bhulekh RoR Mutation",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@willdrafting",
    creator: "@willdrafting",
    title: "Odisha Legal Heir Affidavit Format | WillDrafting.in",
    description:
      "Download free Odisha legal heir affidavit format for Tahasildar and Bhulekh RoR mutation under Odisha Miscellaneous Certificates Rules 2019.",
    images: [
      "https://www.willdrafting.in/images/odisha-legal-heir-declaration-affidavit-format-og.jpg",
    ],
  },
  robots: {
    index: true,
    follow: true,
    "max-snippet": -1,
    "max-image-preview": "large",
    "max-video-preview": -1,
  },
};

export default function OdishaLegalHeirAffidavitPage() {
  const canonicalUrl =
    "https://www.willdrafting.in/templates/odisha-legal-heir-declaration-affidavit-format";
  const imageUrl =
    "https://www.willdrafting.in/images/odisha-legal-heir-declaration-affidavit-format-og.jpg";

  const schemaGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://www.willdrafting.in/#organization",
        name: "WillDrafting.in",
        url: "https://www.willdrafting.in",
        logo: "https://www.willdrafting.in/Logofinal.svg",
        parentOrganization: {
          "@type": "LegalService",
          name: "AMA Legal Solutions",
          url: "https://www.amalegalsolutions.com",
        },
      },
      {
        "@type": "WebPage",
        "@id": `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: "Odisha Legal Heir Affidavit Format | WillDrafting.in",
        description:
          "Download free Odisha legal heir affidavit format for Tahasildar and Bhulekh RoR mutation under Odisha Miscellaneous Certificates Rules 2019.",
        isPartOf: {
          "@type": "WebSite",
          "@id": "https://www.willdrafting.in/#website",
          name: "WillDrafting.in",
          url: "https://www.willdrafting.in",
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${canonicalUrl}#breadcrumb`,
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
            name: "Templates",
            item: "https://www.willdrafting.in/templates",
          },
          {
            "@type": "ListItem",
            position: 3,
            name: "Odisha Legal Heir Declaration Affidavit Format",
            item: canonicalUrl,
          },
        ],
      },
      {
        "@type": ["Article", "DigitalDocument"],
        "@id": `${canonicalUrl}#document`,
        headline: "Odisha Legal Heir Affidavit Format: English & Odia RoR Guide",
        name: "Odisha Legal Heir Declaration Affidavit Format (English and Odia)",
        url: canonicalUrl,
        description:
          "Bilingual English and Odia legal heir affidavit format for Odisha e-District Form No. II, mandatory no-partition-suit declaration, and Bhulekh RoR mutation.",
        fileFormat: "text/html",
        isAccessibleForFree: true,
        inLanguage: ["en-IN", "or-IN"],
        datePublished: "2026-11-12",
        dateModified: "2026-11-12",
        image: imageUrl,
        author: {
          "@type": "Person",
          name: "Advocate Anuj Anand Malik",
          jobTitle: "Senior Estate Counsel",
          url: "https://www.willdrafting.in/about-us",
        },
        creator: {
          "@type": "Organization",
          name: "WillDrafting.in",
        },
        publisher: {
          "@type": "LegalService",
          name: "AMA Legal Solutions",
          url: "https://www.amalegalsolutions.com",
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${canonicalUrl}#faq`,
        mainEntity: [
          {
            "@type": "Question",
            name: "Why is the no civil suit pending line needed in an Odisha legal heir affidavit?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Under the Odisha Miscellaneous Certificates Rules, 2019, a Tahasildar can issue Form No. II only in undisputed cases. If a civil or partition suit is pending, the revenue officer lacks power to decide title and will reject or cancel the file.",
            },
          },
          {
            "@type": "Question",
            name: "What stamp paper value is required for a legal heir affidavit in Odisha?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Under Schedule I-A, Article 4 of the Indian Stamp Act as amended in Odisha, the base stamp duty for an affidavit is Rs. 10. Many local notary desks in Bhubaneswar and Cuttack use Rs. 10 or Rs. 20 stamp paper, while pension and court affidavits are exempt.",
            },
          },
          {
            "@type": "Question",
            name: "Do I need both English and Odia drafts for Bhubaneswar Tahasil RoR mutation?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Online portals accept English PDFs, while the local Revenue Inspector (RI) and village record clerks check facts faster in Odia. Filing both English and Odia declarations stops clerk queries during spot inquiry.",
            },
          },
          {
            "@type": "Question",
            name: "How do I update Bhulekh RoR after my mother's death in Odisha?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Collect the death certificate, Form No. II Legal Heir Certificate, Hal Khatiyan copy, and up-to-date Khajana receipt. Apply online on the Odisha Revenue Services portal so the Tahasildar opens a mutation case and issues a Form 3 notice.",
            },
          },
          {
            "@type": "Question",
            name: "Who are the legal heirs of a deceased Hindu mother under Section 15 HSA?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Under Section 15(1) of the Hindu Succession Act, 1956, a Hindu woman's self-acquired property passes equally to her sons, daughters (including married daughters), and husband. Property inherited from her parents or in-laws follows Section 15(2) if she leaves no children.",
            },
          },
          {
            "@type": "Question",
            name: "Can a Form No. II Legal Heir Certificate alone divide disputed ancestral land?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "No. Form No. II under the 2019 Rules identifies surviving family members for pensions, arrears, bank dues, and undisputed records. It does not decide disputed title or replace a registered partition deed or civil court decree.",
            },
          },
          {
            "@type": "Question",
            name: "What can I do if the Tahasildar rejects my legal heir or RoR application?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "If the Tahasildar rejects Form No. II under the 2019 Rules or refuses RoR mutation under Section 15 of the Odisha Survey and Settlement Act, 1958, you can file an appeal before the Sub-Collector within 30 days of the order.",
            },
          },
          {
            "@type": "Question",
            name: "Is probate of a Will compulsory in Odisha for Bhulekh RoR mutation?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "No. Under Section 213 and Section 57 of the Indian Succession Act, 1925, probate is not compulsory in Odisha. Heirs can present a valid registered Will and death certificate directly before the Tahasildar for RoR name transfer.",
            },
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaGraph) }}
      />
      <div className="min-h-screen bg-[#FAF7F0] text-[#172228] antialiased">
        <Navbar />
        <OdishaLegalHeirClient />
        <Footer />
      </div>
    </>
  );
}
