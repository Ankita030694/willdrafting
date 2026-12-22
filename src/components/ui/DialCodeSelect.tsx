"use client";

import React from "react";
import { DIAL_CODES, dialCodeFor } from "@/lib/dialCodes";

interface DialCodeSelectProps {
  id: string;
  /** Country name from DIAL_CODES. Names are used because several countries share +1. */
  value: string;
  onChange: (country: string) => void;
}

/** Shows only "+44" on the form, while the native list it opens shows full country names. */
export default function DialCodeSelect({ id, value, onChange }: DialCodeSelectProps) {
  return (
    <span className="dial-code-select">
      <span aria-hidden="true">+{dialCodeFor(value)} ▾</span>
      <select id={id} aria-label="Country code" value={value} onChange={(e) => onChange(e.target.value)}>
        {DIAL_CODES.map((d) => (
          <option key={d.country} value={d.country}>
            {d.country} (+{d.code})
          </option>
        ))}
      </select>
    </span>
  );
}
