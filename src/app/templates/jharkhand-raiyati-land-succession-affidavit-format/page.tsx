import React from "react";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import JharkhandRaiyatiClient from "./JharkhandRaiyatiClient";

// Screaming Frog SEO Rules: Title strictly 50-60 chars, Meta Description strictly 140-155 chars, 0 em-dashes
// Public page, same for every visitor: build once and serve from the CDN.
export const dynamic = "force-static";

export const metadata: Metadata = {
  title: {
    absolute: "Jharkhand Raiyati Land Heir Affidavit | WillDrafting", // exactly 52 characters
  },
  description:
    "Download free Jharkhand Raiyati land legal heir affidavit format for Jharbhoomi online mutation. Compliant with CNT Act Section 46 restrictions.", // exactly 144 characters
  keywords: [
    "jharkhand raiyati land heir affidavit format",
    "jharbhoomi mutation affidavit format jharkhand",
    "cnt act compliant heir declaration draft",
    "ranchi circle office dakhil kharij affidavit",
    "chota nagpur tenancy act section 46 succession",
    "santhal parganas tenancy act section 20 inheritance",
    "panji 2 correction notice draft jharkhand",
    "parishodhan jharkhand shudhi patra application",
    "dclr mutation appeal jharkhand 30 days",
    "jharkhand vanshavali legal heir affidavit format",
  ],
  alternates: {
    canonical:
      "https://www.willdrafting.in/templates/jharkhand-raiyati-land-succession-affidavit-format",
    languages: {
      "en-IN":
        "https://www.willdrafting.in/templates/jharkhand-raiyati-land-succession-affidavit-format",
      "x-default":
        "https://www.willdrafting.in/templates/jharkhand-raiyati-land-succession-affidavit-format",
    },
  },
  openGraph: {
    title: "Jharkhand Raiyati Land Heir Affidavit | WillDrafting",
    description:
      "Download free Jharkhand Raiyati land legal heir affidavit format for Jharbhoomi online mutation. Compliant with CNT Act Section 46 restrictions.",
    url: "https://www.willdrafting.in/templates/jharkhand-raiyati-land-succession-affidavit-format",
    siteName: "WillDrafting.in",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "https://www.willdrafting.in/images/jharkhand-raiyati-land-succession-affidavit-format-og.jpg",
        width: 1200,
        height: 675,
        alt: "Jharkhand Raiyati Land Heir Affidavit Format and CNT Act Guide",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@willdrafting",
    creator: "@willdrafting",
    title: "Jharkhand Raiyati Land Heir Affidavit | WillDrafting",
    description:
      "Download free Jharkhand Raiyati land legal heir affidavit format for Jharbhoomi online mutation. Compliant with CNT Act Section 46 restrictions.",
    images: [
      "https://www.willdrafting.in/images/jharkhand-raiyati-land-succession-affidavit-format-og.jpg",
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

export default function JharkhandRaiyatiAffidavitPage() {
  const canonicalUrl =
    "https://www.willdrafting.in/templates/jharkhand-raiyati-land-succession-affidavit-format";
  const imageUrl =
    "https://www.willdrafting.in/images/jharkhand-raiyati-land-succession-affidavit-format-og.jpg";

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
        name: "Jharkhand Raiyati Land Heir Affidavit | WillDrafting",
        description:
          "Download free Jharkhand Raiyati land legal heir affidavit format for Jharbhoomi online mutation. Compliant with CNT Act Section 46 restrictions.",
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
            name: "Jharkhand Raiyati Land Succession Affidavit Format",
            item: canonicalUrl,
          },
        ],
      },
      {
        "@type": ["Article", "DigitalDocument"],
        "@id": `${canonicalUrl}#document`,
        headline: "Jharkhand Raiyati Land Succession Affidavit Format & CNT Act Guide",
        name: "Jharkhand Raiyati Land Heir Affidavit Format (CNT & SPT Act Compliant)",
        url: canonicalUrl,
        description:
          "Legal heir affidavit format for Jharkhand Jharbhoomi online Dakhil-Kharij mutation, with Section 46 CNT Act and Section 20 SPT Act compliance, Panji-2 correction notice, and DCLR appeal roadmap.",
        fileFormat: "text/html",
        isAccessibleForFree: true,
        inLanguage: "en-IN",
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
            name: "Why did the Ranchi Circle Officer reject my Raiyati land mutation under the CNT Act?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Circle Officers reject Jharbhoomi mutation applications when the file does not state the recorded Raiyat's community status under Section 46 of the Chota Nagpur Tenancy Act, 1908, or leaves out Khata, Plot, and Panji-2 details. A clear affidavit stating natural bloodline inheritance and non-alienation fixes this objection.",
            },
          },
          {
            "@type": "Question",
            name: "Does Section 46 of the CNT Act block normal inheritance by legal heirs?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "No. Section 46 of the Chota Nagpur Tenancy Act, 1908 restricts voluntary transfers like sales, gifts, or mortgages of ST, SC, or BC Raiyati land without Deputy Commissioner permission. Natural bloodline inheritance after the Raiyat's death is not a prohibited transfer and does not need DC permission.",
            },
          },
          {
            "@type": "Question",
            name: "Can tribal Raiyati land in Jharkhand be given to a non-tribal by Will?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "No. Under Section 46 of the CNT Act and Section 20 of the Santhal Parganas Tenancy Act, 1949, transferring Scheduled Tribe Raiyati land to a non-tribal person by sale, gift, or Will is strictly barred and void. Under Section 71A of the CNT Act, the Deputy Commissioner can restore illegally transferred tribal land.",
            },
          },
          {
            "@type": "Question",
            name: "What stamp paper value is needed for a Jharkhand Raiyati heir affidavit?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Under Article 4 of the Indian Stamp Act as applied in Jharkhand, a general non-judicial affidavit uses Rs. 20 or Rs. 50 e-stamp paper, though many Ranchi and Dhanbad banks or Circle Offices prefer Rs. 50 or Rs. 100 e-stamp paper signed before a Notary Public or Executive Magistrate.",
            },
          },
          {
            "@type": "Question",
            name: "How do I fix a missing or wrong Panji-2 record before filing Jharbhoomi mutation?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "If your ancestor's Khata number, Plot number, or area (rakba) is wrong or missing in online Register-II (Panji-2), file a Panji-2 Correction Notice before the Circle Officer and submit a request on the Jharkhand Parishodhan portal with old Khatiyan and Laggan rent receipts so the CO issues a Shudhi Patra.",
            },
          },
          {
            "@type": "Question",
            name: "What is the time limit to appeal a Circle Officer mutation rejection in Jharkhand?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Under Jharkhand mutation rules adapted from the Bihar Land Mutation Act, 2011, you must file a Mutation Appeal before the Deputy Collector Land Reforms (DCLR) within 30 days of the Circle Officer's rejection order. If late, attach a formal delay condonation petition showing valid cause.",
            },
          },
          {
            "@type": "Question",
            name: "Are married daughters included in the Jharkhand Vanshavali and heir affidavit?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "For non-tribal Hindu families governed by the Hindu Succession Act, 1956, married daughters hold equal Class I shares under Vineeta Sharma (2020) and must be named in the Vanshavali. For Scheduled Tribe families, inheritance follows recorded tribal customary law unless excluded by statute.",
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
        <JharkhandRaiyatiClient />
        <Footer />
      </div>
    </>
  );
}
