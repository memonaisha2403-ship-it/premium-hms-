import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  where,
} from 'firebase/firestore';
import { auth, db, googleProvider, testConnection } from './firebase';
import { DEFAULT_FAQS, HMS_MODULES, HmsModule, LIVE_HMS_URL } from '../data/hmsData';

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

export const BOOTSTRAPPED_ADMIN_EMAIL = 'lassi300dryfruit@gmail.com';

interface CmsContextValue {
  user: User | null;
  authReady: boolean;
  adminRole: AdminRole;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;

  homepageContent: SiteContentRecord;
  contactContent: SiteContentRecord;
  seoContent: SiteContentRecord;
  modules: HmsModule[];
  faqs: FaqRecord[];
  caseStudies: CaseStudyRecord[];
  blogArticles: BlogArticleRecord[];
  testimonials: TestimonialRecord[];
  refreshPublicContent: () => Promise<void>;
}

const DEFAULT_HOMEPAGE: SiteContentRecord = {
  id: 'homepage',
  title: 'Transforming Hospitals Into Connected Healthcare Ecosystems.',
  subtitle:
    'Manage patients, doctors, clinical workflows, departments, billing and hospital operations through one intelligent hospital management platform.',
  ctaPrimaryLabel: 'Explore TAQVION HMS',
  ctaSecondaryLabel: 'Book a Live Demo',
  liveAppUrl: LIVE_HMS_URL,
  status: 'published',
};

const DEFAULT_CONTACT: SiteContentRecord = {
  id: 'contact',
  title: 'Connect with TAQVION AI & Technology Agency',
  subtitle:
    'Reach our team for live hospital demonstrations, pricing inquiries, partnerships, or technology collaboration.',
  contactEmail: '',
  contactPhone: '',
  whatsappNumber: '',
  address: 'TAQVION AI & TECHNOLOGY AGENCY · Digital Healthcare Solutions',
  liveAppUrl: LIVE_HMS_URL,
  status: 'published',
};

const DEFAULT_SEO: SiteContentRecord = {
  id: 'seo',
  title: 'TAQVION HMS – Intelligent Hospital Management System',
  metaTitle: 'TAQVION HMS – Intelligent Hospital Management System',
  metaDescription:
    'Manage patients, doctors, clinical workflows, departments, billing, and hospital operations through one connected hospital management platform.',
  ogTitle: 'TAQVION HMS – Intelligent Hospital Management System',
  ogDescription:
    'One intelligent platform. Every hospital department. Connected. Explore TAQVION HMS modules, workflows, and request a live demonstration.',
  keywords:
    'Hospital Management Software India, Hospital Management System, HMS Software, Healthcare SaaS, Digital Hospital Management, EMR Software, Hospital ERP, Multi-Hospital Management',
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

  const resolveAdminRole = useCallback(async (currentUser: User | null) => {
    if (!currentUser || !currentUser.emailVerified) {
      setAdminRole(null);
      return;
    }
    if (currentUser.email === BOOTSTRAPPED_ADMIN_EMAIL) {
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
      // Load published site_content documents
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
          setContactContent({ ...DEFAULT_CONTACT, ...data, id: 'contact' });
        } else if (docSnap.id === 'seo') {
          setSeoContent({ ...DEFAULT_SEO, ...data, id: 'seo' });
          if (data.metaTitle) document.title = data.metaTitle;
        }
      });
    } catch {
      // Silently retain static verified defaults if Firestore has no published docs yet
    }

    try {
      const modQuery = query(
        collection(db, 'modules'),
        where('visible', '==', true),
        limit(50)
      );
      const modSnap = await getDocs(modQuery);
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
      // Retain default modules catalog
    }

    try {
      const faqQuery = query(
        collection(db, 'faqs'),
        where('status', '==', 'published'),
        limit(30)
      );
      const faqSnap = await getDocs(faqQuery);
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
      const csQuery = query(
        collection(db, 'case_studies'),
        where('status', '==', 'published'),
        limit(20)
      );
      const csSnap = await getDocs(csQuery);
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
      const blogQuery = query(
        collection(db, 'blog_articles'),
        where('status', '==', 'published'),
        limit(20)
      );
      const blogSnap = await getDocs(blogQuery);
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
      const tQuery = query(
        collection(db, 'testimonials'),
        where('status', '==', 'published'),
        limit(20)
      );
      const tSnap = await getDocs(tQuery);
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
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      void resolveAdminRole(currentUser).finally(() => setAuthReady(true));
    });
    return unsubscribe;
  }, [refreshPublicContent, resolveAdminRole]);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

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
        signOutUser,
        homepageContent,
        contactContent,
        seoContent,
        modules,
        faqs,
        caseStudies,
        blogArticles,
        testimonials,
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
