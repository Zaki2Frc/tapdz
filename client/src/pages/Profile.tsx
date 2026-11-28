import { useState, type MouseEvent } from "react";
import { ArrowLeft, CalendarDays, Check, ContactRound, Globe2, Mail, MapPin, MessageCircle, Phone, Share2 } from "lucide-react";
import { Link, useRoute } from "wouter";
import { toast } from "sonner";
import { bogotaMenu } from "@/lib/bogotaMenu";
import { trpc } from "@/lib/trpc";
import { PUBLIC_BASE_URL } from "@/lib/siteConfig";
import { formatAlgerianMobile, normalizeAlgerianMobile, toDialableAlgerian } from "@shared/phone";
import NotFound from "./NotFound";
import { LanguageSwitcher, offlineCopy, useLocale } from "@/lib/i18n";

type ProfileData = {
  initials: string;
  category: string;
  name: string;
  role: string;
  bio: string;
  phone: string;
  phoneDisplay: string;
  email: string;
  location: string;
  address: string;
  mapUrl: string;
  whatsapp: string;
  avatarUrl?: string;
  links?: Array<{ id: number; label: string; url: string }>;
  items?: Array<{ id: number; kind: string; label: string; url?: string }>;
  media?: Array<{ id: number; mediaType: string; url: string; altText?: string | null }>;
  messengerUrl?: string;
  website?: string;
  websiteLabel?: string;
  details: Array<{ label: string; value: string }>;
  services: Array<{ label: string; value: string }>;
};

