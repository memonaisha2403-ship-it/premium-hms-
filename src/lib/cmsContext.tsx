import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  User,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import { auth, db, googleProvider, testConnection } from './firebase';
import {
  COMMITMENT_ITEMS,
  DEFAULT_AFTER_POINTS,
  DEFAULT_ANNOUNCEMENTS,
  DEFAULT_BEFORE_POINTS,
  DEFAULT_FAQS,
  DEFAULT_REGULATIONS,
  HMS_MODULES,
  HmsModule,
  LIVE_HMS_URL,
  RegulationDefault,
  VERIFIED_CONTACT,
} from '../data/hmsData';

export type AdminRole = 'super_admin' | 'editor' | 'viewer' | null;

export interface SiteContentRecord {
  id: string;
  title: string;
  subtitle?: string;
  body?: string;
  ctaPrimaryLabel?: string;
  ctaSecondaryLabel?: string;
  liveAppUrl?: string;
  contactEmail?: string;
  contactPhone?: string;
  whatsappNumber?: string;
  address?: string;
  metaTitle?: string;
  metaDescription?: string;
  ogTitle?: string;
  ogDescription?: string;
  keywords?: string;
  status: 'draft' | 'published';
}

export interface AnnouncementRecord {
  id: string;
  text: string;
  linkUrl?: string;
  sortOrder: number;
  enabled: boolean;
  status: 'draft' | 'published';
}

export interface WebsiteConfigRecord {
  id: string;
  sectionKey: string;
  headline?: string;
  subheading?: string;
  body?: string;
  accentLabel?: string;
  primaryUrl?: string;
  secondaryUrl?: string;
  disclaimer?: string;
  themeVariant?: 'light' | 'soft_blue' | 'navy';
  speedPreset?: 'slow' | 'normal' | 'relaxed';
  enabled: boolean;
  items?: string[];
  secondaryItems?: string[];
  status: 'draft' | 'published';
}

export interface VideoItemRecord {
  id: string;
  sectionKey?: string;
  title: string;
  description?: string;
  videoUrl?: string;
  previousVideoUrl?: string;
  thumbnailUrl?: string;
  previousThumbnailUrl?: string;
  sourceType?: 'default' | 'uploaded' | 'url' | 'youtube';
  durationLabel?: string;
  fileName?: string;
  fileSizeBytes?: number;
  version?: number;
  category: string;
  startTimeSeconds?: number;
  autoplay?: boolean;
  muted?: boolean;
  loop?: boolean;
  controls?: boolean;
  sortOrder: number;
  status: 'draft' | 'published';
  updatedBy?: string;
  updatedByEmail?: string;
  updatedAt?: { seconds?: number };
}

export interface CaseStudyRecord {
  id: string;
  hospitalName: string;
  location?: string;
  beforeWorkflow: string;
  implementedWorkflows: string;
  measuredChanges?: string;
  patientExperience?: string;
  staffExperience?: string;
  managementInsights?: string;
  verificationNote?: string;
  status: 'draft' | 'published';
}

export interface BlogArticleRecord {
  id: string;
  title: string;
  slug: string;
  category?: string;
  excerpt: string;
  content: string;
  authorName?: string;
  coverImageUrl?: string;
  status: 'draft' | 'published';
}

export interface FaqRecord {
  id: string;
  question: string;
  answer: string;
  category: string;
  sortOrder: number;
  status?: 'draft' | 'published';
}

export interface TestimonialRecord {
  id: string;
  fullName: string;
  role: string;
  organization: string;
  beforeStatement?: string;
  changeStatement?: string;
  outcomeStatement: string;
  status: 'draft' | 'published';
}

export const BOOTSTRAPPED_ADMIN_EMAIL = 'taqvion91@gmail.com';
export const BOOTSTRAPPED_ADMIN_EMAILS = [
  'memonaisha2403@gmail.com',
  'taqvion91@gmail.com',
] as const;

interface CmsContextValue {
  user: User | null;
  authReady: boolean;
  adminRole: AdminRole;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  sendVerificationEmail: () => Promise<void>;
  reloadCurrentUser: () => Promise<void>;
  signOutUser: () => Promise<void>;

