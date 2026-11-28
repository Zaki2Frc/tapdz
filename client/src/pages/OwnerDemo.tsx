import { useState } from "react";
import { ArrowRight, Check, ExternalLink, MapPin, MessageCircle, ScanLine, Smartphone, Tag, Users } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { bogotaMenu } from "@/lib/bogotaMenu";
import { trpc } from "@/lib/trpc";
import { PUBLIC_HOST } from "@/lib/siteConfig";
import OfferPacks from "@/components/OfferPacks";
import { demoBogotaPacks } from "@/lib/offerPacks";

const profileUrl = "/p/wiam-mini-manage";

export default function OwnerDemo() {
  const { user } = useAuth();
  const canManageProfileImage = user?.role === "admin";
  const profileImageQuery = trpc.profileImages.bySlug.useQuery({ slug: "wiam-mini-manage" });
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState("");
  const saveProfileImage = trpc.profileImages.save.useMutation({
    onSuccess: async () => { setSelectedImage(null); await profileImageQuery.refetch(); },
    onError: error => { setSelectedImage(null); setUploadError(error.message); },
  });
  const removeProfileImage = trpc.profileImages.remove.useMutation({
    onSuccess: async () => { setSelectedImage(null); await profileImageQuery.refetch(); },
    onError: error => setUploadError(error.message),
  });
  const profileImage = selectedImage ?? profileImageQuery.data?.avatarUrl ?? "";
  const chooseProfileImage = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setUploadError("Choose a PNG, JPEG, or WebP image up to 5 MB.");
      event.target.value = "";
      return;
    }
    setUploadError("");
    const reader = new FileReader();
    reader.onload = () => { const image = String(reader.result); setSelectedImage(image); saveProfileImage.mutate({ slug: "wiam-mini-manage", imageData: image }); };
    reader.readAsDataURL(file);
  };
  const clearProfileImage = () => { setUploadError(""); removeProfileImage.mutate({ slug: "wiam-mini-manage" }); };
  return <div className="owner-demo-page">
    <header className="owner-demo-nav">
      <Link href="/" className="brand"><span className="profile-brand-mark">⌁</span><span>TAP<span>DZ</span></span></Link>
      <span className="owner-demo-label">OWNER PRESENTATION · BOGOTA</span>
      <Link href={profileUrl} className="owner-demo-preview-link">Customer profile <ExternalLink size={14} /></Link>
    </header>

    <main>
      <section className="owner-demo-hero">
        <div>
          <span className="eyebrow">A SIMPLE DIGITAL FRONT DOOR FOR YOUR RESTAURANT</span>
          <h1>Make it easier for people to find, contact, and remember <em>Bogota.</em></h1>
          <p>TapDZ connects one QR code to the actions your customers need most: WhatsApp, a phone call, the address, email, Facebook, and a saved contact. The Bogota beta is QR-only; NFC hardware is postponed.</p>
          <div className="owner-demo-actions"><Link className="button button-gold" href={profileUrl}>Open the customer version <ArrowRight size={17} /></Link><a className="owner-demo-text-link" href="#menu">See the menu module</a></div>
        </div>
        <div className="owner-demo-visual">
          <div className="owner-demo-phone"><div className="owner-demo-phone-top"><span>{PUBLIC_HOST}</span><span className="owner-demo-live">LIVE DEMO</span></div><div className="owner-demo-phone-card"><div className="owner-demo-avatar">{profileImage ? <img src={profileImage} alt="Bogota profile preview" /> : "B"}</div><span className="eyebrow">BOGOTA · SIDI BEL ABBÈS</span><strong>Bogota</strong><small>Restaurant · Dine-in & outdoor seating</small><div className="owner-demo-phone-actions"><b>WhatsApp</b><b>Call</b></div><div className="owner-demo-phone-line">0556 70 16 55</div><div className="owner-demo-phone-line">Sidi Bel Abbès, Algeria</div><div className="owner-demo-phone-line">Dine-in · Outdoor seating</div></div></div>
          <div className="owner-demo-float"><ScanLine size={16} /> QR ONLY</div>
        </div>
      </section>

      <section className="owner-demo-section owner-demo-dark"><div className="owner-demo-section-heading"><span className="eyebrow">HOW IT WORKS</span><h2>One scan. The right next step.</h2><p>No app download is required for your customers. They scan the QR code, and the Bogota profile opens in their browser.</p></div><div className="owner-demo-steps"><div><span className="owner-demo-step-number">01</span><Smartphone /><h3>Customer scans</h3><p>A QR code can sit on the counter, menu, receipt, window, or table.</p></div><div><span className="owner-demo-step-number">02</span><ScanLine /><h3>Profile opens</h3><p>The public Bogota profile loads directly in the customer’s browser.</p></div><div><span className="owner-demo-step-number">03</span><Users /><h3>Customer acts</h3><p>They call, message, open the map, email, or save Bogota’s details.</p></div></div></section>

      <section className="owner-demo-section owner-demo-customer"><div className="owner-demo-two-column"><div><span className="eyebrow">WHAT CUSTOMERS SEE</span><h2>A clean Bogota profile—not a sales page.</h2><p>The customer-facing QR destination contains only the restaurant information. TapDZ pricing, setup instructions, and this presentation are kept out of the customer profile.</p><ul className="owner-demo-checklist"><li><Check /> Recommendation and review details: awaiting Bogota owner confirmation</li><li><Check /> Opening hours: awaiting Bogota owner confirmation</li><li><Check /> Specialties · Dine-in · Outdoor seating</li><li><Check /> Phone, email, Facebook, map, WhatsApp</li></ul><Link className="button button-light owner-demo-light-button" href={profileUrl}>View the customer profile <ArrowRight size={17} /></Link></div><div className="owner-demo-info-card"><span className="eyebrow">BOGOTA</span><h3>Business information used in this demo</h3><div><MapPin size={16} /><span>place wiam en face mini manage, Sidi Bel Abbès, Algeria, 22000</span></div><div><MessageCircle size={16} /><span>Bogota · Facebook</span></div><div><strong>0556 70 16 55</strong><span>bouguettayameh24@gmail.com</span></div></div></div></section>

      <section className="owner-demo-section owner-demo-next owner-demo-profile-picture"><div className="owner-demo-two-column"><div><span className="eyebrow">PROFILE PICTURE</span><h2>TapDZ manages the profile picture.</h2><p>Only a TapDZ administrator can change the public picture. Uploaded images are checked for their actual format and limited to 5 MB.</p>{canManageProfileImage ? <><label className="owner-demo-upload"><span>{saveProfileImage.isPending ? "Saving picture…" : "Choose profile picture"}</span><input type="file" accept="image/png,image/jpeg,image/webp" onChange={chooseProfileImage} disabled={saveProfileImage.isPending} /></label>{profileImage && <button className="owner-demo-clear" type="button" onClick={clearProfileImage} disabled={removeProfileImage.isPending}>{removeProfileImage.isPending ? "Removing…" : "Remove selected picture"}</button>}{uploadError && <small className="owner-demo-upload-error">{uploadError}</small>}</> : <p role="status">Image management is restricted to administrators.</p>}</div><div className="owner-demo-picture-preview">{profileImage ? <img src={profileImage} alt="Bogota profile" /> : <span>B</span>}<small>{selectedImage ? "Unsaved picture preview" : profileImage ? "Stored profile picture" : "No picture selected yet"}</small></div></div></section>

      <section className="owner-demo-section owner-demo-dark" id="menu"><div className="owner-demo-section-heading"><span className="eyebrow">MENU LISTING MODULE</span><h2>Show the food before the visit.</h2><p>The supplied Bogota menu is now structured by category with the displayed prices. The owner can approve the name, wording, descriptions, and prices before the customer version is shared.</p></div><div className="owner-demo-menu-layout"><div className="owner-demo-menu-template"><div className="owner-demo-menu-header"><span>BOGOTA MENU</span><span>DA</span></div>{bogotaMenu.map(category => <div className="owner-demo-menu-category" key={category.name}><h3>{category.name}</h3>{category.items.map(item => <div className="owner-demo-menu-row" key={`${category.name}-${item.name}`}><div><span>{item.name}</span>{item.description && <small>{item.description}</small>}</div><b>{item.price} DA</b></div>)}</div>)}</div><div className="owner-demo-menu-points"><span><Check /> Owner chooses the restaurant name</span><span><Check /> Owner approves every menu word and price</span><span><Check /> Customers see only the finished menu</span></div></div></section>

      <section className="owner-demo-section owner-demo-offers"><div className="owner-demo-two-column"><div><span className="eyebrow">OFFERS FOR CLIENTS</span><h2>Give people a reason to come back.</h2><p>Bogota can create a time-limited offer from a phone, choose the title, details, expiry, and redemption wording, then approve it before it appears on the public profile.</p><div className="owner-demo-materials"><span><Check /> Publish only after owner approval</span><span><Check /> Show the offer on the customer profile</span><span><Check /> Share one simple offer link or QR</span></div><Link className="button button-light owner-demo-light-button" href="/shop">Open the offer campaign kit <ArrowRight size={17} /></Link></div><div className="owner-demo-offer-preview"><span className="eyebrow">CUSTOMER VIEW</span><div className="owner-demo-offer-ticket"><Tag size={22} /><div><small>BOGOTA OFFER</small><strong>Ready for your next promotion</strong><span>Offer details appear here after Bogota approves them.</span></div></div><p>Nothing is presented as a real discount until the restaurant supplies and approves the promotion.</p></div></div></section>

      <section className="owner-demo-section owner-demo-pack-section"><div className="owner-demo-section-heading"><span className="eyebrow">FIVE-PACK CONCEPT</span><h2>Build bundles customers understand.</h2><p>These five draft concepts show the owner how packs can be organized. Final contents, prices, availability, and expiry stay under Bogota’s approval. When a customer picks a pack, they leave a name and a mobile number; Bogota sees the request in the campaign kit and calls that number to confirm. No WhatsApp is needed for the order.</p><Link className="button button-gold" href="/demo/bogota/customer">Open customer version <ArrowRight size={17} /></Link></div><OfferPacks packs={demoBogotaPacks} variant="owner" /></section>

      <section className="owner-demo-section owner-demo-next"><div className="owner-demo-two-column"><div><span className="eyebrow">NEXT STEP FOR BOGOTA</span><h2>Start with QR.</h2><p>TapDZ supplies the digital destination and two print-ready branded QR versions separately. This beta does not include NFC hardware; that can be considered separately when physical cards or tags are available.</p><div className="owner-demo-materials"><span><Check /> QR for counter or menu</span><span><Check /> Bogota-branded print version</span><span><Check /> TapDZ-branded print version</span><span><Check /> No NFC hardware in this beta</span></div></div><div className="owner-demo-downloads"><span className="eyebrow">PRINT MATERIALS</span><p>Two QR files are supplied separately for printing. They are not downloadable from this website.</p></div></div></section>
    </main>
    <footer className="owner-demo-footer"><span><span className="profile-brand-mark">⌁</span> TapDZ · Owner demo for Bogota</span><Link href={profileUrl}>Customer profile <ArrowRight size={14} /></Link></footer>
  </div>;
}
