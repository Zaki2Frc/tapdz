import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link } from "wouter";
import { BarChart3, ExternalLink, LayoutDashboard, LogOut, Plus, ScanLine, Save, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { LanguageSwitcher, useLocale, type Locale } from "@/lib/i18n";
import { PUBLIC_HOST } from "@/lib/siteConfig";

type CardForm = {
  displayName: string;
  slug: string;
  title: string;
  company: string;
  bio: string;
  avatarUrl: string;
  coverUrl: string;
  phone: string;
  email: string;
  whatsapp: string;
  website: string;
  location: string;
  language: Locale;
  primaryColor: string;
  backgroundColor: string;
};

const emptyForm: CardForm = {
  displayName: "", slug: "", title: "", company: "", bio: "", avatarUrl: "", coverUrl: "", phone: "",
  email: "", whatsapp: "", website: "", location: "", language: "en", primaryColor: "#b88c2c",
  backgroundColor: "#fffdf9",
};

const labels = {
  en: {
    overview: "Overview", teamCards: "Team cards", analytics: "Analytics", logout: "Log out",
    workspace: "YOUR WORKSPACE", greeting: "Good to see you", intro: "Manage your workspace, cards, and the conversations they create.",
    views: "PROFILE VIEWS", clicks: "LINK CLICKS", leads: "NEW INQUIRIES", connect: "Connect a card to begin", lastThirtyDays: "Last 30 days",
    yourCards: "Your cards", cardSubtitle: "Edit your profile, links, language, and visual identity.",
    newCard: "New card", createWorkspace: "Create workspace", workspaceName: "Workspace name",
    workspaceRequired: "Create a workspace to start building and publishing cards.",
    noCards: "Your identity starts here.", createFirst: "Create a workspace card to add contact details and shareable links.",
    edit: "Edit", view: "View card", save: "Save changes", cancel: "Cancel", create: "Create card",
    name: "Display name", slug: "Public URL slug", title: "Role / title", company: "Company",
    bio: "About", avatar: "Avatar URL", cover: "Cover image URL", phone: "Phone", email: "Email", whatsapp: "WhatsApp", website: "Website",
    location: "Location", language: "Card language", theme: "Brand colors", primary: "Primary", background: "Background",
    preview: "Live preview", links: "Card links", linkLabel: "Link label", linkUrl: "https://example.com",
    addLink: "Add link", publish: "Publish", unpublish: "Unpublish", draft: "Draft", active: "Published",
    saveSuccess: "Card saved", workspaceSuccess: "Workspace created", linkAdded: "Link added",
    team: "Members", teamHint: "Add existing TapDZ accounts and manage their workspace roles.", memberEmail: "Member email", addMember: "Add member", removeMember: "Remove", memberAdded: "Member added", deleteCard: "Delete card",
    inquiries: "Contact & order inquiries", noInquiries: "New card inquiries will appear here.", received: "Received", inProgress: "In progress", closed: "Closed", cancelled: "Cancelled",
    media: "Card media", mediaUrl: "HTTPS media URL", mediaAlt: "Image description", addMedia: "Add media",
  },
  fr: {
    overview: "Vue d’ensemble", teamCards: "Cartes d’équipe", analytics: "Analytique", logout: "Déconnexion",
    workspace: "VOTRE ESPACE", greeting: "Ravi de vous revoir", intro: "Gérez votre espace, vos cartes et les échanges qu’elles génèrent.",
    views: "VUES DU PROFIL", clicks: "CLICS SUR LES LIENS", leads: "NOUVELLES DEMANDES", connect: "Connectez une carte pour commencer", lastThirtyDays: "30 derniers jours",
    yourCards: "Vos cartes", cardSubtitle: "Modifiez votre profil, vos liens, votre langue et votre identité visuelle.",
    newCard: "Nouvelle carte", createWorkspace: "Créer un espace", workspaceName: "Nom de l’espace",
    workspaceRequired: "Créez un espace pour commencer à créer et publier des cartes.",
    noCards: "Votre identité commence ici.", createFirst: "Créez une carte pour ajouter vos coordonnées et vos liens.",
    edit: "Modifier", view: "Voir la carte", save: "Enregistrer", cancel: "Annuler", create: "Créer la carte",
    name: "Nom affiché", slug: "Adresse publique", title: "Poste / titre", company: "Entreprise",
    bio: "À propos", avatar: "URL de l’avatar", cover: "URL de la couverture", phone: "Téléphone", email: "E-mail", whatsapp: "WhatsApp", website: "Site web",
    location: "Adresse", language: "Langue de la carte", theme: "Couleurs de marque", primary: "Principale", background: "Arrière-plan",
    preview: "Aperçu en direct", links: "Liens de la carte", linkLabel: "Nom du lien", linkUrl: "https://exemple.dz",
    addLink: "Ajouter un lien", publish: "Publier", unpublish: "Dépublier", draft: "Brouillon", active: "Publié",
    saveSuccess: "Carte enregistrée", workspaceSuccess: "Espace créé", linkAdded: "Lien ajouté",
    team: "Membres", teamHint: "Ajoutez des comptes TapDZ existants et gérez leurs rôles dans l’espace.", memberEmail: "E-mail du membre", addMember: "Ajouter", removeMember: "Retirer", memberAdded: "Membre ajouté", deleteCard: "Supprimer la carte",
    inquiries: "Demandes de contact et commandes", noInquiries: "Les nouvelles demandes apparaîtront ici.", received: "Reçue", inProgress: "En cours", closed: "Fermée", cancelled: "Annulée",
    media: "Médias de la carte", mediaUrl: "URL du média HTTPS", mediaAlt: "Description de l’image", addMedia: "Ajouter",
  },
  ar: {
    overview: "نظرة عامة", teamCards: "بطاقات الفريق", analytics: "التحليلات", logout: "تسجيل الخروج",
    workspace: "مساحة العمل", greeting: "سعيدون بعودتك", intro: "أدر مساحة العمل والبطاقات والمحادثات التي تنشئها.",
    views: "مشاهدات الملف", clicks: "نقرات الروابط", leads: "استفسارات جديدة", connect: "اربط بطاقة للبدء", lastThirtyDays: "آخر 30 يوماً",
    yourCards: "بطاقاتك", cardSubtitle: "عدّل ملفك وروابطك ولغتك وهويتك البصرية.",
    newCard: "بطاقة جديدة", createWorkspace: "إنشاء مساحة عمل", workspaceName: "اسم مساحة العمل",
    workspaceRequired: "أنشئ مساحة عمل للبدء في بناء البطاقات ونشرها.",
    noCards: "هويتك تبدأ هنا.", createFirst: "أنشئ بطاقة لإضافة معلومات الاتصال والروابط القابلة للمشاركة.",
    edit: "تعديل", view: "عرض البطاقة", save: "حفظ التغييرات", cancel: "إلغاء", create: "إنشاء البطاقة",
    name: "الاسم المعروض", slug: "الرابط العام", title: "المسمى الوظيفي", company: "الشركة",
    bio: "نبذة", avatar: "رابط الصورة الشخصية", cover: "رابط صورة الغلاف", phone: "الهاتف", email: "البريد الإلكتروني", whatsapp: "واتساب", website: "الموقع",
    location: "الموقع الجغرافي", language: "لغة البطاقة", theme: "ألوان العلامة التجارية", primary: "أساسي", background: "الخلفية",
    preview: "معاينة مباشرة", links: "روابط البطاقة", linkLabel: "اسم الرابط", linkUrl: "https://example.com",
    addLink: "إضافة رابط", publish: "نشر", unpublish: "إلغاء النشر", draft: "مسودة", active: "منشورة",
    saveSuccess: "تم حفظ البطاقة", workspaceSuccess: "تم إنشاء مساحة العمل", linkAdded: "تمت إضافة الرابط",
    team: "الأعضاء", teamHint: "أضف حسابات TapDZ الحالية وأدر أدوارها في مساحة العمل.", memberEmail: "بريد العضو", addMember: "إضافة عضو", removeMember: "إزالة", memberAdded: "تمت إضافة العضو", deleteCard: "حذف البطاقة",
    inquiries: "استفسارات التواصل والطلبات", noInquiries: "ستظهر هنا استفسارات البطاقات الجديدة.", received: "جديد", inProgress: "قيد المتابعة", closed: "مغلق", cancelled: "ملغى",
    media: "وسائط البطاقة", mediaUrl: "رابط وسائط HTTPS", mediaAlt: "وصف الصورة", addMedia: "إضافة وسائط",
  },
} as const;

function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70);
}