  homepageContent: SiteContentRecord;
  contactContent: SiteContentRecord;
  seoContent: SiteContentRecord;
  modules: HmsModule[];
  faqs: FaqRecord[];
  caseStudies: CaseStudyRecord[];
  blogArticles: BlogArticleRecord[];
  testimonials: TestimonialRecord[];
  announcements: AnnouncementRecord[];
  regulations: RegulationDefault[];
  videoItems: VideoItemRecord[];
  pricingConfig: WebsiteConfigRecord;
  beforeAfterConfig: WebsiteConfigRecord;
  serviceCommitmentConfig: WebsiteConfigRecord;
  guaranteeConfig: WebsiteConfigRecord;
  heroMediaConfig: WebsiteConfigRecord;
  stripSettingsConfig: WebsiteConfigRecord;
  refreshPublicContent: () => Promise<void>;
}

const DEFAULT_HOMEPAGE: SiteContentRecord = {
  id: 'homepage',
  title: 'Your hospital deserves more than ordinary software.',
  subtitle:
    'Specialized hospital management software designed to bring departments, workflows and everyday hospital operations together.',
  body: 'Meet TAQVION HMS.',
  ctaPrimaryLabel: 'Explore TAQVION HMS',
  ctaSecondaryLabel: 'Request a Personal Demo',
  liveAppUrl: LIVE_HMS_URL,
  status: 'published',
};

const DEFAULT_CONTACT: SiteContentRecord = {
  id: 'contact',
  title: 'Connect with TAQVION AI & Technology Agency',
  subtitle:
    'Reach our team for personalized hospital demonstrations, project quotations, implementation discussions, or partnerships.',
  contactEmail: VERIFIED_CONTACT.email,
  contactPhone: VERIFIED_CONTACT.phoneNumber,
  whatsappNumber: VERIFIED_CONTACT.whatsappNumber,
  address: 'TAQVION AI & TECHNOLOGY AGENCY · https://taqvionhms.site',
  liveAppUrl: LIVE_HMS_URL,
  status: 'published',
};

const DEFAULT_SEO: SiteContentRecord = {
  id: 'seo',
  title: 'TAQVION HMS | Premium Hospital Management Software',
  metaTitle: 'TAQVION HMS | Premium Hospital Management Software',
  metaDescription:
    'Explore TAQVION HMS, a specialized hospital management software platform designed to organize hospital departments, patient workflows and everyday operations.',
  ogTitle: 'TAQVION HMS | Premium Hospital Management Software',
  ogDescription:
    'Specialized hospital management software designed to bring departments, workflows and everyday hospital operations together.',
  keywords:
    'Hospital Management Software, TAQVION HMS, Hospital Management System, EMR Software, Hospital Operations Software, Clinical Workflows',
  status: 'published',
};

const DEFAULT_PRICING_CONFIG: WebsiteConfigRecord = {
  id: 'pricing',
  sectionKey: 'pricing',
  headline: 'Premium hospital software. Serious implementation.',
  subheading:
    'TAQVION HMS is positioned as a specialized hospital management software solution. Final project pricing depends on hospital requirements, agreed implementation scope and selected services.',
  accentLabel: '₹1,50,000',
  body: 'Starting from ₹1,50,000 onwards. Request a personalized written quotation detailing exact inclusions, GST applicability, hosting, training, data migration, and support terms.',
  disclaimer:
    'No item is assumed included until confirmed in your signed written quotation. Pricing reflects project scope and agreed services.',
  themeVariant: 'light',
  enabled: true,
  status: 'published',
};

const DEFAULT_BEFORE_AFTER_CONFIG: WebsiteConfigRecord = {
  id: 'before_after',
  sectionKey: 'before_after',
  headline:
    'Before TAQVION HMS, hospital teams work around disconnected processes. After TAQVION HMS, the platform is designed around hospital workflows.',
  subheading:
    'Illustrative workflow comparison contrasting fragmented manual administration with structured software workflows. Actual outcomes depend on facility adoption, configuration, and training.',
  themeVariant: 'soft_blue',
  enabled: true,
  items: DEFAULT_BEFORE_POINTS,
  secondaryItems: DEFAULT_AFTER_POINTS,
  disclaimer:
    'Illustrative workflow comparison only — not published as guaranteed customer results, percentage improvements, or financial outcomes.',
  status: 'published',
};

