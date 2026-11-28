import { useState } from "react";
import { Link } from "wouter";
import {
  ArrowRight,
  BarChart3,
  Check,
  ChevronRight,
  Copy,
  Globe2,
  Link2,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  QrCode,
  ScanLine,
  Sparkles,
  Star,
  UtensilsCrossed,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import "@/components/order-contact-dialog.css";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { LanguageSwitcher, offlineCopy, orderContactCopy, useLocale } from "@/lib/i18n";
import { useOnline } from "@/lib/offline";
import { ORDER_CONTACTS, PUBLIC_HOST, SUPPORT_EMAIL } from "@/lib/siteConfig";

function SignalMark({ small = false }: { small?: boolean }) {
  return (
    <span className={`signal-mark ${small ? "signal-mark-small" : ""}`} aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

function ProfilePreview() {
  const { t } = useLocale();
  return (
    <div className="product-window">
      <div className="window-topbar">
        <div className="window-dots"><span /><span /><span /></div>
        <div className="window-url">{PUBLIC_HOST}/p/wiam-mini-manage</div>
        <div className="live-pill"><i /> {t("live")}</div>
      </div>
      <div className="profile-preview">
        <div className="profile-cover" />
        <div className="profile-head">
          <div className="avatar avatar-large">B</div>
          <div className="profile-heading">
            <div className="eyebrow">BOGOTA · SIDI BEL ABBÈS</div>
            <h3>Bogota</h3>
            <p>{t("previewRole")}</p>
          </div>
        </div>
        <p className="profile-bio">{t("previewBio")}</p>
        <div className="profile-actions">
          <a href="https://wa.me/213556701655" target="_blank" rel="noreferrer"><MessageCircle size={17} /> WhatsApp</a>
          <Link className="ghost-action" href="/p/wiam-mini-manage"><Copy size={17} /> Save contact</Link>
        </div>
        <div className="profile-links">
          <div className="profile-link-row"><span className="link-icon gold-icon"><MapPin size={16} /></span><span>Sidi Bel Abbès, Algeria</span><ChevronRight size={16} /></div>
          <div className="profile-link-row"><span className="link-icon"><UtensilsCrossed size={16} /></span><span>{t("previewMenu")}</span><ChevronRight size={16} /></div>
          <div className="profile-link-row"><span className="link-icon"><Phone size={16} /></span><span>0556 70 16 55</span><ChevronRight size={16} /></div>
        </div>
        <div className="profile-footer"><span><SignalMark small /> {t("sharedVia")}</span><span>English · Français · العربية</span></div>
      </div>
    </div>
  );
}

function DashboardPreview() {
  const { t } = useLocale();
  return (
    <div className="dashboard-card">
      <div className="dashboard-sidebar">
        <div className="mini-logo"><SignalMark small /></div>
        <div className="side-active"><ScanLine size={16} /></div>
        <div><Users size={16} /></div>
        <div><BarChart3 size={16} /></div>
        <div><Link2 size={16} /></div>
      </div>
      <div className="dashboard-main">
        <span className="preview-data-label">Live data preview</span>
        <div className="dashboard-heading"><div><span className="eyebrow">{t("overview")}</span><h3>{t("everyTap")}</h3></div><div className="dash-avatar">KB</div></div>
        <div className="metric-grid">
          <div className="metric"><span>{t("profileViews")}</span><strong>—</strong></div>
          <div className="metric"><span>{t("linkClicks")}</span><strong>—</strong></div>
          <div className="metric"><span>{t("newLeads")}</span><strong>—</strong></div>
        </div>
        <p className="chart-card">Analytics appear here after real profile activity is recorded.</p>
      </div>
    </div>
  );
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [orderContactOpen, setOrderContactOpen] = useState(false);
  const { t, locale } = useLocale();
  const online = useOnline();
  const contactCopy = orderContactCopy[locale];

  return (
    <div className="tapdz-site">
      <header className="site-header">
        <Link href="/" className="brand"><SignalMark /><span>TAP<span>DZ</span></span></Link>
        <nav id="primary-nav" className={menuOpen ? "nav-open" : ""} onClick={() => setMenuOpen(false)}>
          <a href="#how">{t("how")}</a><a href="#features">{t("features")}</a><a href="#pricing">{t("pricing")}</a><Link href="/demo/bogota">{t("demo")}</Link>
          <LanguageSwitcher />
          <a className="nav-cta" href="#pricing">{t("start")} <ArrowRight size={16} /></a>
        </nav>
        <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu" aria-expanded={menuOpen} aria-controls="primary-nav">{menuOpen ? <X /> : <Menu />}</button>
      </header>

      <main>
        <section className="hero-section">
          <div className="hero-copy">
            <div className="kicker"><span className="kicker-dot" /> {t("heroKicker")}</div>
            <h1>{t("heroTitle")}<br /><em>{t("heroTitleAccent")}</em></h1>
            <p className="hero-subtitle">{t("heroSubtitle")}</p>
            <div className="hero-actions"><a className="button button-gold" href="#pricing">{t("create")} <ArrowRight size={18} /></a><Link className="text-link" href="/p/wiam-mini-manage">{t("liveProfile")} <ArrowRight size={16} /></Link></div>
            <div className="trust-row"><span><Check size={14} /> {t("noApp")}</span><span><Check size={14} /> {t("nfcQr")}</span><span><Check size={14} /> {t("teams")}</span></div>
          </div>
          <div className="hero-visual"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="floating-tag tag-top"><QrCode size={16} /><span>{t("qrReady")}</span></div><ProfilePreview /></div>
        </section>

        <section className="how-section" id="how"><div className="section-intro"><span className="eyebrow">{t("simpleShift")}</span><h2>{t("lessPaper")}<br /><span>{t("moreMomentum")}</span></h2><p>{t("simpleCopy")}</p></div><div className="steps"><div className="step-card"><span className="step-number">01</span><div className="step-icon"><QrCode /></div><h3>{t("tapScan")}</h3><p>{t("tapScanCopy")}</p></div><div className="step-card step-featured"><span className="step-number">02</span><div className="step-icon"><Sparkles /></div><h3>{t("impression")}</h3><p>{t("impressionCopy")}</p></div><div className="step-card"><span className="step-number">03</span><div className="step-icon"><BarChart3 /></div><h3>{t("seeHappens")}</h3><p>{t("seeHappensCopy")}</p></div></div></section>

        <section className="feature-section" id="features"><div className="feature-heading"><div><span className="eyebrow">{t("notJustCard")}</span><h2>{t("connected")}<br /><span>{t("sayWay")}</span></h2></div><p>{t("connectedCopy")}</p></div><div className="feature-grid">        <div className="feature-large"><div className="feature-copy"><div className="feature-icon"><MessageCircle /></div><span className="eyebrow">{t("businessActions")}</span><h3>{t("reason")}</h3><p>{t("reasonCopy")}</p><div className="action-pills"><span><MessageCircle size={14} /> WhatsApp</span><span><Phone size={14} /> Call</span><span><Star size={14} /> Review</span></div></div><div className="phone-stack"><div className="phone-card back-card" /><div className="phone-card"><div className="phone-notch" /><div className="phone-avatar">B</div><strong>Bogota</strong><small>Sidi Bel Abbès</small><div className="phone-button"><MessageCircle size={12} /> {t("whatsappMe")}</div><div className="phone-button muted"><Phone size={12} /> {t("previewCall")}</div></div></div></div><div className="feature-small analytics-feature"><div className="feature-icon"><BarChart3 /></div><span className="eyebrow">{t("analytics")}</span><h3>{t("everyTap")}<br />{t("businessViewCopy")}</h3><p>Real analytics are shown only after activity is recorded.</p></div><div className="feature-small language-feature"><div className="language-orbit"><span>العربية</span><span>Français</span><span>English</span><SignalMark /></div><span className="eyebrow">{t("madeLocal")}</span><h3>{t("sayWay")}</h3><p>{t("threeLanguages")}</p></div></div></section>

        <section className="dashboard-section"><div className="section-intro center-intro"><span className="eyebrow">{t("businessView")}</span><h2>{t("everyTap")}</h2><p>{t("businessViewCopy")}</p></div><DashboardPreview /></section>

        <section className="pricing-section" id="pricing">
          <div className="pricing-copy">
            <span className="eyebrow">{t("pricingKicker")}</span>
            <h2>{t("pricingTitle")}</h2>
            <p>{t("pricingBody")}</p>
            <Dialog open={orderContactOpen} onOpenChange={setOrderContactOpen}>
              <DialogTrigger asChild>
                <button className="button button-gold" type="button">
                  {t("orderComplete")} <ArrowRight size={18} />
                </button>
              </DialogTrigger>
              <DialogContent
                className="order-contact-dialog"
                dir={locale === "ar" ? "rtl" : "ltr"}
                lang={locale}
                showCloseButton={false}
              >
                <DialogHeader className="order-contact-header">
                  <DialogTitle>{contactCopy.title}</DialogTitle>
                  <DialogDescription>{contactCopy.description}</DialogDescription>
                </DialogHeader>
                <DialogClose className="order-contact-close" aria-label={contactCopy.close}>
                  <X size={18} />
                </DialogClose>
                <div className="order-contact-options">
                  <a
                    className="order-contact-option order-contact-whatsapp"
                    href={`${ORDER_CONTACTS.whatsappUrl}?text=${encodeURIComponent(contactCopy.whatsappMessage)}`}
                    target="_blank"
                    rel="noreferrer"
                    onClick={event => {
                      if (!online) {
                        event.preventDefault();
                        toast.info(offlineCopy[locale].externalAction);
                      }
                    }}
                  >
                    <MessageCircle size={19} />
                    <span className="order-contact-option-copy">
                      <span>{contactCopy.whatsapp}</span>
                      <bdi dir="ltr">{ORDER_CONTACTS.primaryPhone.display}</bdi>
                    </span>
                    <ArrowRight className="order-contact-arrow" size={17} />
                  </a>
                  <a className="order-contact-option" href={ORDER_CONTACTS.primaryPhone.href}>
                    <Phone size={19} />
                    <span className="order-contact-option-copy">
                      <span>{contactCopy.primaryPhone}</span>
                      <bdi dir="ltr">{ORDER_CONTACTS.primaryPhone.display}</bdi>
                    </span>
                    <ArrowRight className="order-contact-arrow" size={17} />
                  </a>
                  <a className="order-contact-option" href={ORDER_CONTACTS.secondaryPhone.href}>
                    <Phone size={19} />
                    <span className="order-contact-option-copy">
                      <span>{contactCopy.secondaryPhone}</span>
                      <bdi dir="ltr">{ORDER_CONTACTS.secondaryPhone.display}</bdi>
                    </span>
                    <ArrowRight className="order-contact-arrow" size={17} />
                  </a>
                  <a
                    className="order-contact-option"
                    href={`mailto:${ORDER_CONTACTS.email}?subject=${encodeURIComponent(contactCopy.emailSubject)}`}
                  >
                    <Mail size={19} />
                    <span className="order-contact-option-copy">
                      <span>{contactCopy.email}</span>
                      <bdi dir="ltr">{ORDER_CONTACTS.email}</bdi>
                    </span>
                    <ArrowRight className="order-contact-arrow" size={17} />
                  </a>
                </div>
              </DialogContent>
            </Dialog>
          </div>
          <div className="pricing-card">
            <span className="eyebrow">{t("ownerControl")}</span>
            <h3>{t("approval")}</h3>
            <p>{t("pricingBody")}</p>
            <div className="pricing-list">
              <span><Check /> {t("ownerChoosesName")}</span>
              <span><Check /> {t("ownerProvidesMenu")}</span>
              <span><Check /> {t("ownerApprovesPage")}</span>
            </div>
          </div>
        </section>

        <section className="final-cta"><SignalMark /><h2>{t("finalTitle")}</h2><Link className="button button-gold" href="/demo/bogota">{t("explore")} <ArrowRight size={18} /></Link></section>
      </main>
      <footer className="site-footer"><div className="brand"><SignalMark small /><span>TAP<span>DZ</span></span></div><p>{t("connectedCopy")}</p><div className="footer-links"><a href="#features">{t("features")}</a><a href="#pricing">{t("pricing")}</a><a href={`mailto:${SUPPORT_EMAIL}`}>{t("contact")}</a><span>© 2026 TapDZ</span></div></footer>
    </div>
  );
}
