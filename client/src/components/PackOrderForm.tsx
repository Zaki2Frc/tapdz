import { useState, type FormEvent } from "react";
import { Check, PhoneCall } from "lucide-react";
import { useLocale, type Locale } from "@/lib/i18n";
import { formatPackPrice, type OfferPack } from "@shared/offerPacks";
import { formatAlgerianMobile, normalizeAlgerianMobile, toDialableAlgerian } from "@shared/phone";

const copy: Record<Locale, Record<string, string>> = {
  en: { choice: "YOUR CHOICE", hint: "Tap a pack to select it.", name: "Your name", phone: "Your mobile number", phoneHelp: "The shop will call this number to confirm your order. It is used only for this request.", submit: "Request confirmation call", sending: "Sending…", badPhone: "Enter a valid Algerian mobile number, for example 0556 70 16 55.", badName: "Enter your name.", failed: "We could not send your request. Please try again.", doneTitle: "Request received.", doneBody: "will call you on", doneEnd: "to confirm", preview: "Preview only. Nothing was sent or saved.", another: "Choose another pack", callInstead: "Prefer to call the shop?" },
  fr: { choice: "VOTRE CHOIX", hint: "Touchez un pack pour le sélectionner.", name: "Votre nom", phone: "Votre numéro de mobile", phoneHelp: "Le commerce vous appellera sur ce numéro pour confirmer votre commande. Il sert uniquement à cette demande.", submit: "Demander un appel de confirmation", sending: "Envoi…", badPhone: "Entrez un numéro de mobile algérien valide, par exemple 0556 70 16 55.", badName: "Entrez votre nom.", failed: "Impossible d'envoyer votre demande. Réessayez.", doneTitle: "Demande reçue.", doneBody: "vous appellera au", doneEnd: "pour confirmer", preview: "Aperçu uniquement. Rien n'a été envoyé ni enregistré.", another: "Choisir un autre pack", callInstead: "Vous préférez appeler le commerce ?" },
  ar: { choice: "اختيارك", hint: "اضغط على باك لاختياره.", name: "اسمك", phone: "رقم هاتفك المحمول", phoneHelp: "سيتصل بك المحل على هذا الرقم لتأكيد طلبك. يُستعمل هذا الرقم لهذا الطلب فقط.", submit: "اطلب مكالمة التأكيد", sending: "جارٍ الإرسال…", badPhone: "أدخل رقم هاتف محمول جزائري صحيح، مثال 0556 70 16 55.", badName: "أدخل اسمك.", failed: "تعذّر إرسال طلبك. حاول مرة أخرى.", doneTitle: "تم استلام طلبك.", doneBody: "سيتصل بك على الرقم", doneEnd: "لتأكيد", preview: "معاينة فقط. لم يتم إرسال أو حفظ أي شيء.", another: "اختيار باك آخر", callInstead: "تفضل الاتصال بالمحل؟" },
};

type Props = {
  pack: OfferPack | null;
  packNumber: number;
  shopName: string;
  shopPhone?: string | null;
  demo?: boolean;
  onSubmit?: (input: { name: string; phone: string }) => Promise<{ phone: string }>;
  onReset: () => void;
};

export default function PackOrderForm({ pack, packNumber, shopName, shopPhone, demo = false, onSubmit, onReset }: Props) {
  const { locale } = useLocale();
  const c = copy[locale];
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  if (!pack) return <div className="pack-selection-bar"><p>{c.hint}</p></div>;
  const price = formatPackPrice(pack.price);
  const summary = <div className="pack-order-summary"><span className="eyebrow">{c.choice} · PACK {packNumber}</span><strong>{pack.name}</strong><p>{pack.details}{price ? ` · ${price}` : ""}</p></div>;

  if (done) return <div className="pack-order-form pack-order-done" role="status">
    <div className="sent-check"><Check /></div>
    <h2>{c.doneTitle}</h2>
    <p>{shopName} {c.doneBody} <bdi dir="ltr"><strong>{formatAlgerianMobile(done)}</strong></bdi> {c.doneEnd} <strong>{pack.name}</strong>{price ? ` (${price})` : ""}.</p>
    {demo && <p className="pack-order-demo">{c.preview}</p>}
    <button type="button" className="text-button" onClick={() => { setDone(null); setName(""); setPhone(""); onReset(); }}>{c.another}</button>
  </div>;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (name.trim().length < 2) return setError(c.badName);
    const normalized = normalizeAlgerianMobile(phone);
    if (!normalized) return setError(c.badPhone);
    setBusy(true);
    try {
      const result = onSubmit ? await onSubmit({ name: name.trim(), phone: normalized }) : { phone: normalized };
      setDone(result.phone);
    } catch (caught) {
      setError(caught instanceof Error && caught.message && !caught.message.startsWith("[") ? caught.message : c.failed);
    } finally { setBusy(false); }
  };

  return <form className="pack-order-form" onSubmit={submit} noValidate>
    {summary}
    <label>{c.name}<input name="name" autoComplete="name" maxLength={140} value={name} onChange={e => setName(e.target.value)} /></label>
    <label>{c.phone}<input name="phone" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" placeholder="05 56 70 16 55" value={phone} onChange={e => setPhone(e.target.value)} /></label>
    <p className="pack-order-help">{c.phoneHelp}</p>
    {error && <p className="pack-order-error" role="alert">{error}</p>}
    <button className="offer-primary" type="submit" disabled={busy}><PhoneCall size={18} /> {busy ? c.sending : c.submit}</button>
    {demo && <p className="pack-order-demo">{c.preview}</p>}
    {shopPhone && <p className="pack-order-help">{c.callInstead} <a href={`tel:${toDialableAlgerian(shopPhone)}`}><bdi dir="ltr">{formatAlgerianMobile(shopPhone)}</bdi></a></p>}
  </form>;
}