// IMPORTANT: Six-hour service commitment stays DRAFT until Founder confirms exact scope and hours!
const DEFAULT_SERVICE_COMMITMENT_CONFIG: WebsiteConfigRecord = {
  id: 'service_commitment',
  sectionKey: 'service_commitment',
  headline: 'Your hospital cannot afford unnecessary delays.',
  subheading:
    'Get a prompt response from the TAQVION team for implementation enquiries.',
  accentLabel: 'Within 6 Hours*',
  body: 'Implementation enquiry response within 6 hours during applicable service hours.',
  disclaimer:
    'Draft policy awaiting Founder confirmation of service hours, weekends, request scope (enquiry vs support), and exceptions before publishing publicly.',
  themeVariant: 'navy',
  enabled: false,
  status: 'draft',
};

const DEFAULT_GUARANTEE_CONFIG: WebsiteConfigRecord = {
  id: 'guarantee',
  sectionKey: 'guarantee',
  headline: 'A premium commitment, clearly defined.',
  subheading:
    'Clear scope, documented deliverables, and structured project accountability agreed in writing.',
  disclaimer:
    'TAQVION HMS does not advertise undefined satisfaction guarantees, lifetime free support, or guaranteed government compliance. All commitments are governed by the written agreement.',
  themeVariant: 'light',
  enabled: true,
  items: [...COMMITMENT_ITEMS],
  status: 'published',
};

const DEFAULT_HERO_MEDIA_CONFIG: WebsiteConfigRecord = {
  id: 'hero_media',
  sectionKey: 'hero_media',
  headline: 'Interactive Product Workspace',
  primaryUrl: '',
  secondaryUrl: '',
  themeVariant: 'light',
  enabled: true,
  status: 'published',
};

const DEFAULT_STRIP_SETTINGS: WebsiteConfigRecord = {
  id: 'announcement_settings',
  sectionKey: 'announcement_settings',
  themeVariant: 'navy',
  speedPreset: 'slow',
  enabled: true,
  status: 'published',
};

const CmsContext = createContext<CmsContextValue | null>(null);

