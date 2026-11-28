import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Locale = "en" | "fr" | "ar";

export const orderContactCopy: Record<Locale, {
  title: string;
  description: string;
  whatsapp: string;
  primaryPhone: string;
  secondaryPhone: string;
  email: string;
  whatsappMessage: string;
  emailSubject: string;
  close: string;
}> = {
  en: {
    title: "Contact us about your TapDZ order",
    description: "Choose the easiest way to discuss the complete version.",
    whatsapp: "WhatsApp",
    primaryPhone: "Primary phone",
    secondaryPhone: "Secondary phone",
    email: "Personal email",
    whatsappMessage: "Hello! I'm interested in ordering the complete TapDZ version. Could you share the next steps?",
    emailSubject: "TapDZ complete version order inquiry",
    close: "Close contact options",
  },
  fr: {
    title: "Parlons de votre commande TapDZ",
    description: "Choisissez le moyen le plus simple pour discuter de la version complète.",
    whatsapp: "WhatsApp",
    primaryPhone: "Téléphone principal",
    secondaryPhone: "Téléphone secondaire",
    email: "E-mail personnel",
    whatsappMessage: "Bonjour ! Je souhaite commander la version complète de TapDZ. Pourriez-vous m'indiquer les prochaines étapes ?",
    emailSubject: "Demande de commande de la version complète TapDZ",
    close: "Fermer les options de contact",
  },
  ar: {
    title: "تواصل معنا بشأن طلب TapDZ",
    description: "اختر الطريقة الأنسب لمناقشة النسخة الكاملة.",
    whatsapp: "واتساب",
    primaryPhone: "الهاتف الأساسي",
    secondaryPhone: "الهاتف الثانوي",
    email: "البريد الإلكتروني الشخصي",
    whatsappMessage: "مرحباً! أرغب في طلب النسخة الكاملة من TapDZ. هل يمكنكم إخباري بالخطوات التالية؟",
    emailSubject: "استفسار عن طلب النسخة الكاملة من TapDZ",
    close: "إغلاق خيارات التواصل",
  },
};

export const offlineCopy: Record<Locale, { banner: string; externalAction: string }> = {
  en: {
    banner: "Offline mode — saved card & contact actions remain available",
    externalAction: "This link needs an internet connection. Your saved card and contact details are still available.",
  },
  fr: {
    banner: "Mode hors ligne — la fiche enregistrée et les actions de contact restent disponibles",
    externalAction: "Ce lien nécessite une connexion Internet. Votre fiche et vos coordonnées enregistrées restent disponibles.",
  },
  ar: {
    banner: "وضع عدم الاتصال — البطاقة المحفوظة وخيارات التواصل ما زالت متاحة",
    externalAction: "يتطلب هذا الرابط اتصالاً بالإنترنت. تظل البطاقة المحفوظة وبيانات الاتصال متاحة.",
  },
};

