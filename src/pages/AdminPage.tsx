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
  ArrowLeftRight,
  Clock,
  FileCheck2,
  FileText,
  Globe,
  History,
  Image as ImageIcon,
  IndianRupee,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  Megaphone,
  MessageSquare,
  Monitor,
  Plus,
  Scale,
  ShieldCheck,
  Trash2,
  Users,
  Video,
} from 'lucide-react';
import {
  AnnouncementRecord,
  VideoItemRecord,
  useCms,
} from '../lib/cmsContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  LIMITS,
  isValidHttpsOrAssetUrl,
  makeSlug,
  truncate,
} from '../lib/validation';
import { HMS_MODULES, RegulationDefault, VERIFIED_CONTACT } from '../data/hmsData';
import {
  AnnouncementsTab,
  ConfigSectionTab,
  DashboardTab,
  HeroMediaTab,
  RegulationsTab,
} from '../components/admin/AdminExtraTabs';
import { VideoManagementTab } from '../components/admin/VideoManagementTab';

type AdminTab =
  | 'dashboard'
  | 'hero'
  | 'announcements'
  | 'modules'
  | 'before-after'
  | 'regulations'
  | 'pricing'
  | 'service-commitment'
  | 'guarantee'
  | 'videos'
  | 'media'
  | 'leads'
  | 'case-studies'
  | 'content'
  | 'testimonials'
  | 'site'
  | 'access'
  | 'audit';

type LeadStatus =
  | 'new'
  | 'contacted'
  | 'scheduled'
  | 'in_discussion'
  | 'quotation_requested'
  | 'closed'
  | 'archived';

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
  status: LeadStatus;
  message?: string;
  internalNote?: string;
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

const MEDIA_CATEGORIES = [
  'Hero',
  'Dashboard',
  'Reception',
  'Doctor',
  'Laboratory',
  'Pharmacy',
  'Billing',
  'IPD',
  'OT',
  'Administration',
  'Patient Portal',
  'Before/After',
  'Video Thumbnail',
  'Logo',
] as const;

const inputCls =
  'w-full px-3.5 py-2 text-sm rounded-lg border border-[#DFE8EF] bg-white text-[#020B2D] focus:outline-none focus:ring-2 focus:ring-[#087EA4]/30 focus:border-[#087EA4]';
const labelCls = 'block text-xs font-semibold text-[#102746] mb-1';
const btnPrimary =
  'inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#020B2D] text-white text-sm font-semibold hover:bg-[#102746] transition-colors disabled:opacity-50 cursor-pointer';

