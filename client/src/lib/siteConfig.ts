const configuredBaseUrl = import.meta.env.VITE_PUBLIC_BASE_URL?.trim();
export const PUBLIC_BASE_URL = (configuredBaseUrl || window.location.origin).replace(/\/+$/, "");
export const PUBLIC_HOST = new URL(PUBLIC_BASE_URL).host;
export const BOGOTA_PROFILE_PATH = "/p/wiam-mini-manage";

export const SUPPORT_EMAIL = "skillet086@gmail.com";