function escapeVCardText(value: string) {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function toWhatsAppNumber(value: string) {
  const normalized = normalizeAlgerianMobile(value);
  if (normalized) return toDialableAlgerian(normalized).replace(/\D/g, "");
  return value.replace(/\D/g, "").replace(/^00/, "");
}

function toTelephoneNumber(value: string) {
  const normalized = normalizeAlgerianMobile(value);
  if (normalized) return toDialableAlgerian(normalized);
  const digits = value.replace(/\D/g, "");
  if (value.trim().startsWith("00")) return `+${digits.slice(2)}`;
  return value.trim().startsWith("+") || digits.startsWith("213") ? `+${digits}` : digits;
}

function isExternalUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function isSafeMediaUrl(value: string) {
  return (/^https:\/\//i.test(value) && isExternalUrl(value)) || (value.startsWith("/manus-storage/") && !value.includes(".."));
}

function safeHexColor(value: string | undefined) {
  return value && /^#[0-9a-f]{6}$/i.test(value) ? value : undefined;
}

const karim: ProfileData = {
  initials: "KB", category: "SAMPLE PROFILE · CREATIVE STUDIO · ALGIERS", name: "Karim Bensalem", role: "Brand designer & founder at Studio K", bio: "I help ambitious Algerian brands look as good as the work behind them.", phone: "213550000000", phoneDisplay: "+213 550 000 000", email: "hello@studiok.dz", location: "Hydra, Algiers", address: "Hydra, Algiers", mapUrl: "https://maps.google.com/?q=Hydra+Algiers", whatsapp: "213550000000", website: "https://karimbensalem.com", websiteLabel: "karimbensalem.com", details: [], services: [{ label: "Brand identity", value: "from 120,000 DZD" }, { label: "Digital experience", value: "from 180,000 DZD" }, { label: "Creative direction", value: "Let's talk" }]
};

const wiam: ProfileData = {
  initials: "B", category: "BOGOTA · SIDI BEL ABBÈS", name: "Bogota", role: "Restaurant · Dine-in & outdoor seating", bio: "A welcoming place to eat in Sidi Bel Abbès. Contact us, find the restaurant, or save the business details in one tap.", phone: "213556701655", phoneDisplay: "0556 70 16 55", email: "bouguettayameh24@gmail.com", location: "Sidi Bel Abbès, Algeria", address: "place wiam en face mini manage , Sidi Bel Abbès, Algeria, 22000", mapUrl: "https://www.google.com/maps/search/?api=1&query=Place%20Wiam%20en%20face%20Mini%20Manage%2C%20Sidi%20Bel%20Abb%C3%A8s%2C%20Algeria",   whatsapp: "213556701655", messengerUrl: "https://www.facebook.com/share/1e8N8jGkKo/", details: [{ label: "Location", value: "Sidi Bel Abbès, Algeria" }], services: [{ label: "Specialties", value: "Dine-in · Outdoor seating" }]
};

export default function Profile() {
  const [, params] = useRoute("/p/:slug");
  const [whatsappUrl, setWhatsappUrl] = useState("");
  const [inquiryError, setInquiryError] = useState("");
  const { locale } = useLocale();
  const slug = params?.slug || "karim";
  const isWiam = slug === "wiam-mini-manage";
  const isKarim = slug === "karim";
  const storedProfileQuery = trpc.profiles.publicBySlug.useQuery({ slug }, { enabled: !isWiam && !isKarim, networkMode: "always" });
  const profileImageQuery = trpc.profileImages.bySlug.useQuery({ slug }, { enabled: isWiam, networkMode: "always" });
  const createInquiry = trpc.cardInquiries.create.useMutation({
    onError: error => toast.error(error.message),
  });
  const createCustomerInquiry = trpc.customerInquiries.create.useMutation({
    onError: error => setInquiryError(error.message),
  });
  const trackProfile = trpc.profiles.track.useMutation({
    onError: error => toast.error(error.message),
  });
  const storedProfile = storedProfileQuery.data?.profile;
  const storedLinks = storedProfileQuery.data?.links ?? [];
  const rawPhone = storedProfile?.whatsapp || storedProfile?.phone || "";
  const localPhone = normalizeAlgerianMobile(rawPhone);
  const dynamicPhone = localPhone ? toDialableAlgerian(localPhone).replace(/\D/g, "") : toWhatsAppNumber(rawPhone);
  const dynamicPhoneDisplay = localPhone ? formatAlgerianMobile(localPhone) : rawPhone;
  const data: ProfileData | null = isWiam ? wiam : isKarim ? karim : storedProfile ? {
    initials: storedProfile.displayName.slice(0, 2).toUpperCase(),
    category: storedProfile.company?.toUpperCase() || "TAPDZ PROFILE",
    name: storedProfile.displayName,
    role: storedProfile.title || storedProfile.company || "Business profile",
    bio: storedProfile.bio || "",
    phone: rawPhone,
    phoneDisplay: dynamicPhoneDisplay,
    whatsapp: dynamicPhone,
    email: storedProfile.email || "",
    location: storedProfile.location || "",
    address: storedProfile.location || "",
    mapUrl: storedProfile.location ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(storedProfile.location)}` : "",
    avatarUrl: storedProfile.avatarUrl && isSafeMediaUrl(storedProfile.avatarUrl) ? storedProfile.avatarUrl : "",
    website: storedProfile.website && isExternalUrl(storedProfile.website) ? storedProfile.website : undefined,
    websiteLabel: storedProfile.website && isExternalUrl(storedProfile.website) ? storedProfile.website : undefined,
    links: storedLinks.filter(link => isExternalUrl(link.url)).map(link => ({ id: link.id, label: link.label, url: link.url })),
    items: storedProfileQuery.data?.items.reduce<NonNullable<ProfileData["items"]>>((items, item) => {
      if (item.kind === "section") items.push({ id: item.id, kind: item.kind, label: item.label });
      else if (item.kind === "link" && item.url && isExternalUrl(item.url)) items.push({ id: item.id, kind: item.kind, label: item.label, url: item.url });
      return items;
    }, []) ?? [],
    media: storedProfileQuery.data?.media.filter(media => isSafeMediaUrl(media.url)).map(media => ({ id: media.id, mediaType: media.mediaType, url: media.url, altText: media.altText })) ?? [],
    details: [],
    services: [],
  } : null;
  const profileImage = isWiam ? profileImageQuery.data?.avatarUrl || "" : data?.avatarUrl || "";
  const profileTheme = storedProfile?.theme;
  const primaryColor = safeHexColor(profileTheme?.primaryColor);
  const backgroundColor = safeHexColor(profileTheme?.backgroundColor);

  if (!isWiam && !isKarim && storedProfileQuery.isLoading) {
    return <div className="public-profile-page"><main className="profile-status"><h1>Loading profile…</h1></main></div>;
  }
  if (!isWiam && !isKarim && storedProfileQuery.isError) {
    return <div className="public-profile-page"><main className="profile-status"><h1>Profile unavailable</h1><p>We couldn’t load this profile. Please try again.</p><button className="outline-button" onClick={() => void storedProfileQuery.refetch()}>Try again</button></main></div>;
  }
  if (!data) return <NotFound />;

  const profileUrl = `${PUBLIC_BASE_URL}/p/${slug}`;
  const preventExternalWhenOffline = (event: MouseEvent<HTMLDivElement>) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const anchor = target.closest("a[href]");
    if (!(anchor instanceof HTMLAnchorElement)) return;
    const url = new URL(anchor.href);
    const externalWebLink = url.origin !== window.location.origin && /^https?:$/.test(url.protocol);
    if (!navigator.onLine && externalWebLink) {
      event.preventDefault();
      toast.info(offlineCopy[locale].externalAction);
      return;
    }
    if (navigator.onLine && storedProfile) trackProfile.mutate({ profileId: storedProfile.id, eventType: "click", target: anchor.getAttribute("href")?.slice(0, 80) });
  };
  const whatsappNumber = toWhatsAppNumber(data.whatsapp || data.phone);
  const telephoneNumber = toTelephoneNumber(data.phone);
  const downloadVCard = () => {
    const nameParts = data.name.trim().split(/\s+/);
    const familyName = nameParts.pop() || data.name;
    const givenName = nameParts.join(" ");
    const vcard = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `N:${escapeVCardText(familyName)};${escapeVCardText(givenName)};;;`,
      `FN:${escapeVCardText(data.name)}`,
      `ORG:${escapeVCardText(data.name)}`,
      `TITLE:${escapeVCardText(data.role)}`,
      `TEL;TYPE=CELL:${escapeVCardText(telephoneNumber)}`,
      `EMAIL:${escapeVCardText(data.email)}`,
      `ADR;TYPE=WORK:;;${escapeVCardText(data.address)};${escapeVCardText(data.location)};;;Algeria`,
      "END:VCARD",
    ].join("\r\n");
    const blob = new Blob([vcard], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${slug}.vcf`;
    anchor.hidden = true;
    document.body.appendChild(anchor);
    anchor.click();
    window.setTimeout(() => {
      anchor.remove();
      URL.revokeObjectURL(url);
    }, 1000);
    toast.success("Contact card downloaded");
  };
  const shareProfile = async () => {
    if (navigator.share) await navigator.share({ title: `${data.name} · TapDZ`, text: `Connect with ${data.name}`, url: profileUrl });
    else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(profileUrl); toast.success("Profile link copied"); }
    else toast.error("Sharing is not available in this browser.");
  };
  const submitLead = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") || "").trim();
    const phone = String(form.get("phone") || "").trim();
    const message = String(form.get("message") || "").trim();
    const text = `Hello ${data.name}, my name is ${name}. My phone number is ${phone}. ${message}`;
    const fallbackUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
    if (isWiam) {
      setInquiryError("");
      createCustomerInquiry.mutate({
        profileSlug: "wiam-mini-manage",
        customerName: name,
        customerPhone: phone,
        message,
      }, {
        onSuccess: () => setWhatsappUrl(""),
        onError: () => setWhatsappUrl(fallbackUrl),
      });
      return;
    }
    if (storedProfile) createInquiry.mutate({
      profileId: storedProfile.id,
      inquiryType: "contact",
      customerName: name,
      customerPhone: phone,
      message,
    });
    setWhatsappUrl(fallbackUrl);
  };

  return <div className="public-profile-page" onClick={preventExternalWhenOffline}>
    <div className="profile-nav"><Link href="/" className="brand"><span className="profile-brand-mark">⌁</span><span>TAP<span>DZ</span></span></Link><LanguageSwitcher /><Link href="/" className="back-link"><ArrowLeft size={15} /> TapDZ home</Link></div>
    <main className="public-profile-shell">
      <section className="public-profile-card" style={backgroundColor ? { backgroundColor } : undefined}>
        <div className="public-cover" style={primaryColor ? { background: `linear-gradient(135deg, ${primaryColor}, #162839)` } : undefined}>
          {storedProfile?.coverUrl && isSafeMediaUrl(storedProfile.coverUrl) && <img className="public-cover-image" src={storedProfile.coverUrl} alt="" />}
        </div>
        <div className="public-card-content">
          <div className="public-head"><div className="avatar avatar-public">{profileImage ? <img src={profileImage} alt={`${data.name} profile`} /> : data.initials}</div><button className="icon-button" onClick={() => void shareProfile()} aria-label="Share profile"><Share2 size={18} /></button></div>
          <span className="eyebrow">{data.category}</span><h1>{data.name}</h1><p className="public-role">{data.role}</p><p className="public-bio">{data.bio}</p>
          <div className="public-primary-actions">{whatsappNumber && <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer"><MessageCircle size={18} /> WhatsApp</a>}{data.phone && <a className="outline" href={`tel:${telephoneNumber}`}><Phone size={17} /> Call</a>}</div>
          <button className="save-contact" onClick={downloadVCard}><ContactRound size={16} /> Save contact</button>
          <div className="profile-detail-list">{data.website && <a href={data.website} target="_blank" rel="noreferrer"><Globe2 size={17} /> {data.websiteLabel}</a>}{data.phone && <a href={`tel:${telephoneNumber}`}><Phone size={17} /> {data.phoneDisplay}</a>}{data.email && <a href={`mailto:${data.email}`}><Mail size={17} /> {data.email}</a>}{data.mapUrl && <a href={data.mapUrl} target="_blank" rel="noreferrer"><MapPin size={17} /> {data.address}</a>}{data.links?.map(link => <a href={link.url} key={`legacy-${link.id}`} target="_blank" rel="noreferrer"><Globe2 size={17} /> {link.label}</a>)}{data.items?.map(item => item.kind === "section" ? <strong className="public-link-section" key={`item-${item.id}`}>{item.label}</strong> : item.url ? <a href={item.url} key={`item-${item.id}`} target="_blank" rel="noreferrer"><Globe2 size={17} /> {item.label}</a> : null)}{data.messengerUrl && <a href={data.messengerUrl} target="_blank" rel="noreferrer"><MessageCircle size={17} /> Facebook · Bogota</a>}</div>
          {data.media?.some(media => media.mediaType === "image" || media.mediaType === "video") && <div className="public-media-gallery">{data.media.filter(media => media.mediaType === "image" || media.mediaType === "video").map(media => media.mediaType === "image" ? <img key={media.id} src={media.url} alt={media.altText || data.name} loading="lazy" /> : <a key={media.id} href={media.url} target="_blank" rel="noreferrer">{media.altText || "View video"}</a>)}</div>}
          {(data.messengerUrl || whatsappNumber) && <div className="social-row"><a href={data.messengerUrl || "#message"} target={data.messengerUrl ? "_blank" : undefined} rel="noreferrer" aria-label={isWiam ? "Facebook" : "Messenger"}><MessageCircle size={18} /></a></div>}
        </div>
      </section>
      <section className="public-profile-side">
        <div className="side-card booking-card"><div className="side-card-icon"><CalendarDays size={19} /></div><div><span className="eyebrow">{isWiam ? "BOGOTA" : isKarim ? "LET'S WORK TOGETHER" : data.category}</span><h2>{isWiam ? "Make your visit easier." : isKarim ? "Have a project in mind?" : `Connect with ${data.name}.`}</h2><p>{isWiam ? "Contact the restaurant, find the address, or save the business details in one tap." : isKarim ? "Book a 20-minute discovery call and tell me what you're building." : data.bio}</p></div>{isWiam || isKarim ? <a className="side-button" href={isWiam ? `tel:${telephoneNumber}` : "#message"}>{isWiam ? "Call the restaurant" : "Book a call"} <span>↗</span></a> : data.phone && <a className="side-button" href={`tel:${telephoneNumber}`}>Call {data.name} <span>↗</span></a>}</div>
        {isWiam && <div className="side-card service-card"><div className="side-card-header"><span className="eyebrow">DETAILS</span><span className="language-chip">BOGOTA</span></div>{data.details.map(detail => <div className="service-row" key={detail.label}><span>{detail.label}</span><b>{detail.value}</b></div>)}</div>}
        {data.services.length > 0 && <div className="side-card service-card"><div className="side-card-header"><span className="eyebrow">{isWiam ? "SERVICES" : "WHAT I DO"}</span><span className="language-chip">EN · FR · AR</span></div>{data.services.map(service => <div className="service-row" key={service.label}><span>{service.label}</span><b>{service.value}</b></div>)}</div>}
        {isWiam && <div className="side-card service-card"><div className="side-card-header"><span className="eyebrow">CONTACT INFO</span><span className="language-chip">DIRECT</span></div><div className="service-row"><span>Phone</span><b>{data.phoneDisplay}</b></div><div className="service-row"><span>Email</span><b>{data.email}</b></div><div className="service-row"><span>Facebook</span><b>Bogota</b></div></div>}
        {isWiam && <div className="side-card menu-card"><div className="side-card-header"><span className="eyebrow">MENU</span><span className="language-chip">DA</span></div><h2>What would you like to eat?</h2><p className="menu-intro">Browse Bogota’s menu and prices.</p>{bogotaMenu.map(category => <div className="menu-category" key={category.name}><h3>{category.name}</h3>{category.items.map(item => <div className="menu-item" key={`${category.name}-${item.name}`}><div><strong>{item.name}</strong>{item.description && <small>{item.description}</small>}</div><b>{item.price} DA</b></div>)}</div>)}</div>}
        {isWiam && <div className="side-card offers-card"><div className="side-card-header"><span className="eyebrow">OFFERS</span><span className="language-chip">BOGOTA</span></div><h2>Offers for our clients.</h2><p>New Bogota offers will appear here when the restaurant activates one.</p><a className="side-button" href="#message">Ask about today’s offer <span>↗</span></a></div>}
        {whatsappNumber && <div className="side-card message-card" id="message"><span className="eyebrow">SEND A MESSAGE</span>{isWiam && createCustomerInquiry.isSuccess ? <div className="sent-state"><div className="sent-check"><Check /></div><h2>Inquiry sent.</h2><p>Your message was saved and the restaurant owner was notified.</p></div> : whatsappUrl ? <div className="sent-state"><h2>{inquiryError ? "We couldn’t send your inquiry." : "Message ready."}</h2>{inquiryError && <p role="alert">{inquiryError}</p>}<p>{inquiryError ? "Please contact the restaurant directly on WhatsApp instead." : `Your name and phone number are included. Send the prepared message in WhatsApp to reach ${data.name}.`}</p><a className="side-button" href={whatsappUrl} target="_blank" rel="noreferrer">Open WhatsApp <span>↗</span></a><button onClick={() => { setWhatsappUrl(""); setInquiryError(""); }}>Edit message</button></div> : <form onSubmit={submitLead}><label className="form-label" htmlFor="customer-name">What name should {data.name} use for you?</label><input id="customer-name" name="name" required minLength={2} maxLength={140} placeholder="Your preferred name" /><label className="form-label" htmlFor="customer-phone">Your phone number</label><input id="customer-phone" name="phone" required minLength={8} maxLength={40} type="tel" inputMode="tel" autoComplete="tel" placeholder="Your phone number" /><label className="form-label" htmlFor="customer-message">Your message</label><textarea id="customer-message" name="message" required minLength={3} maxLength={2000} placeholder={`Tell ${data.name} how we can help`} rows={3} />{inquiryError && <p role="alert">{inquiryError}</p>}<button className="side-button" type="submit" disabled={createCustomerInquiry.isPending}>{createCustomerInquiry.isPending ? "Sending…" : isWiam ? "Send inquiry" : "Prepare WhatsApp message"} <span>↗</span></button></form>}</div>}
        <div className="profile-legal"><span><span className="profile-brand-mark">⌁</span> Powered by <strong>TapDZ</strong></span><span>Profile: {slug}</span></div>
      </section>
    </main>
  </div>;
}
