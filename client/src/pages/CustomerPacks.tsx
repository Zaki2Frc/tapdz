import { useState } from "react";
import { ArrowLeft, Share2 } from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";
import OfferPacks from "@/components/OfferPacks";
import PackOrderForm from "@/components/PackOrderForm";
import { demoBogotaPacks } from "@/lib/offerPacks";

export default function CustomerPacks() {
  const [selected, setSelected] = useState<number | null>(null);
  const pack = selected === null ? null : demoBogotaPacks[selected];
  const share = async () => {
    const url = window.location.href;
    if (navigator.share) await navigator.share({ title: "Bogota pack preview", text: "Bogota customer pack preview", url });
    else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(url); toast.success("Preview link copied"); }
    else toast.error("Sharing is not available in this browser.");
  };
  return <div className="customer-packs-page">
    <header className="customer-packs-nav"><Link href="/demo/bogota" className="back-link"><ArrowLeft size={15} /> Owner version</Link><span className="brand"><span className="profile-brand-mark">⌁</span><span>TAP<span>DZ</span></span></span><button className="icon-button" aria-label="Share customer pack preview" onClick={() => void share()}><Share2 size={18} /></button></header>
    <main className="customer-packs-main">
      <span className="eyebrow">BOGOTA · CUSTOMER VERSION</span>
      <h1>Choose your pack.</h1>
      <p className="customer-packs-lead">A simple customer view for five possible combinations. Bogota confirms the final contents, prices, availability, and expiry before anything is published.</p>
      <OfferPacks packs={demoBogotaPacks} variant="customer" selectedIndex={selected} onSelect={setSelected} />
      <PackOrderForm demo pack={pack} packNumber={(selected ?? 0) + 1} shopName="Bogota" shopPhone="0556701655" onReset={() => setSelected(null)} />
      <div className="customer-packs-note"><strong>Preview only.</strong> These are pack concepts for the presentation, not active promotions. In the live offer, the customer leaves a name and mobile number, and Bogota calls back to confirm.</div>
      <Link className="outline-button" href="/demo/bogota">Back to owner version</Link>
    </main>
  </div>;
}