const messages = {
  en: {
    language: "Language", how: "How it works", features: "Features", pricing: "Pricing", demo: "View demo", start: "Start building",
    heroKicker: "THE DIGITAL BUSINESS CARD FOR ALGERIA", heroTitle: "One tap.", heroTitleAccent: "Your whole business.", heroSubtitle: "Turn every introduction into a conversation. Share your identity, work, and next step through one elegant NFC card and QR profile.", create: "Create your TapDZ", liveProfile: "See a live profile", noApp: "No app required", nfcQr: "NFC + QR included", teams: "Built for teams",
    simpleShift: "THE SIMPLE SHIFT", lessPaper: "Less paper.", moreMomentum: "More momentum.", simpleCopy: "A business card should do more than share a phone number. TapDZ gives every introduction a next step.", tapScan: "Tap or scan", tapScanCopy: "Your card works on modern phones through NFC, with a QR code for everyone else.", impression: "Make an impression", impressionCopy: "Your profile opens instantly with your work, links, language, and personality in one place.", seeHappens: "See what happens", seeHappensCopy: "Know what gets clicked, who becomes a lead, and where your next conversation starts.",
    notJustCard: "NOT JUST A CARD", connected: "Your introduction, fully connected.", connectedCopy: "Designed for the way business actually happens in Algeria: face-to-face, on WhatsApp, across languages, and always on the move.", businessActions: "BUSINESS ACTIONS", reason: "Give every tap a reason.", reasonCopy: "WhatsApp, call, booking, location, review, portfolio. Put the right next step one tap away.", analytics: "ANALYTICS", madeLocal: "MADE LOCAL", sayWay: "Say it your way.", threeLanguages: "One profile, three languages, zero awkward translation.",
    businessView: "THE BUSINESS VIEW", everyTap: "Every tap is a signal.", businessViewCopy: "Turn your profile into a small, useful growth engine for your business.", overview: "OVERVIEW", engagement: "Engagement this month", last30: "Last 30 days", profileViews: "PROFILE VIEWS", linkClicks: "LINK CLICKS", newLeads: "NEW LEADS",
    pricingKicker: "BUILT AROUND YOUR BUSINESS", pricingTitle: "Choose your name, menu, and customer actions.", pricingBody: "TapDZ is tailored to the restaurant. We confirm the profile name, menu content, contact actions, QR destination, and any physical materials together before launch.", orderComplete: "Order the complete version", ownerControl: "OWNER CONTROL", approval: "Nothing is published without approval.", ownerChoosesName: "Owner chooses the profile name", ownerProvidesMenu: "Owner supplies the menu", ownerApprovesPage: "Owner approves the final page", illustrativeData: "Illustrative dashboard preview · sample data", previewBio: "Find the restaurant, contact the team, or save the business details in one tap.", previewRole: "Restaurant · Dine-in & outdoor seating", previewMenu: "Browse the menu", previewCall: "Call restaurant", previewOnlyWhatsApp: "Preview only — open the live profile to message Bogota.", previewOnlyContact: "Preview only — save contact from the live profile.",
    startSmall: "START SMALL. GROW SMART.", nextIntro: "Your next introduction starts here.", pricingCopy: "Try a profile before you order a card. When you're ready, we'll make it physical, premium, and yours.", earlyList: "Join the early list", professional: "THE PROFESSIONAL", popular: "Most popular", oneTime: "one-time", connectedCard: "A connected card and a profile that keeps working after the handshake.", requestCard: "Request your card", noSubscription: "No subscription for the starter profile.", finalTitle: "Make the next hello worth remembering.", explore: "Explore the live demo", contact: "Contact",
    shopKicker: "SHOP CAMPAIGN KIT", shopTitle: "Run an offer from your phone.", shopSubtitle: "Create a promotion, download its QR code, and put it on your counter. No computer required.", yourOffer: "1 · YOUR OFFER", makeScan: "Make it worth the scan.", businessName: "Business name", offerTitle: "Offer title", details: "Details", couponCode: "Coupon code", saveOffer: "Save offer", demoMode: "Demo mode", previewOffer: "Preview offer", qrCode: "2 · QR CODE", printShare: "Print or share.", downloadQr: "Download QR PNG", dynamicDestination: "This is a dynamic destination. Change the offer without printing a new code.", nfcTag: "3 · NFC TAG", nfcPhysical: "NFC is the physical tap.", nfcCopy: "Buy reusable NFC tags or cards, then write the same offer link to the tag with a compatible Android phone. TapDZ manages the destination; the physical tag carries the link.", signInSave: "Demo mode: sign in from the dashboard to save changes for a real shop.", campaignSnapshot: "CAMPAIGN SNAPSHOT", simpleNumbers: "Keep the numbers simple.", simpleNumbersCopy: "Track scans, claims, redemptions, WhatsApp conversations, and new leads from the same campaign link.", qrScans: "QR scans", claims: "Offer claims", whatsappTaps: "WhatsApp taps", support: "Need help installing a tag?", messageSupport: "Message TapDZ support", qrReady: "QR ready", scans: "scans", live: "live", verified: "verified", sharedVia: "shared via TapDZ", builtFor: "BUILT FOR PEOPLE WHO MOVE BUSINESS FORWARD", last7: "Last 7 days", nfcCard: "NFC + QR card", customProfile: "Custom profile page", contactActions: "WhatsApp & contact actions", scanAnalytics: "Basic scan analytics", whatsappMe: "WhatsApp me", bookCall: "Book a call", pilotRange: "pilot range",
    offerCode: "YOUR OFFER CODE", validUntil: "Valid until", showCounter: "Show this page at the counter", messageShop: "Message the shop", callShop: "Call the shop", oneUse: "One use per customer. Offer subject to availability.", demoOffer: "Demo offer — sign in to the shop dashboard to publish your own.", campaign: "Campaign"
  },
  fr: {
    language: "Langue", how: "Comment ça marche", features: "Fonctionnalités", pricing: "Tarifs", demo: "Voir la démo", start: "Commencer",
    heroKicker: "LA CARTE DE VISITE DIGITALE POUR L'ALGÉRIE", heroTitle: "Un seul geste.", heroTitleAccent: "Tout votre business.", heroSubtitle: "Transformez chaque rencontre en conversation. Partagez votre identité, votre travail et la prochaine étape avec une carte NFC et un profil QR élégant.", create: "Créer votre TapDZ", liveProfile: "Voir un profil", noApp: "Aucune app requise", nfcQr: "NFC + QR inclus", teams: "Pensé pour les équipes",
    simpleShift: "LE CHANGEMENT SIMPLE", lessPaper: "Moins de papier.", moreMomentum: "Plus d'élan.", simpleCopy: "Une carte de visite doit faire plus que partager un numéro. TapDZ donne une prochaine étape à chaque rencontre.", tapScan: "Touchez ou scannez", tapScanCopy: "Votre carte fonctionne avec le NFC sur les téléphones récents, et avec un QR pour tous les autres.", impression: "Faites impression", impressionCopy: "Votre profil s'ouvre instantanément avec votre travail, vos liens, votre langue et votre personnalité.", seeHappens: "Voyez le résultat", seeHappensCopy: "Sachez ce qui est cliqué, qui devient un prospect et d'où vient votre prochaine conversation.",
    notJustCard: "PLUS QU'UNE CARTE", connected: "Votre présentation, connectée.", connectedCopy: "Conçu pour le business en Algérie : en face à face, sur WhatsApp, dans plusieurs langues et en mouvement.", businessActions: "ACTIONS BUSINESS", reason: "Donnez une raison à chaque tap.", reasonCopy: "WhatsApp, appel, réservation, adresse, avis, portfolio. La bonne action à un geste.", analytics: "ANALYTIQUE", madeLocal: "PENSÉ LOCAL", sayWay: "Dites-le à votre façon.", threeLanguages: "Un profil, trois langues, sans traduction maladroite.",
    businessView: "VUE BUSINESS", everyTap: "Chaque tap est un signal.", businessViewCopy: "Transformez votre profil en un petit moteur utile pour développer votre activité.", overview: "APERÇU", engagement: "Engagement ce mois-ci", last30: "30 derniers jours", profileViews: "VUES DU PROFIL", linkClicks: "CLICS SUR LES LIENS", newLeads: "NOUVEAUX PROSPECTS",
    pricingKicker: "ADAPTÉ À VOTRE ACTIVITÉ", pricingTitle: "Choisissez votre nom, votre menu et les actions clients.", pricingBody: "TapDZ s'adapte au restaurant. Nous validons ensemble le nom du profil, le menu, les moyens de contact, la destination QR et les supports physiques avant le lancement.", orderComplete: "Commander la version complète", ownerControl: "CONTRÔLE DU COMMERÇANT", approval: "Rien n'est publié sans validation.", ownerChoosesName: "Le commerçant choisit le nom du profil", ownerProvidesMenu: "Le commerçant fournit le menu", ownerApprovesPage: "Le commerçant valide la page finale", illustrativeData: "Aperçu illustratif du tableau de bord · données fictives", previewBio: "Trouvez le restaurant, contactez l'équipe ou enregistrez ses coordonnées en un geste.", previewRole: "Restaurant · sur place et en terrasse", previewMenu: "Voir le menu", previewCall: "Appeler le restaurant", previewOnlyWhatsApp: "Aperçu uniquement — ouvrez le profil pour écrire à Bogota.", previewOnlyContact: "Aperçu uniquement — enregistrez le contact depuis le profil.",
    startSmall: "COMMENCEZ PETIT. GRANDISSEZ BIEN.", nextIntro: "Votre prochaine rencontre commence ici.", pricingCopy: "Testez un profil avant de commander une carte. Quand vous êtes prêt, nous la rendons physique, premium et vraiment vôtre.", earlyList: "Rejoindre la liste", professional: "LE PROFESSIONNEL", popular: "Le plus populaire", oneTime: "une fois", connectedCard: "Une carte connectée et un profil qui continue à travailler après la poignée de main.", requestCard: "Demander votre carte", noSubscription: "Pas d'abonnement pour le profil de départ.", finalTitle: "Rendez le prochain bonjour mémorable.", explore: "Explorer la démo", contact: "Contact",
    shopKicker: "KIT CAMPAGNE BOUTIQUE", shopTitle: "Lancez une offre depuis votre téléphone.", shopSubtitle: "Créez une promotion, téléchargez son QR et placez-le sur votre comptoir. Aucun ordinateur requis.", yourOffer: "1 · VOTRE OFFRE", makeScan: "Donnez envie de scanner.", businessName: "Nom du commerce", offerTitle: "Titre de l'offre", details: "Détails", couponCode: "Code promo", saveOffer: "Enregistrer", demoMode: "Mode démo", previewOffer: "Prévisualiser", qrCode: "2 · CODE QR", printShare: "Imprimez ou partagez.", downloadQr: "Télécharger le QR PNG", dynamicDestination: "La destination est dynamique. Modifiez l'offre sans réimprimer le code.", nfcTag: "3 · ÉTIQUETTE NFC", nfcPhysical: "Le NFC est un support physique.", nfcCopy: "Achetez des tags ou cartes NFC réutilisables, puis écrivez le même lien avec un téléphone Android compatible. TapDZ gère la destination ; le tag physique porte le lien.", signInSave: "Mode démo : connectez-vous au tableau de bord pour enregistrer les changements.", campaignSnapshot: "RÉSUMÉ DE CAMPAGNE", simpleNumbers: "Gardez les chiffres simples.", simpleNumbersCopy: "Suivez les scans, les demandes, les utilisations, les conversations WhatsApp et les nouveaux prospects.", qrScans: "Scans QR", claims: "Demandes d'offre", whatsappTaps: "Taps WhatsApp", support: "Besoin d'aide pour installer un tag ?", messageSupport: "Écrire au support TapDZ", qrReady: "QR prêt", scans: "scans", live: "en ligne", verified: "vérifié", sharedVia: "partagé via TapDZ", builtFor: "POUR CEUX QUI FONT AVANCER LE BUSINESS", last7: "7 derniers jours", nfcCard: "Carte NFC + QR", customProfile: "Profil personnalisé", contactActions: "WhatsApp et contacts", scanAnalytics: "Analytique de base", whatsappMe: "Écrire sur WhatsApp", bookCall: "Réserver un appel", pilotRange: "fourchette pilote",
    offerCode: "VOTRE CODE", validUntil: "Valable jusqu'au", showCounter: "Montrez cette page au comptoir", messageShop: "Contacter le commerce", callShop: "Appeler le commerce", oneUse: "Une utilisation par client. Offre selon disponibilité.", demoOffer: "Offre démo — connectez-vous au tableau de bord pour publier la vôtre.", campaign: "Campagne"
  },
  ar: {
    language: "اللغة", how: "كيف تعمل", features: "المزايا", pricing: "الأسعار", demo: "شاهد العرض", start: "ابدأ الآن",
    heroKicker: "بطاقة الأعمال الرقمية للجزائر", heroTitle: "لمسة واحدة.", heroTitleAccent: "كل أعمالك.", heroSubtitle: "حوّل كل تعارف إلى محادثة. شارك هويتك وأعمالك والخطوة التالية عبر بطاقة NFC وملف QR أنيق.", create: "أنشئ TapDZ", liveProfile: "شاهد ملفاً حياً", noApp: "لا يحتاج تطبيقاً", nfcQr: "NFC و QR متوفران", teams: "مصمم للفرق",
    simpleShift: "التغيير البسيط", lessPaper: "ورق أقل.", moreMomentum: "تقدم أكبر.", simpleCopy: "بطاقة الأعمال يجب أن تفعل أكثر من مشاركة رقم الهاتف. TapDZ يمنح كل تعارف خطوة تالية.", tapScan: "المس أو امسح", tapScanCopy: "تعمل بطاقتك عبر NFC في الهواتف الحديثة، مع QR للجميع.", impression: "اترك انطباعاً", impressionCopy: "يفتح ملفك فوراً مع أعمالك وروابطك ولغتك وشخصيتك في مكان واحد.", seeHappens: "تابع النتائج", seeHappensCopy: "اعرف ما يتم الضغط عليه ومن يتحول إلى عميل محتمل ومن أين تبدأ محادثتك التالية.",
    notJustCard: "ليست مجرد بطاقة", connected: "تعريفك، متصل بالكامل.", connectedCopy: "مصمم لطريقة ممارسة الأعمال في الجزائر: وجهاً لوجه، عبر واتساب، وبأكثر من لغة.", businessActions: "إجراءات الأعمال", reason: "اجعل لكل لمسة سبباً.", reasonCopy: "واتساب، اتصال، حجز، موقع، تقييم ومحفظة أعمال. ضع الخطوة الصحيحة على بُعد لمسة.", analytics: "التحليلات", madeLocal: "محلي", sayWay: "قلها بطريقتك.", threeLanguages: "ملف واحد، ثلاث لغات، وترجمة طبيعية.",
    businessView: "نظرة الأعمال", everyTap: "كل لمسة إشارة.", businessViewCopy: "حوّل ملفك إلى محرك نمو صغير ومفيد لعملك.", overview: "نظرة عامة", engagement: "التفاعل هذا الشهر", last30: "آخر 30 يوماً", profileViews: "مشاهدات الملف", linkClicks: "نقرات الروابط", newLeads: "عملاء محتملون جدد",
    pricingKicker: "مصمم ليناسب نشاطك", pricingTitle: "اختر اسمك وقائمتك وإجراءات عملائك.", pricingBody: "يُصمم TapDZ ليناسب المطعم. نتفق معك قبل الإطلاق على اسم الملف ومحتوى القائمة وطرق التواصل ووجهة QR وأي مواد مادية.", orderComplete: "اطلب النسخة الكاملة", ownerControl: "تحكم صاحب النشاط", approval: "لا يُنشر شيء دون موافقة.", ownerChoosesName: "يختار صاحب النشاط اسم الملف", ownerProvidesMenu: "يقدم صاحب النشاط القائمة", ownerApprovesPage: "يعتمد صاحب النشاط الصفحة النهائية", illustrativeData: "معاينة توضيحية للوحة التحكم · بيانات تجريبية", previewBio: "اعثر على المطعم أو تواصل مع الفريق أو احفظ بيانات النشاط بلمسة واحدة.", previewRole: "مطعم · تناول الطعام في الداخل أو في الهواء الطلق", previewMenu: "تصفح القائمة", previewCall: "اتصل بالمطعم", previewOnlyWhatsApp: "معاينة فقط — افتح الملف المباشر لمراسلة Bogota.", previewOnlyContact: "معاينة فقط — احفظ جهة الاتصال من الملف المباشر.",
    startSmall: "ابدأ صغيراً. انمُ بذكاء.", nextIntro: "تعارفك القادم يبدأ هنا.", pricingCopy: "جرّب الملف قبل طلب البطاقة. عندما تستعد، نجعله مادياً وفاخراً وخاصاً بك.", earlyList: "انضم إلى القائمة", professional: "الباقة الاحترافية", popular: "الأكثر شعبية", oneTime: "مرة واحدة", connectedCard: "بطاقة متصلة وملف يستمر بالعمل بعد المصافحة.", requestCard: "اطلب بطاقتك", noSubscription: "لا اشتراك للملف الأساسي.", finalTitle: "اجعل التحية القادمة لا تُنسى.", explore: "استكشف العرض", contact: "تواصل",
    shopKicker: "حزمة حملة المتجر", shopTitle: "أطلق عرضاً من هاتفك.", shopSubtitle: "أنشئ عرضاً، حمّل رمز QR وضعه على الطاولة. لا تحتاج إلى كمبيوتر.", yourOffer: "1 · عرضك", makeScan: "اجعل المسح يستحق.", businessName: "اسم النشاط", offerTitle: "عنوان العرض", details: "التفاصيل", couponCode: "رمز الخصم", saveOffer: "حفظ العرض", demoMode: "وضع تجريبي", previewOffer: "معاينة العرض", qrCode: "2 · رمز QR", printShare: "اطبع أو شارك.", downloadQr: "تحميل QR بصيغة PNG", dynamicDestination: "هذه وجهة ديناميكية. غيّر العرض من دون طباعة رمز جديد.", nfcTag: "3 · بطاقة NFC", nfcPhysical: "NFC يحتاج إلى قطعة مادية.", nfcCopy: "اشترِ بطاقات أو ملصقات NFC قابلة لإعادة الاستخدام، ثم اكتب الرابط نفسه باستخدام هاتف Android متوافق. يدير TapDZ الوجهة؛ وتحمل القطعة المادية الرابط.", signInSave: "وضع تجريبي: سجّل الدخول من لوحة التحكم لحفظ التغييرات.", campaignSnapshot: "ملخص الحملة", simpleNumbers: "اجعل الأرقام بسيطة.", simpleNumbersCopy: "تابع عمليات المسح والمطالبات والاستخدامات ومحادثات واتساب والعملاء المحتملين.", qrScans: "عمليات مسح QR", claims: "مطالبات العرض", whatsappTaps: "نقرات واتساب", support: "هل تحتاج مساعدة في تثبيت البطاقة؟", messageSupport: "راسل دعم TapDZ", qrReady: "QR جاهز", scans: "عمليات مسح", live: "مباشر", verified: "موثّق", sharedVia: "تمت المشاركة عبر TapDZ", builtFor: "لمن يدفعون الأعمال إلى الأمام", last7: "آخر 7 أيام", nfcCard: "بطاقة NFC و QR", customProfile: "ملف شخصي مخصص", contactActions: "واتساب وجهات الاتصال", scanAnalytics: "تحليلات المسح الأساسية", whatsappMe: "راسلني على واتساب", bookCall: "احجز مكالمة", pilotRange: "نطاق تجريبي",
    offerCode: "رمز العرض", validUntil: "صالح حتى", showCounter: "اعرض هذه الصفحة عند المحاسبة", messageShop: "راسل المتجر", callShop: "اتصل بالمحل", oneUse: "استخدام واحد لكل عميل. العرض حسب التوفر.", demoOffer: "عرض تجريبي — سجّل الدخول لنشر عرضك الخاص.", campaign: "الحملة"
  }
} as const;

