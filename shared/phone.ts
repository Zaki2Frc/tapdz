const ARABIC_INDIC = "٠١٢٣٤٥٦٧٨٩";
const EASTERN_ARABIC_INDIC = "۰۱۲۳۴۵۶۷۸۹";

/** Normalizes an Algerian mobile number (05/06/07 + 8 digits, also +213 / 00213) to local 10-digit form, or null. */
export function normalizeAlgerianMobile(input: string): string | null {
  const ascii = input
    .replace(/[٠-٩]/g, d => String(ARABIC_INDIC.indexOf(d)))
    .replace(/[۰-۹]/g, d => String(EASTERN_ARABIC_INDIC.indexOf(d)))
    .replace(/[\s().\-]/g, "");
  const match = ascii.match(/^(?:\+213|00213|0)([5-7]\d{8})$/);
  return match ? `0${match[1]}` : null;
}

/** 0556701655 -> 0556 70 16 55 */
export function formatAlgerianMobile(local: string): string {
  return /^0[5-7]\d{8}$/.test(local) ? `${local.slice(0, 4)} ${local.slice(4, 6)} ${local.slice(6, 8)} ${local.slice(8)}` : local;
}

/** 0556701655 -> +213556701655 for tel: links */
export function toDialableAlgerian(local: string): string {
  return /^0[5-7]\d{8}$/.test(local) ? `+213${local.slice(1)}` : local;
}
