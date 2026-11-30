"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { track } from "@vercel/analytics";
import { MessageCircle, Phone } from "lucide-react";
import {
  SUPPORT_PHONE,
  formatPhone,
  hasPhone,
  hasWhatsApp,
  whatsappUrl,
} from "@/lib/contactChannels";

type Placement = "floating" | "checkout" | "contact_page";

function trackContact(channel: "whatsapp" | "call", placement: Placement) {
  try {
    track("contact_click", {
      channel,
      placement,
      page: typeof window !== "undefined" ? window.location.pathname : "/",
    });
  } catch {
    // analytics must never block the click
  }
}

/**
 * WhatsApp opens from a button, not an <a href>, so the site-wide control does not add an
 * external outlink to every page (SEO_AUDIT_RULES.md, section 5).
 */
function openWhatsApp(placement: Placement) {
  trackContact("whatsapp", placement);
  window.open(whatsappUrl(), "_blank", "noopener,noreferrer");
}

/** Pages where the visitor is already working inside the product or an admin screen. */
const HIDDEN_PREFIXES = ["/start/", "/dashboard", "/authority", "/nullify", "/print", "/login", "/complete-profile"];

/** Site-wide call / WhatsApp control, fixed to the bottom-right corner. */
export default function FloatingContact() {
  const pathname = usePathname() || "/";
  if (!hasPhone && !hasWhatsApp) return null;
  if (HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix))) return null;

  return (
    <div
      className="fixed right-3 z-[900] flex items-center gap-2 sm:right-5"
      style={{ bottom: "calc(0.9rem + env(safe-area-inset-bottom, 0px))" }}
    >
      {hasPhone && (
        <a
          href={`tel:+${SUPPORT_PHONE}`}
          onClick={() => trackContact("call", "floating")}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#172228]/15 bg-white px-3.5 text-[13px] font-semibold text-[#172228] shadow-[0_6px_20px_rgba(23,34,40,0.16)] transition-colors hover:border-[#172228]/40"
        >
          <Phone className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">Call us</span>
        </a>
      )}
      {hasWhatsApp && (
        <button
          type="button"
          onClick={() => openWhatsApp("floating")}
          className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0B7A6E] px-4 text-[13px] font-semibold text-white shadow-[0_6px_20px_rgba(11,122,110,0.32)] transition-colors hover:bg-[#096459]"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span>WhatsApp us</span>
        </button>
      )}
    </div>
  );
}

/** One line of help for places where a visitor may hesitate (checkout, contact page). */
export function InlineContact({
  placement,
  lead = "Questions before you pay?",
  className = "",
}: {
  placement: Exclude<Placement, "floating">;
  lead?: string;
  className?: string;
}) {
  if (!hasPhone && !hasWhatsApp) return null;

  return (
    <p className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.82rem] leading-snug text-[#55636D] ${className}`}>
      <span>{lead}</span>
      {hasWhatsApp && (
        <button
          type="button"
          onClick={() => openWhatsApp(placement)}
          className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[#0B7A6E] hover:text-[#096459]"
        >
          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>WhatsApp us</span>
        </button>
      )}
      {hasPhone && hasWhatsApp && <span aria-hidden="true">or</span>}
      {hasPhone && (
        <a
          href={`tel:+${SUPPORT_PHONE}`}
          onClick={() => trackContact("call", placement)}
          className="inline-flex items-center gap-1 font-semibold text-[#172228] hover:text-[#C65378]"
        >
          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Call {formatPhone(SUPPORT_PHONE)}</span>
        </a>
      )}
    </p>
  );
}