export default function Dashboard() {
  const { user, loading, logout } = useAuth({ redirectOnUnauthenticated: true });
  const { locale } = useLocale();
  const copy = labels[locale];
  const utils = trpc.useUtils();
  const workspaces = trpc.workspaces.mine.useQuery(undefined, { enabled: Boolean(user) });
  const legacyProfiles = trpc.profiles.mine.useQuery(undefined, { enabled: Boolean(user) });
  const [workspaceId, setWorkspaceId] = useState<number>();
  const [selectedProfileId, setSelectedProfileId] = useState<number>();
  const [form, setForm] = useState<CardForm>(emptyForm);
  const [editing, setEditing] = useState(false);
  const [workspaceName, setWorkspaceName] = useState("");
  const [newLinkLabel, setNewLinkLabel] = useState("");
  const [newLinkUrl, setNewLinkUrl] = useState("");
  const [newItemKind, setNewItemKind] = useState<"link" | "section">("link");
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaAlt, setMediaAlt] = useState("");
  const memberships = workspaces.data ?? [];
  const currentWorkspace = memberships.find(workspace => workspace.id === workspaceId);
  useEffect(() => {
    if (!workspaceId && memberships.length) setWorkspaceId(memberships[0].id);
  }, [workspaceId, memberships]);
  const workspaceProfiles = trpc.profiles.inWorkspace.useQuery({ workspaceId: workspaceId ?? 0 }, { enabled: Boolean(user && workspaceId) });
  const analytics = trpc.workspaces.analytics.useQuery({ workspaceId: workspaceId ?? 0 }, { enabled: Boolean(workspaceId) });
  const activeProfiles = workspaceId ? workspaceProfiles.data ?? [] : legacyProfiles.data ?? [];
  const selectedProfile = activeProfiles.find(profile => profile.id === selectedProfileId);
  const cardItems = trpc.profiles.items.useQuery(
    { workspaceId: workspaceId ?? 0, profileId: selectedProfileId ?? 0 },
    { enabled: Boolean(workspaceId && selectedProfileId === selectedProfile?.id) },
  );
  const cardMedia = trpc.profiles.media.useQuery(
    { workspaceId: workspaceId ?? 0, profileId: selectedProfileId ?? 0 },
    { enabled: Boolean(workspaceId && selectedProfileId === selectedProfile?.id) },
  );
  const members = trpc.members.list.useQuery({ workspaceId: workspaceId ?? 0 }, { enabled: Boolean(workspaceId) });
  const inquiries = trpc.cardInquiries.mine.useQuery({ workspaceId: workspaceId ?? 0 }, { enabled: Boolean(workspaceId) });
  const [memberEmail, setMemberEmail] = useState("");
  const createWorkspace = trpc.workspaces.create.useMutation({
    onSuccess: async workspace => {
      setWorkspaceId(workspace.id);
      setWorkspaceName("");
      await utils.workspaces.mine.invalidate();
      toast.success(copy.workspaceSuccess);
    },
    onError: error => toast.error(error.message),
  });
  const createProfile = trpc.profiles.create.useMutation({
    onSuccess: async profile => {
      setEditing(false);
      setSelectedProfileId(profile.id);
      await Promise.all([utils.profiles.inWorkspace.invalidate(), utils.profiles.mine.invalidate()]);
      toast.success(copy.saveSuccess);
    },
    onError: error => toast.error(error.message),
  });
  const updateProfile = trpc.profiles.update.useMutation({
    onSuccess: async profile => {
      setEditing(false);
      await Promise.all([utils.profiles.inWorkspace.invalidate(), utils.profiles.mine.invalidate()]);
      if (profile) toast.success(copy.saveSuccess);
    },
    onError: error => toast.error(error.message),
  });
  const updateStatus = trpc.profiles.publish.useMutation({
    onSuccess: async () => {
      await utils.profiles.inWorkspace.invalidate();
      await utils.profiles.mine.invalidate();
    },
    onError: error => toast.error(error.message),
  });
  const deleteProfile = trpc.profiles.delete.useMutation({
    onSuccess: async () => {
      setEditing(false);
      setSelectedProfileId(undefined);
      await Promise.all([utils.profiles.inWorkspace.invalidate(), utils.profiles.mine.invalidate()]);
    },
    onError: error => toast.error(error.message),
  });
  const addItem = trpc.profiles.createItem.useMutation({
    onSuccess: async () => {
      setNewLinkLabel("");
      setNewLinkUrl("");
      setNewItemKind("link");
      await cardItems.refetch();
      toast.success(copy.memberAdded);
    },
    onError: error => toast.error(error.message),
  });
  const removeItem = trpc.profiles.deleteItem.useMutation({
    onSuccess: () => void cardItems.refetch(),
    onError: error => toast.error(error.message),
  });
  const addMedia = trpc.profiles.createMedia.useMutation({
    onSuccess: async () => {
      setMediaUrl("");
      setMediaAlt("");
      await cardMedia.refetch();
    },
    onError: error => toast.error(error.message),
  });
  const removeMedia = trpc.profiles.deleteMedia.useMutation({
    onSuccess: () => void cardMedia.refetch(),
    onError: error => toast.error(error.message),
  });
  const addMember = trpc.members.addByEmail.useMutation({
    onSuccess: async () => {
      setMemberEmail("");
      await utils.members.list.invalidate();
      toast.success(copy.memberAdded);
    },
    onError: error => toast.error(error.message),
  });
  const setMemberRole = trpc.members.setRole.useMutation({
    onSuccess: () => void utils.members.list.invalidate(),
    onError: error => {
      toast.error(error.message);
      void utils.members.list.invalidate();
    },
  });
  const removeMember = trpc.members.remove.useMutation({
    onSuccess: () => void utils.members.list.invalidate(),
    onError: error => toast.error(error.message),
  });
  const updateInquiry = trpc.cardInquiries.setStatus.useMutation({
    onSuccess: () => void utils.cardInquiries.mine.invalidate(),
    onError: error => toast.error(error.message),
  });
  const startNewCard = () => {
    setSelectedProfileId(undefined);
    setForm({ ...emptyForm, language: locale });
    setEditing(true);
  };
  const editCard = (profileId: number) => {
    const profile = activeProfiles.find(item => item.id === profileId);
    if (!profile) return;
    setSelectedProfileId(profileId);
    setForm({
      displayName: profile.displayName,
      slug: profile.slug,
      title: profile.title ?? "",
      company: profile.company ?? "",
      bio: profile.bio ?? "",
      avatarUrl: profile.avatarUrl ?? "",
      coverUrl: profile.coverUrl ?? "",
      phone: profile.phone ?? "",
      email: profile.email ?? "",
      whatsapp: profile.whatsapp ?? "",
      website: profile.website ?? "",
      location: profile.location ?? "",
      language: profile.language,
      primaryColor: profile.theme?.primaryColor ?? "#b88c2c",
      backgroundColor: profile.theme?.backgroundColor ?? "#fffdf9",
    });
    setEditing(true);
  };
  const setField = (field: keyof CardForm, value: string) => setForm(previous => ({
    ...previous,
    [field]: value,
    ...(field === "displayName" && !selectedProfileId && !previous.slug ? { slug: slugify(value) } : {}),
  }));
  const saveCard = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!workspaceId) {
      toast.error(copy.workspaceRequired);
      return;
    }
    const payload = {
      displayName: form.displayName.trim(),
      title: form.title || null,
      company: form.company || null,
      bio: form.bio || null,
      avatarUrl: form.avatarUrl || null,
      coverUrl: form.coverUrl || null,
      phone: form.phone || null,
      email: form.email || null,
      whatsapp: form.whatsapp || null,
      website: form.website || null,
      location: form.location || null,
      language: form.language,
      theme: { primaryColor: form.primaryColor, backgroundColor: form.backgroundColor },
    };
    if (selectedProfileId) updateProfile.mutate({ workspaceId, profileId: selectedProfileId, ...payload });
    else createProfile.mutate({ workspaceId, slug: form.slug, ...payload });
  };
  const profileList = useMemo(() => activeProfiles, [activeProfiles]);
  const busy = createProfile.isPending || updateProfile.isPending;

  if (loading || !user) return <div className="dashboard-loading"><div className="loading-signal">⌁</div><p>{copy.workspace}…</p></div>;
  return <div className="app-dashboard">
    <aside className="app-sidebar">
      <Link href="/" className="brand"><span className="profile-brand-mark">⌁</span><span>TAP<span>DZ</span></span></Link>
      <div className="app-nav">
        <div className="app-nav-active"><LayoutDashboard size={16} /> {copy.overview}</div>
        <div><Users size={16} /> {copy.teamCards}</div>
        <div><BarChart3 size={16} /> {copy.analytics}</div>
      </div>
      <button className="logout-button" onClick={() => void logout()}><LogOut size={15} /> {copy.logout}</button>
    </aside>
    <main className="dashboard-content">
      <div className="dash-top">
        <div><span className="eyebrow">{copy.workspace}</span><h1>{copy.greeting}, {user.name?.split(" ")[0] || "there"}.</h1><p>{copy.intro}</p></div>
        <div className="dashboard-quick-actions">
          <LanguageSwitcher />
          {memberships.length > 0 && <select className="workspace-select" value={workspaceId ?? ""} onChange={event => {
            const nextId = Number(event.target.value);
            setWorkspaceId(nextId);
            setSelectedProfileId(undefined);
            setEditing(false);
          }} aria-label={copy.workspace}>
            {memberships.map(workspace => <option key={workspace.id} value={workspace.id}>{workspace.name}</option>)}
          </select>}
          <Link className="outline-button" href="/shop"><ScanLine size={16} /> QR campaign kit</Link>
        </div>
      </div>
      <div className="dash-stat-grid">
        <div><span>{copy.views}</span><strong>{analytics.data?.views ?? "—"}</strong><small>{workspaceId ? copy.lastThirtyDays : copy.connect}</small></div>
        <div><span>{copy.clicks}</span><strong>{analytics.data?.clicks ?? "—"}</strong><small>{workspaceId ? copy.lastThirtyDays : copy.connect}</small></div>
        <div><span>{copy.leads}</span><strong>{analytics.data?.inquiries ?? "—"}</strong><small>{workspaceId ? copy.lastThirtyDays : copy.connect}</small></div>
      </div>
      {!memberships.length && <section className="cards-panel workspace-create-panel">
        <div><span className="eyebrow">{copy.workspace}</span><h2>{copy.createWorkspace}</h2><p>{copy.workspaceRequired}</p></div>
        <form onSubmit={event => { event.preventDefault(); createWorkspace.mutate({ name: workspaceName }); }}>
          <input required minLength={2} maxLength={140} value={workspaceName} onChange={event => setWorkspaceName(event.target.value)} placeholder={copy.workspaceName} aria-label={copy.workspaceName} />
          <button className="button button-gold" disabled={createWorkspace.isPending}><Plus size={16} /> {copy.createWorkspace}</button>
        </form>
      </section>}
      <section className="cards-panel">
        <div className="panel-heading">
          <div><h2>{copy.yourCards}</h2><p>{copy.cardSubtitle}</p></div>
          {workspaceId && <button className="outline-button" onClick={startNewCard}><Plus size={16} /> {copy.newCard}</button>}
        </div>
        {editing && <div className="card-editor">
          <form onSubmit={saveCard} className="card-editor-form">
            <div className="editor-heading"><h3>{selectedProfile ? copy.edit : copy.newCard}</h3><button type="button" className="text-button" onClick={() => setEditing(false)}>{copy.cancel}</button></div>
            <div className="editor-fields">
              <label>{copy.name}<input required maxLength={140} value={form.displayName} onChange={event => setField("displayName", event.target.value)} /></label>
              {!selectedProfile && <label>{copy.slug}<input required pattern="[a-z0-9-]+" maxLength={80} value={form.slug} onChange={event => setField("slug", event.target.value)} /></label>}
              <label>{copy.title}<input maxLength={180} value={form.title} onChange={event => setField("title", event.target.value)} /></label>
              <label>{copy.company}<input maxLength={140} value={form.company} onChange={event => setField("company", event.target.value)} /></label>
              <label className="editor-wide">{copy.bio}<textarea maxLength={4000} rows={3} value={form.bio} onChange={event => setField("bio", event.target.value)} /></label>
              <label className="editor-wide">{copy.avatar}<input maxLength={2048} value={form.avatarUrl} onChange={event => setField("avatarUrl", event.target.value)} /></label>
              <label className="editor-wide">{copy.cover}<input maxLength={2048} value={form.coverUrl} onChange={event => setField("coverUrl", event.target.value)} /></label>
              <label>{copy.phone}<input type="tel" maxLength={40} value={form.phone} onChange={event => setField("phone", event.target.value)} /></label>
              <label>{copy.email}<input type="email" maxLength={320} value={form.email} onChange={event => setField("email", event.target.value)} /></label>
              <label>{copy.whatsapp}<input type="tel" maxLength={40} value={form.whatsapp} onChange={event => setField("whatsapp", event.target.value)} /></label>
              <label>{copy.website}<input type="url" maxLength={2048} value={form.website} onChange={event => setField("website", event.target.value)} /></label>
              <label className="editor-wide">{copy.location}<input maxLength={160} value={form.location} onChange={event => setField("location", event.target.value)} /></label>
            </div>
            <div className="theme-editor"><strong>{copy.theme}</strong><label>{copy.primary}<input type="color" value={form.primaryColor} onChange={event => setField("primaryColor", event.target.value)} /></label><label>{copy.background}<input type="color" value={form.backgroundColor} onChange={event => setField("backgroundColor", event.target.value)} /></label><label>{copy.language}<select value={form.language} onChange={event => setField("language", event.target.value as Locale)}><option value="en">English</option><option value="fr">Français</option><option value="ar">العربية</option></select></label></div>
            <div className="preview-editor" style={{ background: form.backgroundColor, borderTopColor: form.primaryColor }}>
              <span className="eyebrow">{copy.preview}</span><div className="preview-avatar" style={{ background: form.primaryColor }}>{form.avatarUrl ? <img src={form.avatarUrl} alt="" /> : form.displayName.slice(0, 2).toUpperCase() || "TD"}</div>
              <strong>{form.displayName || copy.name}</strong><span>{form.title || form.company || "TapDZ"}</span><p>{form.bio || copy.cardSubtitle}</p>
            </div>
            <button type="submit" className="button button-gold" disabled={busy}><Save size={16} /> {selectedProfile ? copy.save : copy.create}</button>
          </form>
        </div>}
        {selectedProfile && editing && workspaceId && <div className="card-links-editor">
          <h3>{copy.links}</h3>
          {(cardItems.data ?? []).map(item => <div className="card-item-row" key={item.id}><span>{item.kind === "section" ? "Section" : "Link"} · {item.label}</span>{item.url && <a href={item.url} target="_blank" rel="noreferrer">{item.url}</a>}<button type="button" className="icon-button" aria-label="Delete item" onClick={() => removeItem.mutate({ workspaceId, profileId: selectedProfile.id, itemId: item.id })}><Trash2 size={15} /></button></div>)}
          <form onSubmit={event => {
            event.preventDefault();
            if (!workspaceId || !selectedProfile) return;
            addItem.mutate({ workspaceId, profileId: selectedProfile.id, label: newLinkLabel, url: newItemKind === "link" ? newLinkUrl : null, kind: newItemKind });
          }}>
            <select value={newItemKind} onChange={event => setNewItemKind(event.target.value as "link" | "section")} aria-label={copy.links}><option value="link">Link</option><option value="section">Section</option></select>
            <input required maxLength={120} value={newLinkLabel} onChange={event => setNewLinkLabel(event.target.value)} placeholder={copy.linkLabel} aria-label={copy.linkLabel} />
            {newItemKind === "link" && <input required type="url" value={newLinkUrl} onChange={event => setNewLinkUrl(event.target.value)} placeholder={copy.linkUrl} aria-label={copy.linkUrl} />}
            <button className="outline-button" disabled={addItem.isPending}><Plus size={15} /> {copy.addLink}</button>
          </form>
        </div>}
        {selectedProfile && editing && workspaceId && <div className="card-links-editor">
          <h3>{copy.media}</h3>
          {(cardMedia.data ?? []).map(media => <div className="card-item-row" key={media.id}><span>{media.mediaType}</span><a href={media.url} target="_blank" rel="noreferrer">{media.altText || media.url}</a><button type="button" className="icon-button" aria-label={`${copy.media} delete`} onClick={() => removeMedia.mutate({ workspaceId, profileId: selectedProfile.id, mediaId: media.id })}><Trash2 size={15} /></button></div>)}
          <form className="media-add-form" onSubmit={event => {
            event.preventDefault();
            if (!workspaceId || !selectedProfile) return;
            addMedia.mutate({ workspaceId, profileId: selectedProfile.id, mediaType: "image", url: mediaUrl, altText: mediaAlt || null });
          }}>
            <input required type="url" pattern="https://.*" value={mediaUrl} onChange={event => setMediaUrl(event.target.value)} placeholder={copy.mediaUrl} aria-label={copy.mediaUrl} />
            <input maxLength={180} value={mediaAlt} onChange={event => setMediaAlt(event.target.value)} placeholder={copy.mediaAlt} aria-label={copy.mediaAlt} />
            <button className="outline-button" disabled={addMedia.isPending}><Plus size={15} /> {copy.addMedia}</button>
          </form>
        </div>}
        {workspaceId && workspaceProfiles.isLoading ? <div className="empty-card">{copy.connect}…</div> : profileList.length ? <div className="profile-list">
          {profileList.map(profile => <div className="profile-list-row" key={profile.id}>
            <div className="list-avatar" style={{ background: profile.theme?.primaryColor ?? undefined }}>{profile.displayName.slice(0, 2).toUpperCase()}</div>
            <div><strong>{profile.displayName}</strong><span>{PUBLIC_HOST}/p/{profile.slug}</span></div>
            <span className={`status-dot status-${profile.status}`}>{profile.status === "active" ? copy.active : copy.draft}</span>
            {workspaceId && <button className="outline-button" onClick={() => editCard(profile.id)}>{copy.edit}</button>}
            {workspaceId && ["owner", "admin"].includes(currentWorkspace?.roleKey ?? "") && <button className="outline-button" disabled={updateStatus.isPending} onClick={() => updateStatus.mutate({ workspaceId, profileId: profile.id, status: profile.status === "active" ? "draft" : "active" })}>{profile.status === "active" ? copy.unpublish : copy.publish}</button>}
            {workspaceId && ["owner", "admin"].includes(currentWorkspace?.roleKey ?? "") && <button className="icon-button" disabled={deleteProfile.isPending} aria-label={`${copy.deleteCard}: ${profile.displayName}`} onClick={() => {
              if (window.confirm(`${copy.deleteCard}: ${profile.displayName}?`)) deleteProfile.mutate({ workspaceId, profileId: profile.id });
            }}><Trash2 size={15} /></button>}
            <Link aria-label={`${copy.view}: ${profile.displayName}`} href={`/p/${profile.slug}`}><ExternalLink size={16} /></Link>
          </div>)}
        </div> : memberships.length > 0 && <div className="empty-card">
          <div className="empty-icon"><ScanLine size={22} /></div><h3>{copy.noCards}</h3><p>{copy.createFirst}</p>
          <button className="button button-gold" onClick={startNewCard}><Plus size={16} /> {copy.newCard}</button>
        </div>}
      </section>
      {workspaceId && <section className="cards-panel team-hint-panel">
        <h2>{copy.team}</h2><p>{copy.teamHint}</p>{currentWorkspace && <span>{currentWorkspace.name} · {currentWorkspace.roleKey}</span>}
        {["owner", "admin"].includes(currentWorkspace?.roleKey ?? "") && <form className="member-add-form" onSubmit={event => {
          event.preventDefault();
          addMember.mutate({ workspaceId, email: memberEmail });
        }}>
          <input required type="email" value={memberEmail} onChange={event => setMemberEmail(event.target.value)} placeholder={copy.memberEmail} aria-label={copy.memberEmail} />
          <button className="outline-button" disabled={addMember.isPending}><Plus size={15} /> {copy.addMember}</button>
        </form>}
        <div className="workspace-members">
          {(members.data ?? []).map(member => <div className="workspace-member-row" key={member.userId}>
            <div><strong>{member.name || member.email || `#${member.userId}`}</strong>{member.email && <small>{member.email}</small>}</div>
            {member.roleKey === "owner" ? <span className="member-role">{member.roleKey}</span> : ["owner", "admin"].includes(currentWorkspace?.roleKey ?? "") ? <>
              <select aria-label={`Role for ${member.email || member.userId}`} value={member.roleKey} onChange={event => {
                const roleKey = event.target.value;
                if (roleKey === "admin" || roleKey === "editor" || roleKey === "viewer") setMemberRole.mutate({ workspaceId, userId: member.userId, roleKey });
              }}><option value="admin">Admin</option><option value="editor">Editor</option><option value="viewer">Viewer</option></select>
              <button className="text-button" onClick={() => removeMember.mutate({ workspaceId, userId: member.userId })}>{copy.removeMember}</button>
            </> : <span className="member-role">{member.roleKey}</span>}
          </div>)}
        </div>
      </section>}
      {workspaceId && <section className="cards-panel inquiry-panel">
        <div className="panel-heading"><div><h2>{copy.inquiries}</h2><p>{copy.noInquiries}</p></div></div>
        {inquiries.isLoading ? <div className="empty-card">{copy.inquiries}…</div> : inquiries.data?.length ? <div className="inquiry-list">
          {inquiries.data.map(inquiry => <article className="inquiry-row" key={inquiry.id}>
            <div className="inquiry-content">
              <div><strong>{inquiry.customerName}</strong><span>{inquiry.inquiryType} · {new Date(inquiry.createdAt).toLocaleDateString(locale)}</span></div>
              <p>{inquiry.message || "—"}</p>
              <div className="inquiry-contact">{inquiry.customerPhone && <a href={`tel:${inquiry.customerPhone}`}>{inquiry.customerPhone}</a>}{inquiry.customerEmail && <a href={`mailto:${inquiry.customerEmail}`}>{inquiry.customerEmail}</a>}</div>
            </div>
            {["owner", "admin", "editor"].includes(currentWorkspace?.roleKey ?? "") ? <select aria-label={`${copy.inquiries} status`} value={inquiry.status} disabled={updateInquiry.isPending} onChange={event => {
              const status = event.target.value;
              if (status === "new" || status === "in_progress" || status === "closed" || status === "cancelled") updateInquiry.mutate({ workspaceId, inquiryId: inquiry.id, status });
            }}>
              <option value="new">{copy.received}</option><option value="in_progress">{copy.inProgress}</option><option value="closed">{copy.closed}</option><option value="cancelled">{copy.cancelled}</option>
            </select> : <span className="member-role">{inquiry.status}</span>}
          </article>)}
        </div> : <p className="inquiry-empty">{copy.noInquiries}</p>}
      </section>}
    </main>
  </div>;
}