type MessageKey = keyof typeof messages.en;

function getStoredLocale(): Locale {
  try {
    const storedLocale = localStorage.getItem("tapdz-locale");
    return storedLocale === "fr" || storedLocale === "ar" ? storedLocale : "en";
  } catch {
    return "en";
  }
}

function storeLocale(locale: Locale) {
  try {
    localStorage.setItem("tapdz-locale", locale);
  } catch {
    // Locale changes still work for this session when storage is unavailable.
  }
}

const LocaleContext = createContext<{ locale: Locale; setLocale: (locale: Locale) => void; t: (key: MessageKey) => string }>({
  locale: "en", setLocale: () => undefined, t: key => messages.en[key]
});

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(getStoredLocale);
  const setLocale = (next: Locale) => { setLocaleState(next); storeLocale(next); };
  useEffect(() => { document.documentElement.lang = locale; document.documentElement.dir = locale === "ar" ? "rtl" : "ltr"; }, [locale]);
  const value = useMemo(() => ({ locale, setLocale, t: (key: MessageKey) => messages[locale][key] || messages.en[key] }), [locale]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() { return useContext(LocaleContext); }

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useLocale();
  return <label className="language-switcher"><span className="sr-only">{t("language")}</span><select value={locale} onChange={event => { const next = event.target.value; if (next === "en" || next === "fr" || next === "ar") setLocale(next); }} aria-label={t("language")}><option value="en">English</option><option value="fr">Français</option><option value="ar">العربية</option></select></label>;
}