export const CmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [adminRole, setAdminRole] = useState<AdminRole>(null);

  const [homepageContent, setHomepageContent] = useState<SiteContentRecord>(DEFAULT_HOMEPAGE);
  const [contactContent, setContactContent] = useState<SiteContentRecord>(DEFAULT_CONTACT);
  const [seoContent, setSeoContent] = useState<SiteContentRecord>(DEFAULT_SEO);
  const [modules, setModules] = useState<HmsModule[]>(HMS_MODULES.map((m) => ({ ...m, visible: true })));
  const [faqs, setFaqs] = useState<FaqRecord[]>(
    DEFAULT_FAQS.map((f) => ({ ...f, status: 'published' }))
  );
  const [caseStudies, setCaseStudies] = useState<CaseStudyRecord[]>([]);
  const [blogArticles, setBlogArticles] = useState<BlogArticleRecord[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialRecord[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>(DEFAULT_ANNOUNCEMENTS);
  const [regulations, setRegulations] = useState<RegulationDefault[]>(DEFAULT_REGULATIONS);
  const [videoItems, setVideoItems] = useState<VideoItemRecord[]>([]);
  const [pricingConfig, setPricingConfig] = useState<WebsiteConfigRecord>(DEFAULT_PRICING_CONFIG);
  const [beforeAfterConfig, setBeforeAfterConfig] = useState<WebsiteConfigRecord>(DEFAULT_BEFORE_AFTER_CONFIG);
  const [serviceCommitmentConfig, setServiceCommitmentConfig] = useState<WebsiteConfigRecord>(DEFAULT_SERVICE_COMMITMENT_CONFIG);
  const [guaranteeConfig, setGuaranteeConfig] = useState<WebsiteConfigRecord>(DEFAULT_GUARANTEE_CONFIG);
  const [heroMediaConfig, setHeroMediaConfig] = useState<WebsiteConfigRecord>(DEFAULT_HERO_MEDIA_CONFIG);
  const [stripSettingsConfig, setStripSettingsConfig] = useState<WebsiteConfigRecord>(DEFAULT_STRIP_SETTINGS);

  const resolveAdminRole = useCallback(async (currentUser: User | null) => {
    if (!currentUser || !currentUser.emailVerified) {
      setAdminRole(null);
      return;
    }
    const normalizedEmail = (currentUser.email || '').toLowerCase();
    if (
      BOOTSTRAPPED_ADMIN_EMAILS.some(
        (allowed) => allowed.toLowerCase() === normalizedEmail
      )
    ) {
      setAdminRole('super_admin');
      return;
    }
    try {
      const snap = await getDoc(doc(db, 'admins', currentUser.uid));
      if (snap.exists()) {
        const data = snap.data();
        if (data.role === 'super_admin' || data.role === 'editor' || data.role === 'viewer') {
          setAdminRole(data.role);
          return;
        }
      }
      setAdminRole(null);
    } catch {
      setAdminRole(null);
    }
  }, []);

  const refreshPublicContent = useCallback(async () => {
    try {
      const scQuery = query(
        collection(db, 'site_content'),
        where('status', '==', 'published'),
        limit(10)
      );
      const scSnap = await getDocs(scQuery);
      scSnap.forEach((docSnap) => {
        const data = docSnap.data() as Omit<SiteContentRecord, 'id'>;
        if (docSnap.id === 'homepage') {
          setHomepageContent({ ...DEFAULT_HOMEPAGE, ...data, id: 'homepage' });
        } else if (docSnap.id === 'contact') {
          setContactContent({
            ...DEFAULT_CONTACT,
            ...data,
            contactEmail: data.contactEmail || VERIFIED_CONTACT.email,
            contactPhone: data.contactPhone || VERIFIED_CONTACT.phoneNumber,
            whatsappNumber: data.whatsappNumber || VERIFIED_CONTACT.whatsappNumber,
            id: 'contact',
          });
        } else if (docSnap.id === 'seo') {
          setSeoContent({ ...DEFAULT_SEO, ...data, id: 'seo' });
          if (data.metaTitle) document.title = data.metaTitle;
        }
      });
    } catch {
      // Retain defaults
    }

    try {
      const modSnap = await getDocs(
        query(collection(db, 'modules'), where('visible', '==', true), limit(50))
      );
      if (!modSnap.empty) {
        const overrides = new Map<string, Record<string, unknown>>();
        modSnap.forEach((d) => overrides.set(d.id, d.data()));
        setModules(
          HMS_MODULES.map((m) => {
            const ov = overrides.get(m.id);
            if (!ov) return { ...m, visible: true };
            return {
              ...m,
              name: typeof ov.name === 'string' && ov.name ? ov.name : m.name,
              shortDescription:
                typeof ov.shortDescription === 'string' && ov.shortDescription
                  ? ov.shortDescription
                  : m.shortDescription,
              workflowSummary:
                typeof ov.workflowSummary === 'string' && ov.workflowSummary
                  ? ov.workflowSummary
                  : m.workflowSummary,
              screenshotUrl:
                typeof ov.screenshotUrl === 'string' && ov.screenshotUrl
                  ? ov.screenshotUrl
                  : m.screenshotUrl,
              availability:
                ov.availability === 'planned_roadmap' || ov.availability === 'available_prototype'
                  ? ov.availability
                  : m.availability,
              visible: ov.visible !== false,
            };
          })
        );
      }
    } catch {
      // Retain default modules
    }

    try {
      const annSnap = await getDocs(
        query(collection(db, 'announcements'), where('status', '==', 'published'), limit(20))
      );
      if (!annSnap.empty) {
        const items: AnnouncementRecord[] = annSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AnnouncementRecord, 'id'>),
        }));
        items.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
        setAnnouncements(items);
      }
    } catch {
      // Retain default announcements
    }

    try {
      const regSnap = await getDocs(
        query(collection(db, 'regulations'), where('status', '==', 'published'), limit(30))
      );
      if (!regSnap.empty) {
        setRegulations(
          regSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<RegulationDefault, 'id'>),
          }))
        );
      }
    } catch {
      // Retain default verified regulation entry
    }

    try {
      const cfgSnap = await getDocs(
        query(collection(db, 'website_configs'), where('status', '==', 'published'), limit(20))
      );
      cfgSnap.forEach((docSnap) => {
        const data = { id: docSnap.id, ...(docSnap.data() as Omit<WebsiteConfigRecord, 'id'>) };
        if (docSnap.id === 'pricing') setPricingConfig({ ...DEFAULT_PRICING_CONFIG, ...data });
        else if (docSnap.id === 'before_after') setBeforeAfterConfig({ ...DEFAULT_BEFORE_AFTER_CONFIG, ...data });
        else if (docSnap.id === 'service_commitment') setServiceCommitmentConfig({ ...DEFAULT_SERVICE_COMMITMENT_CONFIG, ...data });
        else if (docSnap.id === 'guarantee') setGuaranteeConfig({ ...DEFAULT_GUARANTEE_CONFIG, ...data });
        else if (docSnap.id === 'hero_media') setHeroMediaConfig({ ...DEFAULT_HERO_MEDIA_CONFIG, ...data });
        else if (docSnap.id === 'announcement_settings') setStripSettingsConfig({ ...DEFAULT_STRIP_SETTINGS, ...data });
      });
    } catch {
      // Retain defaults
    }

    try {
      const vidSnap = await getDocs(
        query(collection(db, 'video_items'), where('status', '==', 'published'), limit(25))
      );
      if (!vidSnap.empty) {
        const items: VideoItemRecord[] = vidSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<VideoItemRecord, 'id'>),
        }));
        items.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
        setVideoItems(items);
      }
    } catch {
      setVideoItems([]);
    }

    try {
      const faqSnap = await getDocs(
        query(collection(db, 'faqs'), where('status', '==', 'published'), limit(30))
      );
      if (!faqSnap.empty) {
        const items: FaqRecord[] = faqSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<FaqRecord, 'id'>),
        }));
        items.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
        setFaqs(items);
      }
    } catch {
      // Retain default FAQs
    }

    try {
      const csSnap = await getDocs(
        query(collection(db, 'case_studies'), where('status', '==', 'published'), limit(20))
      );
      setCaseStudies(
        csSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CaseStudyRecord, 'id'>),
        }))
      );
    } catch {
      setCaseStudies([]);
    }

    try {
      const blogSnap = await getDocs(
        query(collection(db, 'blog_articles'), where('status', '==', 'published'), limit(20))
      );
      setBlogArticles(
        blogSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<BlogArticleRecord, 'id'>),
        }))
      );
    } catch {
      setBlogArticles([]);
    }

    try {
      const tSnap = await getDocs(
        query(collection(db, 'testimonials'), where('status', '==', 'published'), limit(20))
      );
      setTestimonials(
        tSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<TestimonialRecord, 'id'>),
        }))
      );
    } catch {
      setTestimonials([]);
    }
  }, []);

  useEffect(() => {
    void testConnection();
    void refreshPublicContent();

    const videoQuery = query(
      collection(db, 'video_items'),
      where('status', '==', 'published'),
      limit(30)
    );
    const unsubVideos = onSnapshot(
      videoQuery,
      (vidSnap) => {
        const items: VideoItemRecord[] = vidSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<VideoItemRecord, 'id'>),
        }));
        items.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
        setVideoItems(items);
      },
      () => {
        // Keep current defaults/cache if rules deny or offline
      }
    );

    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      void resolveAdminRole(currentUser).finally(() => setAuthReady(true));
    });

    return () => {
      unsubVideos();
      unsubscribeAuth();
    };
  }, [refreshPublicContent, resolveAdminRole]);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const sendVerificationEmail = useCallback(async () => {
    if (!auth.currentUser) throw new Error('No signed-in user.');
    await sendEmailVerification(auth.currentUser);
  }, []);

  const reloadCurrentUser = useCallback(async () => {
    if (!auth.currentUser) return;
    await auth.currentUser.reload();
    const refreshed = auth.currentUser;
    setUser(refreshed);
    await resolveAdminRole(refreshed);
  }, [resolveAdminRole]);

  const signOutUser = useCallback(async () => {
    await firebaseSignOut(auth);
    setAdminRole(null);
  }, []);

  return (
    <CmsContext.Provider
      value={{
        user,
        authReady,
        adminRole,
        isAdmin: adminRole !== null,
        signInWithGoogle,
        signInWithEmail,
        sendVerificationEmail,
        reloadCurrentUser,
        signOutUser,
        homepageContent,
        contactContent,
        seoContent,
        modules,
        faqs,
        caseStudies,
        blogArticles,
        testimonials,
        announcements,
        regulations,
        videoItems,
        pricingConfig,
        beforeAfterConfig,
        serviceCommitmentConfig,
        guaranteeConfig,
        heroMediaConfig,
        stripSettingsConfig,
        refreshPublicContent,
      }}
    >
      {children}
    </CmsContext.Provider>
  );
};

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext);
  if (!ctx) throw new Error('useCms must be used within CmsProvider');
  return ctx;
}
