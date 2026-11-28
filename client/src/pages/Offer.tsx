import { useState } from "react";
import { Check, Clock3, MapPin, PhoneCall, Share2, TicketPercent } from "lucide-react";
import { Link, useRoute } from "wouter";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { LanguageSwitcher, useLocale } from "@/lib/i18n";
import OfferPacks from "@/components/OfferPacks";
import PackOrderForm from "@/components/PackOrderForm";
import { parseOfferDetails } from "@/lib/offerPacks";
import { normalizeAlgerianMobile, toDialableAlgerian } from "@shared/phone";

export default function Offer() {
  const [, params] = useRoute("/offer/:slug");
  const slug = params?.slug || "bogota-offer";
  const { t } = useLocale();
  const [selectedPack, setSelectedPack] = useState<number | null>(null);
  const persisted = trpc.offers.publicBySlug.useQuery({ slug });
  const track = trpc.offers.track.useMutation();
  const requestPack = trpc.packRequests.create.useMutation();
  const offer = persisted.data?.status === "active" ? persisted.data.offer : undefined;
  const isBogotaOffer = slug === "bogota-offer";
  const backHref = isBogotaOffer ? "/p/wiam-mini-manage" : "/";

  if (persisted.isLoading) {
    return <div className="offer-page"><header className="offer-topbar"><Link href="/" className="brand"><span className="profile-brand-mark">⌁</span><span>TAP<span>DZ</span></span></Link><div className="offer-header-actions"><LanguageSwitcher /></div></header><main className="offer-main offer-empty"><div className="offer-brand-mark">⌁</div><h1>Loading offer…</h1><p className="offer-lead">Checking the latest campaign details.</p></main></div>;
  }

  if (persisted.data?.status === "expired") {
    return <div className="offer-page"><header className="offer-topbar"><Link href="/" className="brand"><span className="profile-brand-mark">⌁</span><span>TAP<span>DZ</span></span></Link><div className="offer-header-actions"><LanguageSwitcher /></div></header><main className="offer-main offer-empty"><div className="offer-brand-mark">{persisted.data.offer.businessName.slice(0, 2).toUpperCase()}</div><span className="eyebrow">{persisted.data.offer.businessName}</span><h1>This offer has ended</h1><p className="offer-lead">{persisted.data.offer.title}</p><Link className="offer-primary" href={backHref}>{isBogotaOffer ? "Back to Bogota profile" : "Back to TapDZ"}</Link></main></div>;
  }

  if (!offer) {
    return <div className="offer-page"><header className="offer-topbar"><Link href="/" className="brand"><span className="profile-brand-mark">⌁</span><span>TAP<span>DZ</span></span></Link><div className="offer-header-actions"><LanguageSwitcher /></div></header><main className="offer-main offer-empty"><div className="offer-brand-mark">{isBogotaOffer ? "BO" : "⌁"}</div><span className="eyebrow">{isBogotaOffer ? "BOGOTA" : "TAPDZ OFFER"}</span><h1>{isBogotaOffer ? "No active offer yet." : "Offer unavailable."}</h1><p className="offer-lead">{isBogotaOffer ? "Bogota’s approved promotion will appear here after it is saved in the phone-first campaign kit." : "This offer is no longer available."}</p><Link className="offer-primary" href={backHref}>{isBogotaOffer ? "Back to Bogota profile" : "Back to TapDZ"}</Link></main><footer className="offer-footer"><span><span className="profile-brand-mark">⌁</span> Powered by <strong>TapDZ</strong></span><span>{t("campaign")}: {slug}</span></footer></div>;
  }

  const expiry = offer.expiresAt ? new Date(offer.expiresAt) : null;
  const parsedDetails = parseOfferDetails(offer.details);
  const chosenPack = selectedPack === null ? null : parsedDetails.packs[selectedPack] ?? null;
  const shopPhone = normalizeAlgerianMobile(offer.whatsapp || "");
  const share = async () => {
    const url = window.location.href;
    if (navigator.share) await navigator.share({ title: `${offer.businessName} offer`, text: "Claim this TapDZ offer", url });
    else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(url); toast.success("Offer link copied"); }
    else toast.error("Sharing is not available in this browser.");
  };

  return <div className="offer-page"><header className="offer-topbar"><Link href="/" className="brand"><span className="profile-brand-mark">⌁</span><span>TAP<span>DZ</span></span></Link><div className="offer-header-actions"><LanguageSwitcher /><button className="icon-button" onClick={() => void share()} aria-label="Share offer"><Share2 size={18} /></button></div></header><main className="offer-main"><div className="offer-brand-mark">{offer.businessName.slice(0, 2).toUpperCase()}</div><span className="eyebrow">{offer.businessName}</span><h1>{offer.title}.</h1><p className="offer-lead">{parsedDetails.summary}</p>{parsedDetails.packs.length > 0 && <><OfferPacks packs={parsedDetails.packs} variant="customer" selectedIndex={selectedPack} onSelect={setSelectedPack} /><PackOrderForm pack={chosenPack} packNumber={(selectedPack ?? 0) + 1} shopName={offer.businessName} shopPhone={shopPhone} onReset={() => setSelectedPack(null)} onSubmit={async ({ name, phone }) => { const saved = await requestPack.mutateAsync({ slug, packIndex: selectedPack ?? 0, customerName: name, customerPhone: phone }); return { phone: saved.phone }; }} /></>}<div className="offer-ticket"><div className="ticket-icon"><TicketPercent size={26} /></div><div><span className="eyebrow">{t("offerCode")}</span><strong>{offer.couponCode}</strong></div><div className="ticket-rule" /></div><div className="offer-detail-list">{expiry && <span><Clock3 size={17} /> {t("validUntil")} {expiry.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</span>}{offer.location && <span><MapPin size={17} /> {offer.location}</span>}<span><Check size={17} /> {t("showCounter")}</span></div>{shopPhone ? <a className="offer-primary offer-call" href={`tel:${toDialableAlgerian(shopPhone)}`} onClick={() => track.mutate({ offerId: offer.id, eventType: "click", target: "call" })}><PhoneCall size={18} /> {t("callShop")}</a> : <Link className="offer-primary" href={backHref}>View profile</Link>}<p className="offer-fineprint">{t("oneUse")}</p></main><footer className="offer-footer"><span><span className="profile-brand-mark">⌁</span> Powered by <strong>TapDZ</strong></span><span>{t("campaign")}: {slug}</span></footer></div>;
}
