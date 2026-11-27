const configuredBaseUrl = import.meta.env.VITE_PUBLIC_BASE_URL?.trim();
export const PUBLIC_BASE_URL = (configuredBaseUrl || window.location.origin).replace(/\/+$/, "");
export const PUBLIC_HOST = new URL(PUBLIC_BASE_URL).host;
export const BOGOTA_PROFILE_PATH = "/p/wiam-mini-manage";

export const ORDER_CONTACTS = {
  whatsappUrl: "https://wa.me/213673260658",
  primaryPhone: {
    href: "tel:+213673260658",
    display: "+213 673 26 06 58",
  },
  secondaryPhone: {
    href: "tel:+213555727938",
    display: "+213 555 72 79 38",
  },
  email: "skillet086@gmail.com",
} as const;

export const SUPPORT_EMAIL = ORDER_CONTACTS.email;
