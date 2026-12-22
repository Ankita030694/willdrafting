/** Country calling codes offered on the lead forms. India first, then the places most NRIs write from. */
export interface DialCode {
  country: string;
  code: string;
}

export const DIAL_CODES: readonly DialCode[] = [
  { country: "India", code: "91" },
  { country: "United States", code: "1" },
  { country: "United Kingdom", code: "44" },
  { country: "United Arab Emirates", code: "971" },
  { country: "Canada", code: "1" },
  { country: "Australia", code: "61" },
  { country: "Singapore", code: "65" },
  { country: "Saudi Arabia", code: "966" },
  { country: "Qatar", code: "974" },
  { country: "Kuwait", code: "965" },
  { country: "Oman", code: "968" },
  { country: "Bahrain", code: "973" },
  { country: "Germany", code: "49" },
  { country: "New Zealand", code: "64" },
  { country: "Austria", code: "43" },
  { country: "Belgium", code: "32" },
  { country: "Bhutan", code: "975" },
  { country: "Brazil", code: "55" },
  { country: "Denmark", code: "45" },
  { country: "DR Congo", code: "243" },
  { country: "Fiji", code: "679" },
  { country: "Finland", code: "358" },
  { country: "France", code: "33" },
  { country: "Greece", code: "30" },
  { country: "Guyana", code: "592" },
  { country: "Hong Kong", code: "852" },
  { country: "Indonesia", code: "62" },
  { country: "Ireland", code: "353" },
  { country: "Israel", code: "972" },
  { country: "Italy", code: "39" },
  { country: "Jamaica", code: "1" },
  { country: "Japan", code: "81" },
  { country: "Kenya", code: "254" },
  { country: "Malaysia", code: "60" },
  { country: "Maldives", code: "960" },
  { country: "Malta", code: "356" },
  { country: "Mauritius", code: "230" },
  { country: "Mozambique", code: "258" },
  { country: "Myanmar", code: "95" },
  { country: "Nepal", code: "977" },
  { country: "Netherlands", code: "31" },
  { country: "Nigeria", code: "234" },
  { country: "Norway", code: "47" },
  { country: "Philippines", code: "63" },
  { country: "Poland", code: "48" },
  { country: "Portugal", code: "351" },
  { country: "Reunion", code: "262" },
  { country: "Russia", code: "7" },
  { country: "Saint Lucia", code: "1" },
  { country: "South Africa", code: "27" },
  { country: "Spain", code: "34" },
  { country: "Sri Lanka", code: "94" },
  { country: "Suriname", code: "597" },
  { country: "Sweden", code: "46" },
  { country: "Switzerland", code: "41" },
  { country: "Tanzania", code: "255" },
  { country: "Thailand", code: "66" },
  { country: "Trinidad and Tobago", code: "1" },
  { country: "Zambia", code: "260" },
];

export const HOME_COUNTRY = "India";

/** Saved in the lead's `state` field when the visitor lives abroad. */
export const OUTSIDE_INDIA = "Outside India";

export function dialCodeFor(country: string): string {
  return DIAL_CODES.find((d) => d.country === country)?.code ?? "91";
}

/** Longest number the visitor may type after the country code (E.164 allows 15 digits in total). */
export function maxLocalDigits(country: string): number {
  return country === HOME_COUNTRY ? 10 : 15 - dialCodeFor(country).length;
}

export function isLocalNumberComplete(country: string, digits: string): boolean {
  return country === HOME_COUNTRY ? digits.length === 10 : digits.length >= 6;
}

/** What the lead API receives: 10 digits for India, "+<code><number>" for everywhere else. */
export function toContactPhone(country: string, digits: string): string {
  if (country === HOME_COUNTRY) return digits;
  // A leading 0 is a domestic prefix abroad ("07700..." in the UK). Italy is the exception.
  const local = country === "Italy" ? digits : digits.replace(/^0+/, "");
  return `+${dialCodeFor(country)}${local}`;
}

/** Reverse of toContactPhone, for forms that start from a number we already hold. */
export function splitContactPhone(phone: string): { country: string; digits: string } {
  const digits = phone.replace(/\D/g, "");
  if (!phone.trim().startsWith("+")) return { country: HOME_COUNTRY, digits };
  const match = DIAL_CODES.find((d) => digits.startsWith(d.code));
  return match
    ? { country: match.country, digits: digits.slice(match.code.length) }
    : { country: HOME_COUNTRY, digits };
}

/** Adds the country to "Outside India" so the team knows the time zone and which rules apply. */
export function leadState(state: string, country: string): string {
  return state === OUTSIDE_INDIA && country !== HOME_COUNTRY ? `${OUTSIDE_INDIA} (${country})` : state;
}
