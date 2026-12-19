import React, { useCallback, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  Eye,
  FileText,
  Globe,
  History,
  Image as ImageIcon,
  Layers,
  Lock,
  LogOut,
  MessageSquare,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { useCms } from '../lib/cmsContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  LIMITS,
  isValidHttpsOrAssetUrl,
  makeSlug,
  truncate,
} from '../lib/validation';
import { HMS_MODULES } from '../data/hmsData';

type AdminTab =
  | 'leads'
  | 'site'
  | 'modules'
  | 'case-studies'
  | 'content'
  | 'testimonials'
  | 'media'
  | 'access'
  | 'audit';

interface LeadRow {
  id: string;
  hospitalName: string;
  contactPerson: string;
  designation: string;
  email: string;
  phone: string;
  city: string;
  hospitalType: string;
  inquiryType: string;
  status: 'new' | 'contacted' | 'scheduled' | 'closed';
  message?: string;
}

interface AuditRow {
  id: string;
  actorEmail: string;
  action: string;
  resourceType: string;
  resourceId: string;
  summary: string;
  createdAt?: { seconds?: number };
}

interface MediaRow {
  id: string;
  label: string;
  url: string;
  category: string;
  altText: string;
}

export const AdminPage: React.FC = () => {
  const {
    user,
    authReady,
    adminRole,
    isAdmin,
    signInWithGoogle,
    signOutUser,
    homepageContent,
    contactContent,
    seoContent,
    refreshPublicContent,
  } = useCms();

  const [tab, setTab] = useState<AdminTab>('leads');
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);

  // Leads
  const [leads, setLeads] = useState<LeadRow[]>([]);
  // Audit logs
  const [auditLogs, setAuditLogs] = useState<AuditRow[]>([]);
  // Media library
  const [mediaAssets, setMediaAssets] = useState<MediaRow[]>([]);
  const [mediaLabel, setMediaLabel] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaCategory, setMediaCategory] = useState('Screenshot');
  const [mediaAlt, setMediaAlt] = useState('');

  // Site content editor
  const [hpTitle, setHpTitle] = useState(homepageContent.title);
  const [hpSubtitle, setHpSubtitle] = useState(homepageContent.subtitle || '');
  const [hpPrimaryCta, setHpPrimaryCta] = useState(homepageContent.ctaPrimaryLabel || '');
  const [hpSecondaryCta, setHpSecondaryCta] = useState(homepageContent.ctaSecondaryLabel || '');
  const [hpLiveUrl, setHpLiveUrl] = useState(homepageContent.liveAppUrl || '');
  const [hpStatus, setHpStatus] = useState<'draft' | 'published'>('published');
  const [showPreview, setShowPreview] = useState(false);

  const [cEmail, setCEmail] = useState(contactContent.contactEmail || '');
  const [cPhone, setCPhone] = useState(contactContent.contactPhone || '');
  const [cWhatsapp, setCWhatsapp] = useState(contactContent.whatsappNumber || '');
  const [cAddress, setCAddress] = useState(contactContent.address || '');

  const [seoTitle, setSeoTitle] = useState(seoContent.metaTitle || '');
  const [seoDesc, setSeoDesc] = useState(seoContent.metaDescription || '');
  const [seoKeywords, setSeoKeywords] = useState(seoContent.keywords || '');

  // Module override editor
  const [selectedModId, setSelectedModId] = useState(HMS_MODULES[0].id);
  const [modVisible, setModVisible] = useState(true);
  const [modAvailability, setModAvailability] = useState<'available_prototype' | 'planned_roadmap'>('available_prototype');
  const [modDesc, setModDesc] = useState(HMS_MODULES[0].shortDescription);
  const [modScreenshot, setModScreenshot] = useState('');

  // Case study form
  const [csHospital, setCsHospital] = useState('');
  const [csLocation, setCsLocation] = useState('');
  const [csBefore, setCsBefore] = useState('');
  const [csImplemented, setCsImplemented] = useState('');
  const [csChanges, setCsChanges] = useState('');
  const [csStatus, setCsStatus] = useState<'draft' | 'published'>('draft');

  // Blog article form
  const [blogTitle, setBlogTitle] = useState('');
  const [blogCategory, setBlogCategory] = useState('Healthcare Operations');
  const [blogExcerpt, setBlogExcerpt] = useState('');
  const [blogBody, setBlogBody] = useState('');
  const [blogStatus, setBlogStatus] = useState<'draft' | 'published'>('draft');

  // FAQ form
  const [faqQ, setFaqQ] = useState('');
  const [faqA, setFaqA] = useState('');
  const [faqCat, setFaqCat] = useState('Product');

  // Testimonial form
  const [tName, setTName] = useState('');
  const [tRole, setTRole] = useState('');
  const [tOrg, setTOrg] = useState('');
  const [tOutcome, setTOutcome] = useState('');
  const [tStatus, setTStatus] = useState<'draft' | 'published'>('draft');

  // Admin role manager
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<'super_admin' | 'editor' | 'viewer'>('editor');

  const canEdit = adminRole === 'super_admin' || adminRole === 'editor';
  const isSuper = adminRole === 'super_admin';

  const logAudit = useCallback(
    async (action: string, resourceType: string, resourceId: string, summary: string) => {
      if (!user || !user.email) return;
      try {
        await addDoc(collection(db, 'audit_logs'), {
          actorUid: user.uid,
          actorEmail: user.email,
          action: truncate(action, 60),
          resourceType: truncate(resourceType, 60),
          resourceId: truncate(resourceId, 128),
          summary: truncate(summary, LIMITS.SUMMARY_MAX),
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.error('Failed to record audit log:', err);
      }
    },
    [user]
  );

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const leadSnap = await getDocs(
        query(collection(db, 'demo_requests'), orderBy('createdAt', 'desc'), limit(40))
      );
      setLeads(
        leadSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<LeadRow, 'id'>) }))
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'demo_requests');
    }

    try {
      const auditSnap = await getDocs(
        query(collection(db, 'audit_logs'), orderBy('createdAt', 'desc'), limit(40))
      );
      setAuditLogs(
        auditSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AuditRow, 'id'>) }))
      );
    } catch {
      // Ignore empty
    }

    try {
      const mediaSnap = await getDocs(query(collection(db, 'media_assets'), limit(40)));
      setMediaAssets(
        mediaSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MediaRow, 'id'>) }))
      );
    } catch {
      // Ignore empty
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      void loadAdminData();
    }
  }, [isAdmin, loadAdminData]);

  useEffect(() => {
    const found = HMS_MODULES.find((m) => m.id === selectedModId);
    if (found) {
      setModDesc(found.shortDescription);
      setModAvailability(found.availability);
    }
  }, [selectedModId]);

  const showToast = (msg: string) => {
    setErrorMsg('');
    setNotice(msg);
    setTimeout(() => setNotice(''), 4000);
  };

  if (!authReady) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#F5F7FA] px-6">
        <p className="text-sm text-slate-600">Checking authenticated session...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center bg-[#F5F7FA] px-6 py-16">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 space-y-6">
          <img
            src="/assets/aistudio/logo_9b419a5f.jpeg"
            alt="TAQVION logo"
            className="w-12 h-12 rounded-xl object-cover border border-slate-200"
          />
          <div>
            <h1 className="text-2xl font-semibold text-[#020B2D]">Admin CMS Login</h1>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Sign in with an authorized Google account to manage TAQVION HMS website content, screenshots, case studies, SEO metadata, leads, and audit logs. No administrator credentials are stored in frontend code.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="w-full py-3 px-4 rounded-lg bg-[#020B2D] text-white text-sm font-semibold hover:bg-[#0A1B52] transition-colors cursor-pointer"
          >
            Continue with Google
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center bg-[#F5F7FA] px-6 py-16">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 space-y-5">
          <ShieldCheck className="w-8 h-8 text-slate-500" />
          <h1 className="text-xl font-semibold text-[#020B2D]">Authorization required</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Signed in as <strong>{user.email}</strong>, which is not currently registered as a CMS administrator or has an unverified email. Ask a Super Admin to add your UID (
            <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">{user.uid}</code>
            ) under Roles &amp; Permissions.
          </p>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-[#020B2D] hover:bg-slate-50 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </div>
    );
  }

  const updateLeadStatus = async (id: string, status: LeadRow['status']) => {
    try {
      await updateDoc(doc(db, 'demo_requests', id), { status });
      setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
      await logAudit('update_status', 'demo_requests', id, `Updated lead status to ${status}`);
      showToast('Lead status updated.');
    } catch (err) {
      setErrorMsg('Unable to update lead status.');
      handleFirestoreError(err, OperationType.UPDATE, `demo_requests/${id}`);
    }
  };

  const saveSiteSection = async () => {
    if (!canEdit) return setErrorMsg('Editor or Super Admin role required.');
    setSaving(true);
    try {
      await setDoc(doc(db, 'site_content', 'homepage'), {
        title: truncate(hpTitle || homepageContent.title, LIMITS.TITLE_MAX),
        subtitle: truncate(hpSubtitle, LIMITS.SUBTITLE_MAX),
        ctaPrimaryLabel: truncate(hpPrimaryCta, LIMITS.CTA_MAX),
        ctaSecondaryLabel: truncate(hpSecondaryCta, LIMITS.CTA_MAX),
        liveAppUrl: truncate(hpLiveUrl, 300),
        status: hpStatus,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });

      await setDoc(doc(db, 'site_content', 'contact'), {
        title: contactContent.title,
        subtitle: contactContent.subtitle || '',
        contactEmail: truncate(cEmail, LIMITS.EMAIL_MAX),
        contactPhone: truncate(cPhone, 40),
        whatsappNumber: truncate(cWhatsapp, 40),
        address: truncate(cAddress, 300),
        liveAppUrl: truncate(hpLiveUrl, 300),
        status: 'published',
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });

      await setDoc(doc(db, 'site_content', 'seo'), {
        title: truncate(seoTitle || 'TAQVION HMS', 120),
        metaTitle: truncate(seoTitle, 120),
        metaDescription: truncate(seoDesc, 300),
        ogTitle: truncate(seoTitle, 120),
        ogDescription: truncate(seoDesc, 300),
        keywords: truncate(seoKeywords, 500),
        status: 'published',
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });

      await logAudit('upsert', 'site_content', 'global', `Saved homepage (${hpStatus}), contact, and SEO settings.`);
      await refreshPublicContent();
      showToast('Site content, contact details, and SEO metadata saved.');
    } catch (err) {
      setErrorMsg('Failed to save site content.');
      handleFirestoreError(err, OperationType.WRITE, 'site_content');
    } finally {
      setSaving(false);
    }
  };

  const saveModuleOverride = async () => {
    if (!canEdit) return setErrorMsg('Editor or Super Admin role required.');
    if (!isValidHttpsOrAssetUrl(modScreenshot)) {
      return setErrorMsg('Screenshot URL must start with https:// or /src/assets/.');
    }
    const base = HMS_MODULES.find((m) => m.id === selectedModId);
    if (!base) return;
    setSaving(true);
    try {
      await setDoc(doc(db, 'modules', base.id), {
        name: base.name,
        category: base.category,
        availability: modAvailability,
        visible: modVisible,
        shortDescription: truncate(modDesc, 400),
        screenshotUrl: truncate(modScreenshot, 500),
        workflowSummary: truncate(base.workflowSummary, 800),
        sortOrder: base.index,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
      await logAudit('update', 'modules', base.id, `Updated module ${base.name} (visible=${modVisible})`);
      await refreshPublicContent();
      showToast(`Saved module configuration for ${base.name}.`);
    } catch (err) {
      setErrorMsg('Could not save module override.');
      handleFirestoreError(err, OperationType.WRITE, `modules/${base.id}`);
    } finally {
      setSaving(false);
    }
  };

  const saveCaseStudy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return setErrorMsg('Editor or Super Admin role required.');
    if (csHospital.trim().length < 2 || csBefore.trim().length < 10 || csImplemented.trim().length < 10) {
      return setErrorMsg('Please complete hospital name, before workflow, and implemented workflows (min 10 chars).');
    }
    setSaving(true);
    try {
      const ref = await addDoc(collection(db, 'case_studies'), {
        hospitalName: truncate(csHospital, 160),
        location: truncate(csLocation, 120),
        beforeWorkflow: truncate(csBefore, 2000),
        implementedWorkflows: truncate(csImplemented, 2000),
        measuredChanges: truncate(csChanges, 2000),
        status: csStatus,
        updatedBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await logAudit('create', 'case_studies', ref.id, `Created ${csStatus} case study: ${csHospital}`);
      setCsHospital('');
      setCsLocation('');
      setCsBefore('');
      setCsImplemented('');
      setCsChanges('');
      await refreshPublicContent();
      showToast('Case study saved.');
    } catch (err) {
      setErrorMsg('Failed to save case study.');
      handleFirestoreError(err, OperationType.CREATE, 'case_studies');
    } finally {
      setSaving(false);
    }
  };

  const saveBlogArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    setSaving(true);
    try {
      const ref = await addDoc(collection(db, 'blog_articles'), {
        title: truncate(blogTitle, 180),
        slug: makeSlug(blogTitle) || `article-${Date.now()}`,
        category: truncate(blogCategory, 60),
        excerpt: truncate(blogExcerpt, 500),
        content: truncate(blogBody, 12000),
        authorName: truncate(user.displayName || user.email || 'TAQVION Team', 120),
        status: blogStatus,
        updatedBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await logAudit('create', 'blog_articles', ref.id, `Saved ${blogStatus} article: ${blogTitle}`);
      setBlogTitle('');
      setBlogExcerpt('');
      setBlogBody('');
      await refreshPublicContent();
      showToast('Blog article saved.');
    } catch (err) {
      setErrorMsg('Failed to save article.');
      handleFirestoreError(err, OperationType.CREATE, 'blog_articles');
    } finally {
      setSaving(false);
    }
  };

  const saveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    setSaving(true);
    try {
      const ref = await addDoc(collection(db, 'faqs'), {
        question: truncate(faqQ, 300),
        answer: truncate(faqA, 2000),
        category: truncate(faqCat, 60),
        sortOrder: 10,
        status: 'published',
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
      await logAudit('create', 'faqs', ref.id, `Published FAQ: ${faqQ}`);
      setFaqQ('');
      setFaqA('');
      await refreshPublicContent();
      showToast('FAQ published.');
    } catch (err) {
      setErrorMsg('Failed to save FAQ.');
      handleFirestoreError(err, OperationType.CREATE, 'faqs');
    } finally {
      setSaving(false);
    }
  };

  const saveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    setSaving(true);
    try {
      const ref = await addDoc(collection(db, 'testimonials'), {
        fullName: truncate(tName, 120),
        role: truncate(tRole, 120),
        organization: truncate(tOrg, 160),
        outcomeStatement: truncate(tOutcome, 800),
        status: tStatus,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
      await logAudit('create', 'testimonials', ref.id, `Saved ${tStatus} testimonial: ${tName}`);
      setTName('');
      setTRole('');
      setTOrg('');
      setTOutcome('');
      await refreshPublicContent();
      showToast('Testimonial saved.');
    } catch (err) {
      setErrorMsg('Failed to save testimonial.');
      handleFirestoreError(err, OperationType.CREATE, 'testimonials');
    } finally {
      setSaving(false);
    }
  };

  const saveMediaAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    if (!isValidHttpsOrAssetUrl(mediaUrl) || !mediaUrl.trim()) {
      return setErrorMsg('Provide a valid https:// or /src/assets/ URL.');
    }
    setSaving(true);
    try {
      const ref = await addDoc(collection(db, 'media_assets'), {
        label: truncate(mediaLabel, 120),
        url: truncate(mediaUrl.trim(), 500),
        category: truncate(mediaCategory, 60),
        altText: truncate(mediaAlt, 240),
        uploadedBy: user.uid,
        createdAt: serverTimestamp(),
      });
      await logAudit('create', 'media_assets', ref.id, `Registered media asset: ${mediaLabel}`);
      setMediaLabel('');
      setMediaUrl('');
      setMediaAlt('');
      await loadAdminData();
      showToast('Media asset registered.');
    } catch (err) {
      setErrorMsg('Failed to register media asset.');
      handleFirestoreError(err, OperationType.CREATE, 'media_assets');
    } finally {
      setSaving(false);
    }
  };

  const deleteMediaAsset = async (id: string) => {
    if (!isSuper) return setErrorMsg('Only Super Admins can delete media assets.');
    try {
      await deleteDoc(doc(db, 'media_assets', id));
      setMediaAssets((prev) => prev.filter((m) => m.id !== id));
      await logAudit('delete', 'media_assets', id, 'Deleted media asset reference.');
      showToast('Media asset removed.');
    } catch (err) {
      setErrorMsg('Could not delete media asset.');
      handleFirestoreError(err, OperationType.DELETE, `media_assets/${id}`);
    }
  };

  const saveAdminRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuper) return setErrorMsg('Only Super Admins can assign roles.');
    setSaving(true);
    try {
      await setDoc(doc(db, 'admins', newAdminUid.trim()), {
        email: truncate(newAdminEmail.toLowerCase(), 160),
        displayName: truncate(newAdminName, 120),
        role: newAdminRole,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await logAudit('assign_role', 'admins', newAdminUid.trim(), `Assigned ${newAdminRole} to ${newAdminEmail}`);
      setNewAdminUid('');
      setNewAdminEmail('');
      setNewAdminName('');
      showToast('Admin role saved.');
    } catch (err) {
      setErrorMsg('Failed to assign admin role.');
      handleFirestoreError(err, OperationType.WRITE, 'admins');
    } finally {
      setSaving(false);
    }
  };

  const NAV_ITEMS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'leads', label: 'Leads & Demos', icon: MessageSquare },
    { id: 'site', label: 'Site & SEO', icon: Globe },
    { id: 'modules', label: 'Modules (30)', icon: Layers },
    { id: 'case-studies', label: 'Case Studies', icon: ShieldCheck },
    { id: 'content', label: 'Blog & FAQs', icon: FileText },
    { id: 'testimonials', label: 'Testimonials', icon: Users },
    { id: 'media', label: 'Media Library', icon: ImageIcon },
    { id: 'access', label: 'Role Permissions', icon: Lock },
    { id: 'audit', label: 'Audit Logs', icon: History },
  ];

  return (
    <div className="min-h-screen bg-[#F5F7FA]">
      <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <div>
              <p className="text-xs font-medium text-[#007799]">
                Role: {adminRole}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[#020B2D] truncate">
                {user.email}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#020B2D] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </div>

          <nav className="bg-white border border-slate-200 rounded-2xl p-2 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#020B2D] text-white'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-[#020B2D]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace */}
        <main className="lg:col-span-9 space-y-6">
          {notice && (
            <div className="px-4 py-3 rounded-xl bg-[#E8FCFF] border border-[#12D9FF] text-sm text-[#020B2D]">
              {notice}
            </div>
          )}
          {errorMsg && (
            <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
              {errorMsg}
            </div>
          )}

          {/* Tab: Leads */}
          {tab === 'leads' && (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-semibold text-[#020B2D]">Demo Requests &amp; Inquiries</h1>
                  <p className="text-xs text-slate-500 mt-1">
                    PII-protected lead registry accessible strictly to verified administrators.
                  </p>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {leads.length} records
                </span>
              </div>
              {leads.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  No demo requests submitted yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm min-w-[680px]">
                    <thead>
                      <tr className="border-b border-slate-200 bg-[#F5F7FA] text-xs font-semibold text-slate-600">
                        <th className="py-3 px-5">Hospital / Org</th>
                        <th className="py-3 px-5">Contact</th>
                        <th className="py-3 px-5">Type</th>
                        <th className="py-3 px-5">City</th>
                        <th className="py-3 px-5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {leads.map((row) => (
                        <tr key={row.id} className="hover:bg-slate-50">
                          <td className="py-3.5 px-5 font-medium text-[#020B2D]">{row.hospitalName}</td>
                          <td className="py-3.5 px-5 text-slate-600">
                            <div>{row.contactPerson}</div>
                            <div className="text-xs text-slate-400">{row.email} · {row.phone}</div>
                          </td>
                          <td className="py-3.5 px-5 text-slate-600 capitalize">{row.inquiryType}</td>
                          <td className="py-3.5 px-5 text-slate-600">{row.city}</td>
                          <td className="py-3.5 px-5">
                            <select
                              value={row.status}
                              onChange={(e) =>
                                void updateLeadStatus(row.id, e.target.value as LeadRow['status'])
                              }
                              className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                            >
                              <option value="new">New</option>
                              <option value="contacted">Contacted</option>
                              <option value="scheduled">Scheduled</option>
                              <option value="closed">Closed</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Tab: Site & SEO */}
          {tab === 'site' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h1 className="text-xl font-semibold text-[#020B2D]">Homepage, Contact &amp; SEO</h1>
                  <p className="text-xs text-slate-500 mt-1">Preview drafts before publishing live.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPreview((p) => !p)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 text-[#020B2D] cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  {showPreview ? 'Hide Preview' : 'Preview Before Publishing'}
                </button>
              </div>

              {showPreview && (
                <div className="p-6 rounded-xl bg-[#020B2D] text-white space-y-2">
                  <p className="text-xs text-[#12D9FF]">Live Hero Preview ({hpStatus})</p>
                  <h2 className="text-2xl font-semibold">{hpTitle}</h2>
                  <p className="text-sm text-slate-300">{hpSubtitle}</p>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Hero Headline</label>
                  <input value={hpTitle} onChange={(e) => setHpTitle(e.target.value)} className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Hero Subheading</label>
                  <textarea rows={2} value={hpSubtitle} onChange={(e) => setHpSubtitle(e.target.value)} className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Primary CTA</label>
                    <input value={hpPrimaryCta} onChange={(e) => setHpPrimaryCta(e.target.value)} className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Secondary CTA</label>
                    <input value={hpSecondaryCta} onChange={(e) => setHpSecondaryCta(e.target.value)} className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Publish Status</label>
                    <select value={hpStatus} onChange={(e) => setHpStatus(e.target.value as 'draft' | 'published')} className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-white">
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Live HMS Product URL</label>
                  <input value={hpLiveUrl} onChange={(e) => setHpLiveUrl(e.target.value)} className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Company Email</label>
                  <input value={cEmail} onChange={(e) => setCEmail(e.target.value)} className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Phone</label>
                  <input value={cPhone} onChange={(e) => setCPhone(e.target.value)} className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">WhatsApp Number</label>
                  <input value={cWhatsapp} onChange={(e) => setCWhatsapp(e.target.value)} placeholder="+91..." className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Address / Label</label>
                  <input value={cAddress} onChange={(e) => setCAddress(e.target.value)} className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-3">
                <h2 className="text-sm font-semibold text-[#020B2D]">SEO Metadata</h2>
                <input value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} placeholder="Meta Title" className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
                <textarea rows={2} value={seoDesc} onChange={(e) => setSeoDesc(e.target.value)} placeholder="Meta Description" className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
                <input value={seoKeywords} onChange={(e) => setSeoKeywords(e.target.value)} placeholder="Keywords" className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
              </div>

              <button
                type="button"
                disabled={saving || !canEdit}
                onClick={() => void saveSiteSection()}
                className="px-6 py-2.5 rounded-lg bg-[#020B2D] text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Site & SEO Settings'}
              </button>
            </div>
          )}

          {/* Tab: Modules */}
          {tab === 'modules' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
              <h1 className="text-xl font-semibold text-[#020B2D]">Module Visibility &amp; Screenshots</h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Select Module</label>
                  <select value={selectedModId} onChange={(e) => setSelectedModId(e.target.value)} className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-white">
                    {HMS_MODULES.map((m) => (
                      <option key={m.id} value={m.id}>{m.index}. {m.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Availability Classification</label>
                  <select value={modAvailability} onChange={(e) => setModAvailability(e.target.value as 'available_prototype' | 'planned_roadmap')} className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-white">
                    <option value="available_prototype">Prototype Available</option>
                    <option value="planned_roadmap">Planned Roadmap</option>
                  </select>
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-[#020B2D]">
                <input type="checkbox" checked={modVisible} onChange={(e) => setModVisible(e.target.checked)} className="w-4 h-4 accent-[#020B2D]" />
                Visible on public Modules Explorer
              </label>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Short Description</label>
                <textarea rows={2} value={modDesc} onChange={(e) => setModDesc(e.target.value)} className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Genuine Product Screenshot URL (https://)</label>
                <input value={modScreenshot} onChange={(e) => setModScreenshot(e.target.value)} placeholder="https://..." className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
              </div>
              <button
                type="button"
                disabled={saving || !canEdit}
                onClick={() => void saveModuleOverride()}
                className="px-6 py-2.5 rounded-lg bg-[#020B2D] text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
              >
                Save Module Override
              </button>
            </div>
          )}

          {/* Tab: Case Studies */}
          {tab === 'case-studies' && (
            <form onSubmit={saveCaseStudy} className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
              <h1 className="text-xl font-semibold text-[#020B2D]">Publish Verified Case Study</h1>
              <p className="text-xs text-slate-500">Only submit verified, authorized hospital implementations.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input required placeholder="Hospital Name" value={csHospital} onChange={(e) => setCsHospital(e.target.value)} className="px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
                <input placeholder="City / Location" value={csLocation} onChange={(e) => setCsLocation(e.target.value)} className="px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
              </div>
              <textarea required rows={3} placeholder="Before hospital workflow" value={csBefore} onChange={(e) => setCsBefore(e.target.value)} className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
              <textarea required rows={3} placeholder="Implemented digital workflows" value={csImplemented} onChange={(e) => setCsImplemented(e.target.value)} className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
              <textarea rows={2} placeholder="Measured operational changes" value={csChanges} onChange={(e) => setCsChanges(e.target.value)} className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
              <div className="flex items-center gap-3">
                <select value={csStatus} onChange={(e) => setCsStatus(e.target.value as 'draft' | 'published')} className="px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white">
                  <option value="draft">Save as Draft</option>
                  <option value="published">Publish Live</option>
                </select>
                <button type="submit" disabled={saving || !canEdit} className="px-6 py-2 rounded-lg bg-[#020B2D] text-white text-sm font-semibold cursor-pointer">
                  Save Case Study
                </button>
              </div>
            </form>
          )}

          {/* Tab: Blog & FAQs */}
          {tab === 'content' && (
            <div className="space-y-6">
              <form onSubmit={saveBlogArticle} className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
                <h2 className="text-lg font-semibold text-[#020B2D]">New Blog Article</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input required placeholder="Article Title" value={blogTitle} onChange={(e) => setBlogTitle(e.target.value)} className="px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
                  <input placeholder="Category" value={blogCategory} onChange={(e) => setBlogCategory(e.target.value)} className="px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
                </div>
                <input required placeholder="Short Excerpt" value={blogExcerpt} onChange={(e) => setBlogExcerpt(e.target.value)} className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
                <textarea required rows={4} placeholder="Full article content..." value={blogBody} onChange={(e) => setBlogBody(e.target.value)} className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
                <div className="flex items-center gap-3">
                  <select value={blogStatus} onChange={(e) => setBlogStatus(e.target.value as 'draft' | 'published')} className="px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white">
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                  <button type="submit" disabled={saving || !canEdit} className="px-5 py-2 rounded-lg bg-[#020B2D] text-white text-sm font-semibold cursor-pointer">
                    Save Article
                  </button>
                </div>
              </form>

              <form onSubmit={saveFaq} className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
                <h2 className="text-lg font-semibold text-[#020B2D]">Add FAQ Entry</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input required placeholder="Question" value={faqQ} onChange={(e) => setFaqQ(e.target.value)} className="sm:col-span-2 px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
                  <input placeholder="Category" value={faqCat} onChange={(e) => setFaqCat(e.target.value)} className="px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
                </div>
                <textarea required rows={2} placeholder="Answer" value={faqA} onChange={(e) => setFaqA(e.target.value)} className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
                <button type="submit" disabled={saving || !canEdit} className="px-5 py-2 rounded-lg bg-[#020B2D] text-white text-sm font-semibold cursor-pointer">
                  Publish FAQ
                </button>
              </form>
            </div>
          )}

          {/* Tab: Testimonials */}
          {tab === 'testimonials' && (
            <form onSubmit={saveTestimonial} className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
              <h1 className="text-xl font-semibold text-[#020B2D]">Add Verified Testimonial</h1>
              <p className="text-xs text-slate-500">Only attributable, verified customer quotes should be published.</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input required placeholder="Full Name" value={tName} onChange={(e) => setTName(e.target.value)} className="px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
                <input required placeholder="Role" value={tRole} onChange={(e) => setTRole(e.target.value)} className="px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
                <input required placeholder="Organization" value={tOrg} onChange={(e) => setTOrg(e.target.value)} className="px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
              </div>
              <textarea required rows={3} placeholder="Verified outcome statement" value={tOutcome} onChange={(e) => setTOutcome(e.target.value)} className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
              <div className="flex items-center gap-3">
                <select value={tStatus} onChange={(e) => setTStatus(e.target.value as 'draft' | 'published')} className="px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white">
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
                <button type="submit" disabled={saving || !canEdit} className="px-5 py-2 rounded-lg bg-[#020B2D] text-white text-sm font-semibold cursor-pointer">
                  Save Testimonial
                </button>
              </div>
            </form>
          )}

          {/* Tab: Media Library */}
          {tab === 'media' && (
            <div className="space-y-6">
              <form onSubmit={saveMediaAsset} className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
                <h1 className="text-xl font-semibold text-[#020B2D]">Register Media Reference</h1>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input required placeholder="Asset Label" value={mediaLabel} onChange={(e) => setMediaLabel(e.target.value)} className="px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
                  <input required placeholder="Category (e.g. Screenshot)" value={mediaCategory} onChange={(e) => setMediaCategory(e.target.value)} className="px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
                </div>
                <input required placeholder="https://... or /src/assets/..." value={mediaUrl} onChange={(e) => setMediaUrl(e.target.value)} className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
                <input required placeholder="Descriptive Alt Text" value={mediaAlt} onChange={(e) => setMediaAlt(e.target.value)} className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
                <button type="submit" disabled={saving || !canEdit} className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#020B2D] text-white text-sm font-semibold cursor-pointer">
                  <Plus className="w-4 h-4" />
                  Add Asset
                </button>
              </form>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
                <h2 className="text-sm font-semibold text-[#020B2D]">Saved Assets ({mediaAssets.length})</h2>
                {mediaAssets.length === 0 ? (
                  <p className="text-xs text-slate-500">No custom media references registered yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {mediaAssets.map((m) => (
                      <div key={m.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                        <div className="min-w-0">
                          <p className="font-medium text-[#020B2D] truncate">{m.label}</p>
                          <p className="text-xs text-slate-500 truncate">{m.url}</p>
                        </div>
                        {isSuper && (
                          <button type="button" onClick={() => void deleteMediaAsset(m.id)} className="p-2 text-slate-400 hover:text-red-600 cursor-pointer" aria-label="Delete asset">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab: Role Permissions */}
          {tab === 'access' && (
            <form onSubmit={saveAdminRole} className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
              <h1 className="text-xl font-semibold text-[#020B2D]">Admin Role Permissions</h1>
              <p className="text-xs text-slate-500">
                Super Admins can authorize additional editors or reviewers by their verified Firebase UID.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input required placeholder="Firebase User UID" value={newAdminUid} onChange={(e) => setNewAdminUid(e.target.value)} className="px-3.5 py-2 text-sm rounded-lg border border-slate-300 font-mono" />
                <input required placeholder="Email Address" type="email" value={newAdminEmail} onChange={(e) => setNewAdminEmail(e.target.value)} className="px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
                <input required placeholder="Display Name" value={newAdminName} onChange={(e) => setNewAdminName(e.target.value)} className="px-3.5 py-2 text-sm rounded-lg border border-slate-300" />
                <select value={newAdminRole} onChange={(e) => setNewAdminRole(e.target.value as 'super_admin' | 'editor' | 'viewer')} className="px-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-white">
                  <option value="editor">Editor</option>
                  <option value="viewer">Viewer</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </div>
              <button type="submit" disabled={!isSuper || saving} className="px-5 py-2.5 rounded-lg bg-[#020B2D] text-white text-sm font-semibold disabled:opacity-50 cursor-pointer">
                Assign Role
              </button>
            </form>
          )}

          {/* Tab: Audit Logs */}
          {tab === 'audit' && (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="p-6 border-b border-slate-100">
                <h1 className="text-xl font-semibold text-[#020B2D]">Immutable Audit Logs</h1>
                <p className="text-xs text-slate-500 mt-1">Append-only administrative activity history enforced by Firestore rules.</p>
              </div>
              {auditLogs.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500">No audit entries recorded yet.</div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {auditLogs.map((log) => (
                    <div key={log.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                      <div>
                        <p className="font-medium text-[#020B2D]">{log.summary}</p>
                        <p className="text-xs text-slate-500">
                          {log.actorEmail} · {log.resourceType} · {log.action}
                        </p>
                      </div>
                      <span className="text-xs font-mono tabular-nums text-slate-400 shrink-0">
                        {log.createdAt?.seconds
                          ? new Date(log.createdAt.seconds * 1000).toLocaleString()
                          : 'Pending'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
