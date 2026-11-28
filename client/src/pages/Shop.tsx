import { useEffect, useMemo, useState } from "react";
import { Download, ExternalLink, MessageCircle, QrCode, Smartphone, Sparkles } from "lucide-react";
import QRCode from "qrcode";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { LanguageSwitcher, useLocale } from "@/lib/i18n";
import { toast } from "sonner";
import PackRequestsPanel from "@/components/PackRequestsPanel";
import { PUBLIC_BASE_URL, SUPPORT_EMAIL } from "@/lib/siteConfig";
import { demoBogotaPacks, MAX_OFFER_PACKS, parseOfferDetails, serializeOfferDetails, type OfferPack } from "@/lib/offerPacks";

const BOGOTA_ADDRESS = "place wiam en face mini manage, Sidi Bel Abbès, Algeria, 22000";
const BOGOTA_PHONE = "213556701655";
const emptyOffer = { business: "Bogota", title: "", details: "", code: "", expiresAt: "" };
const emptyPacks: OfferPack[] = Array.from({ length: MAX_OFFER_PACKS }, () => ({ name: "", details: "", price: "" }));

export default function Shop() {
  const { user } = useAuth();
  const canCreate = user?.role === "admin";
  const { t, locale } = useLocale();
  const [offer, setOffer] = useState(emptyOffer);
  const [packs, setPacks] = useState<OfferPack[]>(emptyPacks);
  const [approvalConfirmed, setApprovalConfirmed] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const savedOffer = trpc.offers.mine.useQuery(undefined, { enabled: Boolean(user) });
  const offerAnalytics = trpc.offers.analytics.useQuery(undefined, { enabled: Boolean(user) });
  const canSaveOffer = canCreate || Boolean(savedOffer.data?.offer);
  const saveOffer = trpc.offers.save.useMutation({ onError: error => toast.error(error.message) });
  const offerSlug = savedOffer.data?.offer.slug || "bogota-offer";
  const offerUrl = useMemo(() => `${PUBLIC_BASE_URL}/offer/${offerSlug}`, [offerSlug]);
  const offerDisplayUrl = `${PUBLIC_BASE_URL}/offer/${offerSlug}`;
  const offerReady = Boolean(offer.business.trim() && offer.title.trim() && offer.details.trim() && offer.code.trim() && offer.expiresAt && approvalConfirmed);
  const localizedCopy = locale === "fr" ? {
    approval: "Je confirme que le texte, le code et la date ont été approuvés par Bogota avant publication.",
    adminOnly: "Seul le compte administrateur TapDZ peut publier.",
    nfcTitle: "Le NFC physique est reporté.",
    nfcCopy: "Le bêta de Bogota fonctionne uniquement avec un QR. Le NFC sera préparé séparément quand les cartes ou tags physiques seront disponibles."
  } : locale === "ar" ? {
    approval: "أؤكد أن نص العرض والرمز وتاريخ الانتهاء تمت الموافقة عليها من Bogota قبل النشر.",
    adminOnly: "يمكن فقط لحساب مدير TapDZ النشر.",
    nfcTitle: "تم تأجيل NFC المادي.",
    nfcCopy: "نسخة Bogota التجريبية تعمل عبر QR فقط. سنجهز NFC بشكل منفصل عند توفر البطاقات أو الملصقات المادية."
  } : {
    approval: "I confirm that Bogota approved the offer text, code, and expiry before publishing.",
    adminOnly: "Only the TapDZ admin account can publish offers.",
    nfcTitle: "Physical NFC is postponed.",
    nfcCopy: "The Bogota beta is QR-only. NFC will be prepared separately when physical cards or tags are available."
  };

  useEffect(() => {
    if (savedOffer.data?.offer) {
      const item = savedOffer.data.offer;
      const parsed = parseOfferDetails(item.details);
      setOffer({ business: item.businessName, title: item.title, details: parsed.summary, code: item.couponCode, expiresAt: item.expiresAt ? new Date(item.expiresAt).toISOString().slice(0, 10) : "" });
      setPacks([...parsed.packs, ...emptyPacks].slice(0, MAX_OFFER_PACKS));
      setApprovalConfirmed(false);
    }
  }, [savedOffer.data]);

  useEffect(() => {
    void QRCode.toDataURL(offerUrl, { width: 720, margin: 2, errorCorrectionLevel: "H", color: { dark: "#162839", light: "#fffdf9" } }).then(setQrDataUrl);
  }, [offerUrl]);

  const updateOffer = (patch: Partial<typeof emptyOffer>) => {
    setOffer(current => ({ ...current, ...patch }));
    setApprovalConfirmed(false);
  };

  const updatePack = (index: number, patch: Partial<OfferPack>) => setPacks(current => current.map((pack, packIndex) => packIndex === index ? { ...pack, ...patch } : pack));
  const loadPackExamples = () => setPacks([...demoBogotaPacks, ...emptyPacks].slice(0, MAX_OFFER_PACKS));

  const save = () => {
    if (!offerReady) return;
    saveOffer.mutate({ slug: offerSlug, businessName: offer.business.trim(), title: offer.title.trim(), details: serializeOfferDetails(offer.details, packs), couponCode: offer.code.trim().toUpperCase(), expiresAt: new Date(`${offer.expiresAt}T23:59:59`), location: BOGOTA_ADDRESS, whatsapp: BOGOTA_PHONE, status: "active", ownerApproved: approvalConfirmed });
  };

  const downloadQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = `${offer.business.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-offer-qr.png`;
    link.click();
  };

  return <div className="shop-app-shell">
    <header className="shop-app-header"><Link href="/" className="brand"><span className="profile-brand-mark">⌁</span><span>TAP<span>DZ</span></span></Link><div className="shop-header-actions"><LanguageSwitcher /><span className="shop-live-pill"><span /> Mobile shop app</span></div></header>
    <main className="shop-app-main">
      <section className="shop-welcome"><span className="eyebrow">{t("shopKicker")}</span><h1>{t("shopTitle")}</h1><p>{t("shopSubtitle")}</p></section>
      <section className="shop-mobile-grid">
        <div className="shop-panel offer-editor"><div className="panel-heading"><div><span className="eyebrow">{t("yourOffer")}</span><h2>{t("makeScan")}</h2></div><Sparkles size={20} /></div>
          <label>{t("businessName")}<input value={offer.business} onChange={e => updateOffer({ business: e.target.value })} /></label>
          <label>{t("offerTitle")}<input value={offer.title} onChange={e => updateOffer({ title: e.target.value })} /></label>
          <label>{t("details")}<textarea rows={3} value={offer.details} onChange={e => updateOffer({ details: e.target.value })} /></label>
          <div className="offer-pack-editor"><div className="offer-pack-editor-heading"><div><span className="eyebrow">OPTIONAL PACKS · UP TO 5</span><p>Add bundle contents for customers. Bogota must confirm every pack before publishing.</p></div><button className="text-button" type="button" onClick={loadPackExamples}>Load five examples</button></div>{packs.map((pack, index) => <div className="offer-pack-fields" key={index}><span>Pack {index + 1}</span><input aria-label={`Pack ${index + 1} name`} placeholder={`Pack ${index + 1} name`} value={pack.name} onChange={e => updatePack(index, { name: e.target.value })} /><textarea aria-label={`Pack ${index + 1} contents`} rows={2} placeholder="What does it contain? e.g. 5 shawarma sandwiches" value={pack.details} onChange={e => updatePack(index, { details: e.target.value })} /><input aria-label={`Pack ${index + 1} price`} placeholder="Price in DA, e.g. 1000" inputMode="numeric" value={pack.price ?? ""} onChange={e => updatePack(index, { price: e.target.value })} /></div>)}</div>
          <label>{t("couponCode")}<input value={offer.code} onChange={e => updateOffer({ code: e.target.value.toUpperCase() })} /></label>
          <label>Offer expiry<input type="date" value={offer.expiresAt} onChange={e => updateOffer({ expiresAt: e.target.value })} /></label>
          <small className="offer-form-note">Enter Bogota’s approved title, details, code, and expiry before publishing. The campaign destination uses Bogota’s saved contact details.</small>
          <label className="offer-approval"><input type="checkbox" checked={approvalConfirmed} onChange={e => setApprovalConfirmed(e.target.checked)} /> <span>{localizedCopy.approval}</span></label>
          <div className="shop-editor-actions"><button className="button button-gold shop-preview-button" onClick={save} disabled={!canSaveOffer || !offerReady || saveOffer.isPending}>{saveOffer.isPending ? "Saving…" : canSaveOffer ? "Publish approved offer" : user ? localizedCopy.adminOnly : t("demoMode")}</button><Link className="outline-button" href={`/offer/${offerSlug}`}><ExternalLink size={16} /> {t("previewOffer")}</Link></div>
        </div>
        <div className="shop-panel qr-panel"><div className="panel-heading"><div><span className="eyebrow">{t("qrCode")}</span><h2>{t("printShare")}</h2></div><QrCode size={20} /></div>{qrDataUrl ? <img className="shop-qr-image" src={qrDataUrl} alt="QR code for the café offer" /> : <div className="qr-loading">Generating secure code…</div>}<strong>{offerDisplayUrl}</strong><p>{t("dynamicDestination")}</p><button className="outline-button qr-download" onClick={downloadQr}><Download size={16} /> {t("downloadQr")}</button></div>
      </section>
      {user && <PackRequestsPanel />}
      <section className="shop-panel nfc-panel"><div className="nfc-icon"><Smartphone size={22} /></div><div><span className="eyebrow">NFC LATER</span><h2>{localizedCopy.nfcTitle}</h2><p>{localizedCopy.nfcCopy}</p><code>{offerDisplayUrl}</code></div></section>
      <section className="shop-panel shop-results"><div><span className="eyebrow">{t("campaignSnapshot")}</span><h2>{t("simpleNumbers")}</h2></div><div className="metric-grid">
        <div className="metric"><span>Views</span><strong>{savedOffer.data?.offer ? offerAnalytics.data?.views ?? "—" : "—"}</strong></div>
        <div className="metric"><span>Pack requests</span><strong>{savedOffer.data?.offer ? offerAnalytics.data?.claims ?? "—" : "—"}</strong></div>
        <div className="metric"><span>Redemptions</span><strong>—</strong></div>
        <div className="metric"><span>Clicks</span><strong>{savedOffer.data?.offer ? offerAnalytics.data?.clicks ?? "—" : "—"}</strong></div>
      </div></section>
      <div className="shop-contact-strip"><MessageCircle size={18} /><span>{t("support")}</span><a href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("TapDZ campaign kit help")}`}>{t("messageSupport")} ↗</a></div>
    </main>
  </div>;
}