export const AdminPage: React.FC = () => {
  const {
    user,
    authReady,
    adminRole,
    isAdmin,
    signInWithGoogle,
    signInWithEmail,
    sendVerificationEmail,
    reloadCurrentUser,
    signOutUser,
    homepageContent,
    contactContent,
    seoContent,
    pricingConfig,
    beforeAfterConfig,
    serviceCommitmentConfig,
    guaranteeConfig,
    refreshPublicContent,
  } = useCms();

  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);

  // Auth login state (verified via Firebase Auth — never hardcoded)
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');

  // Admin-loaded collections
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [leadFilter, setLeadFilter] = useState<'all' | LeadStatus>('all');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [auditLogs, setAuditLogs] = useState<AuditRow[]>([]);
  const [mediaAssets, setMediaAssets] = useState<MediaRow[]>([]);
  const [mediaFilter, setMediaFilter] = useState('All');
  const [adminAnnouncements, setAdminAnnouncements] = useState<AnnouncementRecord[]>([]);
  const [adminRegulations, setAdminRegulations] = useState<RegulationDefault[]>([]);
  const [adminVideos, setAdminVideos] = useState<VideoItemRecord[]>([]);

  // Media library form
  const [mediaLabel, setMediaLabel] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaCategory, setMediaCategory] = useState<string>('Dashboard');
  const [mediaAlt, setMediaAlt] = useState('');

  // Site contact & SEO editor
  const [cEmail, setCEmail] = useState(contactContent.contactEmail || VERIFIED_CONTACT.email);
  const [cPhone, setCPhone] = useState(contactContent.contactPhone || VERIFIED_CONTACT.phoneNumber);
  const [cWhatsapp, setCWhatsapp] = useState(contactContent.whatsappNumber || VERIFIED_CONTACT.whatsappNumber);
  const [cAddress, setCAddress] = useState(contactContent.address || '');
  const [cLiveUrl, setCLiveUrl] = useState(contactContent.liveAppUrl || homepageContent.liveAppUrl || '');
  const [seoTitle, setSeoTitle] = useState(seoContent.metaTitle || '');
  const [seoDesc, setSeoDesc] = useState(seoContent.metaDescription || '');
  const [seoKeywords, setSeoKeywords] = useState(seoContent.keywords || '');

  // Module override editor
  const [selectedModId, setSelectedModId] = useState(HMS_MODULES[0].id);
  const [modVisible, setModVisible] = useState(true);
  const [modAvailability, setModAvailability] = useState<'available_prototype' | 'planned_roadmap'>('available_prototype');
  const [modDesc, setModDesc] = useState(HMS_MODULES[0].shortDescription);
  const [modWorkflow, setModWorkflow] = useState(HMS_MODULES[0].workflowSummary);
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

  useEffect(() => {
    setCEmail(contactContent.contactEmail || VERIFIED_CONTACT.email);
    setCPhone(contactContent.contactPhone || VERIFIED_CONTACT.phoneNumber);
    setCWhatsapp(contactContent.whatsappNumber || VERIFIED_CONTACT.whatsappNumber);
    setCAddress(contactContent.address || '');
    setCLiveUrl(contactContent.liveAppUrl || homepageContent.liveAppUrl || '');
    setSeoTitle(seoContent.metaTitle || '');
    setSeoDesc(seoContent.metaDescription || '');
    setSeoKeywords(seoContent.keywords || '');
  }, [contactContent, seoContent, homepageContent.liveAppUrl]);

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
        query(collection(db, 'demo_requests'), orderBy('createdAt', 'desc'), limit(60))
      );
      const rows = leadSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<LeadRow, 'id'>) }));
      setLeads(rows);
      const nextNotes: Record<string, string> = {};
      rows.forEach((r) => {
        nextNotes[r.id] = r.internalNote || '';
      });
      setNoteDrafts(nextNotes);
    } catch {
      // Permission or empty
    }

    try {
      const auditSnap = await getDocs(
        query(collection(db, 'audit_logs'), orderBy('createdAt', 'desc'), limit(50))
      );
      setAuditLogs(
        auditSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AuditRow, 'id'>) }))
      );
    } catch {
      // Empty
    }

    try {
      const mediaSnap = await getDocs(query(collection(db, 'media_assets'), limit(80)));
      setMediaAssets(
        mediaSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MediaRow, 'id'>) }))
      );
    } catch {
      // Empty
    }

    try {
      const annSnap = await getDocs(query(collection(db, 'announcements'), limit(40)));
      const list = annSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<AnnouncementRecord, 'id'>),
      }));
      list.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
      setAdminAnnouncements(list);
    } catch {
      setAdminAnnouncements([]);
    }

    try {
      const regSnap = await getDocs(query(collection(db, 'regulations'), limit(40)));
      setAdminRegulations(
        regSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<RegulationDefault, 'id'>),
        }))
      );
    } catch {
      setAdminRegulations([]);
    }

    try {
      const vidSnap = await getDocs(query(collection(db, 'video_items'), limit(50)));
      const vids = vidSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<VideoItemRecord, 'id'>),
      }));
      vids.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
      setAdminVideos(vids);
    } catch {
      setAdminVideos([]);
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
      setModWorkflow(found.workflowSummary);
      setModAvailability(found.availability);
      setModScreenshot(found.screenshotUrl || '');
    }
  }, [selectedModId]);

  const showToast = (msg: string) => {
    setErrorMsg('');
    setNotice(msg);
    setTimeout(() => setNotice(''), 4500);
  };

  if (!authReady) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#F4F8FC] px-6">
        <p className="text-sm text-[#536579]">Checking authenticated session...</p>
      </div>
    );
  }

  const formatAuthError = (err: unknown): string => {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
    if (code === 'auth/configuration-not-found') {
      return 'Firebase Authentication is not initialized yet for project steam-potential-8cbh2. Open Firebase Console -> Authentication -> click "Get Started", then enable Google and Email/Password.';
    }
    if (code === 'auth/unauthorized-domain') {
      return `This domain (${hostname}) is not authorized in Firebase Auth. Open Firebase Console -> Authentication -> Settings -> Authorized domains and add: ${hostname}`;
    }
    if (code === 'auth/operation-not-allowed') {
      return 'This sign-in method is not enabled yet in Firebase Console. Open Authentication -> Sign-in method and enable both Google and Email/Password.';
    }
    if (
      code === 'auth/invalid-credential' ||
      code === 'auth/wrong-password' ||
      code === 'auth/user-not-found'
    ) {
      return 'Invalid email or password. Make sure the account exists under Firebase Console -> Authentication -> Users.';
    }
    if (code === 'auth/invalid-email') {
      return 'Please enter a valid email address.';
    }
    if (code === 'auth/too-many-requests') {
      return 'Too many failed attempts. Please wait a few minutes and try again.';
    }
    if (code === 'auth/popup-blocked' || code === 'auth/popup-closed-by-user') {
      return 'Google sign-in popup was blocked or closed. Allow popups or sign in with Email & Password below.';
    }
    if (code === 'auth/cancelled-popup-request') {
      return 'Another sign-in popup is already open. Please close it and try again.';
    }
    if (code === 'auth/network-request-failed') {
      return 'Network request to Firebase failed. Check your internet connection or disable ad blockers and try again.';
    }
    const detail = code ? ` (${code})` : '';
    return `Sign-in failed${detail}. Verify your credentials and Firebase Authentication settings.`;
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    if (!loginEmail.trim() || !loginPassword) {
      setAuthError('Please enter both your email address and password.');
      return;
    }
    setAuthBusy(true);
    try {
      await signInWithEmail(loginEmail, loginPassword);
      setLoginPassword('');
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setAuthNotice('');
    setAuthBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSendVerification = async () => {
    setAuthError('');
    setAuthNotice('');
    setAuthBusy(true);
    try {
      await sendVerificationEmail();
      setAuthNotice('Verification email sent. Check your inbox, click the link, then click "I’ve verified my email".');
    } catch {
      setAuthError('Could not send verification email right now. Please wait a moment and try again.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleRefreshVerification = async () => {
    setAuthError('');
    setAuthNotice('');
    setAuthBusy(true);
    try {
      await reloadCurrentUser();
    } catch {
      setAuthError('Could not refresh account status. Please try signing out and back in.');
    } finally {
      setAuthBusy(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center bg-[#F4F8FC] px-6 py-16">
        <div className="max-w-md w-full bg-white border border-[#DFE8EF] rounded-2xl p-8 space-y-6 shadow-[0_18px_40px_-24px_rgba(2,11,45,0.2)]">
          <img
            src="/assets/aistudio/logo_9b419a5f.jpeg"
            alt="TAQVION logo"
            className="w-12 h-12 rounded-xl object-cover border border-[#DFE8EF]"
          />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#087EA4]">
              Founder Admin Panel
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-[#020B2D]">Admin CMS Login</h1>
            <p className="mt-2 text-sm text-[#536579] leading-relaxed">
              Sign in with your authorized Firebase Authentication email and password (or Google account). No passwords are stored in website code.
            </p>
          </div>

          <form onSubmit={handleEmailSignIn} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className={labelCls}>
                Email address
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="taqvion91@gmail.com"
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="admin-password" className={labelCls}>
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter your password"
                className={inputCls}
              />
            </div>

            {authError && (
              <div className="px-3.5 py-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 leading-relaxed">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full py-3 px-4 rounded-lg bg-[#020B2D] text-white text-sm font-semibold hover:bg-[#102746] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {authBusy ? 'Signing in...' : 'Sign in with Email'}
            </button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#DFE8EF]" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-2.5 text-[#536579]">or</span>
            </div>
          </div>

          <button
            type="button"
            disabled={authBusy}
            onClick={() => void handleGoogleSignIn()}
            className="w-full py-2.5 px-4 rounded-lg border border-[#DFE8EF] bg-white text-[#020B2D] text-sm font-semibold hover:bg-[#F4F8FC] disabled:opacity-60 transition-colors cursor-pointer"
          >
            Continue with Google
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    const needsVerification = !user.emailVerified;
    return (
      <div className="min-h-[75vh] flex items-center justify-center bg-[#F4F8FC] px-6 py-16">
        <div className="max-w-md w-full bg-white border border-[#DFE8EF] rounded-2xl p-8 space-y-5">
          <ShieldCheck className="w-8 h-8 text-[#087EA4]" />
          <h1 className="text-xl font-semibold text-[#020B2D]">
            {needsVerification ? 'Verify your email address' : 'Authorization required'}
          </h1>
          <p className="text-sm text-[#536579] leading-relaxed">
            {needsVerification ? (
              <>
                Signed in as <strong>{user.email}</strong>. For security, Firestore rules require your email address to be verified before accessing the Founder Admin Panel.
              </>
            ) : (
              <>
                Signed in as <strong>{user.email}</strong>, which is not currently registered as a CMS administrator. Sign in with an authorized Founder account or ask a Super Admin to add your UID (
                <code className="font-mono text-xs bg-[#F4F8FC] px-1 py-0.5 rounded border border-[#DFE8EF]">{user.uid}</code>
                ) under Admin Access.
              </>
            )}
          </p>

          {authNotice && (
            <div className="px-3.5 py-2.5 rounded-lg bg-[#EAF5FB] border border-[#087EA4]/40 text-xs text-[#020B2D] leading-relaxed">
              {authNotice}
            </div>
          )}
          {authError && (
            <div className="px-3.5 py-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 leading-relaxed">
              {authError}
            </div>
          )}

          <div className="flex flex-wrap gap-2.5">
            {needsVerification && (
              <>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void handleSendVerification()}
                  className="px-4 py-2 rounded-lg bg-[#020B2D] text-white text-sm font-semibold hover:bg-[#102746] disabled:opacity-60 cursor-pointer"
                >
                  Send verification email
                </button>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void handleRefreshVerification()}
                  className="px-4 py-2 rounded-lg bg-[#EAF5FB] text-[#087EA4] text-sm font-semibold hover:bg-[#d7edf8] disabled:opacity-60 cursor-pointer"
                >
                  I’ve verified my email
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#DFE8EF] text-sm font-medium text-[#020B2D] hover:bg-[#F4F8FC] cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const updateLead = async (id: string, status: LeadStatus, internalNote: string) => {
    try {
      await updateDoc(doc(db, 'demo_requests', id), {
        status,
        internalNote: truncate(internalNote, 1000),
      });
      setLeads((prev) =>
        prev.map((l) => (l.id === id ? { ...l, status, internalNote: truncate(internalNote, 1000) } : l))
      );
      await logAudit('update_status', 'demo_requests', id, `Updated enquiry status to ${status}`);
      showToast('Enquiry saved.');
    } catch (err) {
      setErrorMsg('Unable to update enquiry. Deploy updated firestore.rules if new statuses are rejected.');
      handleFirestoreError(err, OperationType.UPDATE, `demo_requests/${id}`);
    }
  };

  const saveSiteAndSeo = async () => {
    if (!canEdit) return setErrorMsg('Editor or Super Admin role required.');
    setSaving(true);
    try {
      await setDoc(doc(db, 'site_content', 'contact'), {
        title: contactContent.title,
        subtitle: contactContent.subtitle || '',
        contactEmail: truncate(cEmail, LIMITS.EMAIL_MAX),
        contactPhone: truncate(cPhone, 40),
        whatsappNumber: truncate(cWhatsapp, 40),
        address: truncate(cAddress, 300),
        liveAppUrl: truncate(cLiveUrl, 300),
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

      await logAudit('upsert', 'site_content', 'contact_seo', 'Updated contact details and SEO metadata.');
      await refreshPublicContent();
      showToast('Contact details and SEO metadata saved.');
    } catch (err) {
      setErrorMsg('Failed to save contact & SEO settings.');
      handleFirestoreError(err, OperationType.WRITE, 'site_content');
    } finally {
      setSaving(false);
    }
  };

  const saveModuleOverride = async () => {
    if (!canEdit) return setErrorMsg('Editor or Super Admin role required.');
    if (!isValidHttpsOrAssetUrl(modScreenshot)) {
      return setErrorMsg('Screenshot URL must start with https://, /src/assets/, or /assets/.');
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
        workflowSummary: truncate(modWorkflow, 800),
        sortOrder: base.index,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
      await logAudit('update', 'modules', base.id, `Updated panel ${base.name} (visible=${modVisible})`);
      await refreshPublicContent();
      showToast(`Saved panel configuration for ${base.name}.`);
    } catch (err) {
      setErrorMsg('Could not save panel override.');
      handleFirestoreError(err, OperationType.WRITE, `modules/${base.id}`);
    } finally {
      setSaving(false);
    }
  };

  const saveCaseStudy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return setErrorMsg('Editor or Super Admin role required.');
    if (csHospital.trim().length < 2 || csBefore.trim().length < 10 || csImplemented.trim().length < 10) {
      return setErrorMsg('Complete hospital name, before workflow, and implemented workflows (min 10 chars).');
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
      return setErrorMsg('Provide a valid https://, /src/assets/, or /assets/ URL.');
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

  const NAV_GROUPS: {
    label: string;
    items: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[];
  }[] = [
    {
      label: 'Overview',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'leads', label: 'Enquiries CRM', icon: MessageSquare },
      ],
    },
    {
      label: 'Website Management',
      items: [
        { id: 'hero', label: 'Hero & Screenshots', icon: Monitor },
        { id: 'announcements', label: 'Announcement Strip', icon: Megaphone },
        { id: 'modules', label: 'HMS Panels (30)', icon: Layers },
        { id: 'before-after', label: 'Before / After', icon: ArrowLeftRight },
        { id: 'videos', label: 'Video Management', icon: Video },
        { id: 'media', label: 'Media Library', icon: ImageIcon },
      ],
    },
    {
      label: 'Commercial & Policy',
      items: [
        { id: 'pricing', label: 'Pricing & Value', icon: IndianRupee },
        { id: 'service-commitment', label: '6-Hr Commitment', icon: Clock },
        { id: 'guarantee', label: 'Commitment Terms', icon: FileCheck2 },
        { id: 'regulations', label: 'Regulations', icon: Scale },
      ],
    },
    {
      label: 'Content & System',
      items: [
        { id: 'case-studies', label: 'Case Studies', icon: ShieldCheck },
        { id: 'content', label: 'Blog & FAQs', icon: FileText },
        { id: 'testimonials', label: 'Testimonials', icon: Users },
        { id: 'site', label: 'Contact & SEO', icon: Globe },
        { id: 'access', label: 'Admin Access', icon: Lock },
        { id: 'audit', label: 'Audit History', icon: History },
      ],
    },
  ];

  const sharedProps = {
    userUid: user.uid,
    canEdit,
    isSuper,
    saving,
    setSaving,
    showToast,
    setErrorMsg,
    logAudit,
    refreshPublicContent,
    reloadAdminData: loadAdminData,
  };

  const filteredLeads = leadFilter === 'all' ? leads : leads.filter((l) => l.status === leadFilter);
  const filteredMedia = mediaFilter === 'All' ? mediaAssets : mediaAssets.filter((m) => m.category === mediaFilter);

  return (
    <div className="min-h-screen bg-[#F4F8FC]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* Sidebar */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="bg-[#020B2D] text-white rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-3">
              <img
                src="/assets/aistudio/logo_9b419a5f.jpeg"
                alt="TAQVION logo"
                className="w-9 h-9 rounded-lg object-cover border border-white/20"
              />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#12D9FF]">
                  {adminRole?.replace('_', ' ')}
                </p>
                <p className="text-sm font-semibold truncate">{user.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </div>

          <nav className="bg-white border border-[#DFE8EF] rounded-2xl p-3 space-y-4">
            {NAV_GROUPS.map((group) => (
              <div key={group.label} className="space-y-1">
                <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#536579]">
                  {group.label}
                </p>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#EAF5FB] text-[#087EA4] font-semibold'
                          : 'text-[#536579] hover:bg-[#F4F8FC] hover:text-[#020B2D]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </aside>

        {/* Main Workspace */}
        <main className="lg:col-span-9 space-y-6">
          {notice && (
            <div className="px-4 py-3 rounded-xl bg-[#EAF5FB] border border-[#087EA4]/40 text-sm font-medium text-[#020B2D]">
              {notice}
            </div>
          )}
          {errorMsg && (
            <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
              {errorMsg}
            </div>
          )}

          {tab === 'dashboard' && (
            <DashboardTab
              leadsCount={leads.length}
              newLeadsCount={leads.filter((l) => l.status === 'new').length}
              mediaCount={mediaAssets.length}
              auditCount={auditLogs.length}
              recentAudit={auditLogs}
              onGoToTab={(target) => setTab(target as AdminTab)}
            />
          )}

          {tab === 'hero' && <HeroMediaTab {...sharedProps} />}

          {tab === 'announcements' && <AnnouncementsTab {...sharedProps} rows={adminAnnouncements} />}

          {tab === 'before-after' && (
            <ConfigSectionTab
              {...sharedProps}
              configKey="before_after"
              heading="Before / After Workflow Comparison"
              description="Edit the illustrative comparison points and optional software screenshots shown on the homepage."
              config={beforeAfterConfig}
              showItems
              itemsLabel="Before HMS Points (one per line)"
              showSecondaryItems
              secondaryItemsLabel="After TAQVION HMS Points (one per line)"
              showMediaUrls
            />
          )}

          {tab === 'pricing' && (
            <ConfigSectionTab
              {...sharedProps}
              configKey="pricing"
              heading="Pricing & Value Positioning"
              description="Manage the starting project price label and quotation scope note. Never claim unconfirmed inclusions."
              config={pricingConfig}
              showAccentLabel
              accentPlaceholder="₹1,50,000"
            />
          )}

          {tab === 'service-commitment' && (
            <ConfigSectionTab
              {...sharedProps}
              configKey="service_commitment"
              heading="Six-Hour Service Commitment"
              description="Publish only after the Founder confirms exact service hours, weekends, holidays, and request scope."
              config={serviceCommitmentConfig}
              showAccentLabel
              accentPlaceholder="Within 6 Hours*"
              draftWarning="Keep this section set to Draft (Hidden) until applicable business hours, excluded holidays, and whether the SLA applies to enquiries vs active support are formally approved."
            />
          )}

          {tab === 'guarantee' && (
            <ConfigSectionTab
              {...sharedProps}
              configKey="guarantee"
              heading="Commitment & Terms"
              description="Define written project commitments without undefined 100% guarantees or lifetime support claims."
              config={guaranteeConfig}
              showItems
              itemsLabel="Written Commitment Items (one per line)"
            />
          )}

          {tab === 'regulations' && <RegulationsTab {...sharedProps} rows={adminRegulations} />}

          {tab === 'videos' && (
            <VideoManagementTab
              userUid={user.uid}
              userEmail={user.email || ''}
              canEdit={canEdit}
              isSuper={isSuper}
              rows={adminVideos}
              showToast={showToast}
              setErrorMsg={setErrorMsg}
              logAudit={logAudit}
              refreshPublicContent={refreshPublicContent}
              reloadAdminData={loadAdminData}
            />
          )}

          {/* Tab: Leads CRM */}
          {tab === 'leads' && (
            <div className="bg-white border border-[#DFE8EF] rounded-2xl overflow-hidden">
              <div className="p-6 border-b border-[#DFE8EF] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-semibold text-[#020B2D]">Enquiries &amp; Demo CRM</h1>
                  <p className="text-xs text-[#536579] mt-1">
                    PII-protected lead registry accessible strictly to verified administrators.
                  </p>
                </div>
                <select
                  value={leadFilter}
                  onChange={(e) => setLeadFilter(e.target.value as 'all' | LeadStatus)}
                  className="px-3 py-1.5 text-xs rounded-lg border border-[#DFE8EF] bg-white"
                >
                  <option value="all">All ({leads.length})</option>
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="in_discussion">In Discussion</option>
                  <option value="quotation_requested">Quotation Requested</option>
                  <option value="closed">Closed</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              {filteredLeads.length === 0 ? (
                <div className="p-10 text-center text-sm text-[#536579]">
                  No enquiries matching this filter.
                </div>
              ) : (
                <div className="divide-y divide-[#DFE8EF]">
                  {filteredLeads.map((row) => (
                    <div key={row.id} className="p-5 space-y-3 hover:bg-[#F4F8FC]/60">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-0.5">
                          <p className="font-semibold text-[#020B2D]">{row.hospitalName}</p>
                          <p className="text-xs text-[#536579]">
                            {row.contactPerson} ({row.designation}) · {row.email} · {row.phone}
                          </p>
                          <p className="text-xs text-[#536579]">
                            {row.city} · {row.hospitalType} · <span className="capitalize">{row.inquiryType}</span>
                          </p>
                          {row.message && (
                            <p className="text-xs text-[#102746] pt-1">{row.message}</p>
                          )}
                        </div>
                        <select
                          value={row.status}
                          onChange={(e) =>
                            void updateLead(row.id, e.target.value as LeadStatus, noteDrafts[row.id] ?? row.internalNote ?? '')
                          }
                          className="px-2.5 py-1.5 text-xs rounded-lg border border-[#DFE8EF] bg-white shrink-0"
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="scheduled">Scheduled</option>
                          <option value="in_discussion">In Discussion</option>
                          <option value="quotation_requested">Quotation Requested</option>
                          <option value="closed">Closed</option>
                          <option value="archived">Archived</option>
                        </select>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          value={noteDrafts[row.id] ?? ''}
                          onChange={(e) =>
                            setNoteDrafts((prev) => ({ ...prev, [row.id]: e.target.value }))
                          }
                          placeholder="Internal follow-up note..."
                          className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-[#DFE8EF] bg-white"
                        />
                        <button
                          type="button"
                          onClick={() => void updateLead(row.id, row.status, noteDrafts[row.id] ?? '')}
                          className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#EAF5FB] text-[#087EA4] hover:bg-[#d7edf8] cursor-pointer shrink-0"
                        >
                          Save Note
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab: Modules */}
          {tab === 'modules' && (
            <div className="bg-white border border-[#DFE8EF] rounded-2xl p-6 sm:p-8 space-y-5">
              <h1 className="text-xl font-semibold text-[#020B2D]">HMS Panels &amp; Screenshot Overrides</h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Select Panel</label>
                  <select value={selectedModId} onChange={(e) => setSelectedModId(e.target.value)} className={inputCls}>
                    {HMS_MODULES.map((m) => (
                      <option key={m.id} value={m.id}>{m.index}. {m.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Availability Classification</label>
                  <select value={modAvailability} onChange={(e) => setModAvailability(e.target.value as 'available_prototype' | 'planned_roadmap')} className={inputCls}>
                    <option value="available_prototype">Prototype Available</option>
                    <option value="planned_roadmap">Planned Roadmap</option>
                  </select>
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-[#020B2D] font-medium">
                <input type="checkbox" checked={modVisible} onChange={(e) => setModVisible(e.target.checked)} className="w-4 h-4 accent-[#020B2D]" />
                Visible on public Panel Showcase
              </label>
              <div>
                <label className={labelCls}>Short Description</label>
                <textarea rows={2} value={modDesc} onChange={(e) => setModDesc(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Workflow Summary</label>
                <textarea rows={2} value={modWorkflow} onChange={(e) => setModWorkflow(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Genuine Panel Screenshot URL (https:// or /assets/...)</label>
                <input value={modScreenshot} onChange={(e) => setModScreenshot(e.target.value)} placeholder="https://..." className={inputCls} />
              </div>
              <button type="button" disabled={saving || !canEdit} onClick={() => void saveModuleOverride()} className={btnPrimary}>
                Save Panel Override
              </button>
            </div>
          )}

          {/* Tab: Media Library */}
          {tab === 'media' && (
            <div className="space-y-6">
              <form onSubmit={saveMediaAsset} className="bg-white border border-[#DFE8EF] rounded-2xl p-6 sm:p-8 space-y-4">
                <h1 className="text-xl font-semibold text-[#020B2D]">Media &amp; Screenshot Library</h1>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input required placeholder="Asset Label" value={mediaLabel} onChange={(e) => setMediaLabel(e.target.value)} className={inputCls} />
                  <select value={mediaCategory} onChange={(e) => setMediaCategory(e.target.value)} className={inputCls}>
                    {MEDIA_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <input required placeholder="https://..., /src/assets/..., or /assets/..." value={mediaUrl} onChange={(e) => setMediaUrl(e.target.value)} className={inputCls} />
                <input required placeholder="Descriptive Alt Text" value={mediaAlt} onChange={(e) => setMediaAlt(e.target.value)} className={inputCls} />
                <button type="submit" disabled={saving || !canEdit} className={btnPrimary}>
                  <Plus className="w-4 h-4" /> Add Asset Reference
                </button>
              </form>

              <div className="bg-white border border-[#DFE8EF] rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-sm font-semibold text-[#020B2D]">Saved Assets ({filteredMedia.length})</h2>
                  <select value={mediaFilter} onChange={(e) => setMediaFilter(e.target.value)} className="px-3 py-1.5 text-xs rounded-lg border border-[#DFE8EF] bg-white">
                    <option value="All">All Categories</option>
                    {MEDIA_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                {filteredMedia.length === 0 ? (
                  <p className="text-xs text-[#536579]">No custom media references in this category yet.</p>
                ) : (
                  <div className="divide-y divide-[#DFE8EF]">
                    {filteredMedia.map((m) => (
                      <div key={m.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                        <div className="min-w-0">
                          <p className="font-medium text-[#020B2D] truncate">
                            {m.label} <span className="text-xs font-normal text-[#087EA4]">· {m.category}</span>
                          </p>
                          <p className="text-xs text-[#536579] truncate">{m.url}</p>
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

          {/* Tab: Case Studies */}
          {tab === 'case-studies' && (
            <form onSubmit={saveCaseStudy} className="bg-white border border-[#DFE8EF] rounded-2xl p-6 sm:p-8 space-y-4">
              <h1 className="text-xl font-semibold text-[#020B2D]">Publish Verified Case Study</h1>
              <p className="text-xs text-[#536579]">Only submit verified, authorized hospital implementations.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input required placeholder="Hospital Name" value={csHospital} onChange={(e) => setCsHospital(e.target.value)} className={inputCls} />
                <input placeholder="City / Location" value={csLocation} onChange={(e) => setCsLocation(e.target.value)} className={inputCls} />
              </div>
              <textarea required rows={3} placeholder="Before hospital workflow" value={csBefore} onChange={(e) => setCsBefore(e.target.value)} className={inputCls} />
              <textarea required rows={3} placeholder="Implemented digital workflows" value={csImplemented} onChange={(e) => setCsImplemented(e.target.value)} className={inputCls} />
              <textarea rows={2} placeholder="Measured operational changes" value={csChanges} onChange={(e) => setCsChanges(e.target.value)} className={inputCls} />
              <div className="flex items-center gap-3">
                <select value={csStatus} onChange={(e) => setCsStatus(e.target.value as 'draft' | 'published')} className="px-3 py-2 text-sm rounded-lg border border-[#DFE8EF] bg-white">
                  <option value="draft">Save as Draft</option>
                  <option value="published">Publish Live</option>
                </select>
                <button type="submit" disabled={saving || !canEdit} className={btnPrimary}>
                  Save Case Study
                </button>
              </div>
            </form>
          )}

          {/* Tab: Blog & FAQs */}
          {tab === 'content' && (
            <div className="space-y-6">
              <form onSubmit={saveBlogArticle} className="bg-white border border-[#DFE8EF] rounded-2xl p-6 sm:p-8 space-y-4">
                <h2 className="text-lg font-semibold text-[#020B2D]">New Blog Article</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input required placeholder="Article Title" value={blogTitle} onChange={(e) => setBlogTitle(e.target.value)} className={inputCls} />
                  <input placeholder="Category" value={blogCategory} onChange={(e) => setBlogCategory(e.target.value)} className={inputCls} />
                </div>
                <input required placeholder="Short Excerpt" value={blogExcerpt} onChange={(e) => setBlogExcerpt(e.target.value)} className={inputCls} />
                <textarea required rows={4} placeholder="Full article content..." value={blogBody} onChange={(e) => setBlogBody(e.target.value)} className={inputCls} />
                <div className="flex items-center gap-3">
                  <select value={blogStatus} onChange={(e) => setBlogStatus(e.target.value as 'draft' | 'published')} className="px-3 py-2 text-sm rounded-lg border border-[#DFE8EF] bg-white">
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                  <button type="submit" disabled={saving || !canEdit} className={btnPrimary}>
                    Save Article
                  </button>
                </div>
              </form>

              <form onSubmit={saveFaq} className="bg-white border border-[#DFE8EF] rounded-2xl p-6 sm:p-8 space-y-4">
                <h2 className="text-lg font-semibold text-[#020B2D]">Add FAQ Entry</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input required placeholder="Question" value={faqQ} onChange={(e) => setFaqQ(e.target.value)} className={`${inputCls} sm:col-span-2`} />
                  <input placeholder="Category" value={faqCat} onChange={(e) => setFaqCat(e.target.value)} className={inputCls} />
                </div>
                <textarea required rows={2} placeholder="Answer" value={faqA} onChange={(e) => setFaqA(e.target.value)} className={inputCls} />
                <button type="submit" disabled={saving || !canEdit} className={btnPrimary}>
                  Publish FAQ
                </button>
              </form>
            </div>
          )}

          {/* Tab: Testimonials */}
          {tab === 'testimonials' && (
            <form onSubmit={saveTestimonial} className="bg-white border border-[#DFE8EF] rounded-2xl p-6 sm:p-8 space-y-4">
              <h1 className="text-xl font-semibold text-[#020B2D]">Add Verified Testimonial</h1>
              <p className="text-xs text-[#536579]">Only attributable, verified customer quotes should be published.</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input required placeholder="Full Name" value={tName} onChange={(e) => setTName(e.target.value)} className={inputCls} />
                <input required placeholder="Role" value={tRole} onChange={(e) => setTRole(e.target.value)} className={inputCls} />
                <input required placeholder="Organization" value={tOrg} onChange={(e) => setTOrg(e.target.value)} className={inputCls} />
              </div>
              <textarea required rows={3} placeholder="Verified outcome statement" value={tOutcome} onChange={(e) => setTOutcome(e.target.value)} className={inputCls} />
              <div className="flex items-center gap-3">
                <select value={tStatus} onChange={(e) => setTStatus(e.target.value as 'draft' | 'published')} className="px-3 py-2 text-sm rounded-lg border border-[#DFE8EF] bg-white">
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
                <button type="submit" disabled={saving || !canEdit} className={btnPrimary}>
                  Save Testimonial
                </button>
              </div>
            </form>
          )}

          {/* Tab: Contact & SEO */}
          {tab === 'site' && (
            <div className="bg-white border border-[#DFE8EF] rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="border-b border-[#DFE8EF] pb-4">
                <h1 className="text-xl font-semibold text-[#020B2D]">Contact Details &amp; SEO Metadata</h1>
                <p className="text-xs text-[#536579] mt-1">
                  Verified defaults: taqvionhms.site · WhatsApp 7487861240 · Phone 8460768898 · taqvion91@gmail.com
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Company Email</label>
                  <input value={cEmail} onChange={(e) => setCEmail(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Phone Number</label>
                  <input value={cPhone} onChange={(e) => setCPhone(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>WhatsApp Number</label>
                  <input value={cWhatsapp} onChange={(e) => setCWhatsapp(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Website / Address Label</label>
                  <input value={cAddress} onChange={(e) => setCAddress(e.target.value)} className={inputCls} />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Live Product URL</label>
                  <input value={cLiveUrl} onChange={(e) => setCLiveUrl(e.target.value)} className={inputCls} />
                </div>
              </div>
              <div className="pt-4 border-t border-[#DFE8EF] space-y-3">
                <h2 className="text-sm font-semibold text-[#020B2D]">SEO Metadata</h2>
                <input value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} placeholder="Meta Title" className={inputCls} />
                <textarea rows={2} value={seoDesc} onChange={(e) => setSeoDesc(e.target.value)} placeholder="Meta Description" className={inputCls} />
                <input value={seoKeywords} onChange={(e) => setSeoKeywords(e.target.value)} placeholder="Keywords" className={inputCls} />
              </div>
              <button type="button" disabled={saving || !canEdit} onClick={() => void saveSiteAndSeo()} className={btnPrimary}>
                {saving ? 'Saving...' : 'Save Contact & SEO'}
              </button>
            </div>
          )}

          {/* Tab: Role Permissions */}
          {tab === 'access' && (
            <form onSubmit={saveAdminRole} className="bg-white border border-[#DFE8EF] rounded-2xl p-6 sm:p-8 space-y-4">
              <h1 className="text-xl font-semibold text-[#020B2D]">Admin Role Permissions</h1>
              <p className="text-xs text-[#536579]">
                Super Admins can authorize additional editors or reviewers by their verified Firebase UID.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input required placeholder="Firebase User UID" value={newAdminUid} onChange={(e) => setNewAdminUid(e.target.value)} className={`${inputCls} font-mono`} />
                <input required placeholder="Email Address" type="email" value={newAdminEmail} onChange={(e) => setNewAdminEmail(e.target.value)} className={inputCls} />
                <input required placeholder="Display Name" value={newAdminName} onChange={(e) => setNewAdminName(e.target.value)} className={inputCls} />
                <select value={newAdminRole} onChange={(e) => setNewAdminRole(e.target.value as 'super_admin' | 'editor' | 'viewer')} className={inputCls}>
                  <option value="editor">Editor</option>
                  <option value="viewer">Viewer</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </div>
              <button type="submit" disabled={!isSuper || saving} className={btnPrimary}>
                Assign Role
              </button>
            </form>
          )}

          {/* Tab: Audit Logs */}
          {tab === 'audit' && (
            <div className="bg-white border border-[#DFE8EF] rounded-2xl overflow-hidden">
              <div className="p-6 border-b border-[#DFE8EF]">
                <h1 className="text-xl font-semibold text-[#020B2D]">Immutable Audit Logs</h1>
                <p className="text-xs text-[#536579] mt-1">Append-only administrative activity history enforced by Firestore rules.</p>
              </div>
              {auditLogs.length === 0 ? (
                <div className="p-10 text-center text-sm text-[#536579]">No audit entries recorded yet.</div>
              ) : (
                <div className="divide-y divide-[#DFE8EF]">
                  {auditLogs.map((log) => (
                    <div key={log.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                      <div>
                        <p className="font-medium text-[#020B2D]">{log.summary}</p>
                        <p className="text-xs text-[#536579]">
                          {log.actorEmail} · {log.resourceType} · {log.action}
                        </p>
                      </div>
                      <span className="text-xs font-mono tabular-nums text-[#536579] shrink-0">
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
