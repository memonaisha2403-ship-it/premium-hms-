import { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CmsProvider } from './lib/cmsContext';
import { AnnouncementStrip } from './components/AnnouncementStrip';
import { Header, RouteKey } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { ModulesPage } from './pages/ModulesPage';
import { WorkflowsPage } from './pages/WorkflowsPage';
import { PlatformPage } from './pages/PlatformPage';
import { RegulationsPage } from './pages/RegulationsPage';
import { DemoPage } from './pages/DemoPage';
import { PricingPage } from './pages/PricingPage';
import { CaseStudiesPage } from './pages/CaseStudiesPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';

const VALID_ROUTES: RouteKey[] = [
  'home',
  'modules',
  'workflows',
  'platform',
  'regulations',
  'demo',
  'pricing',
  'case-studies',
  'about',
  'contact',
  'admin',
];

function parseHashRoute(): RouteKey {
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (VALID_ROUTES.includes(raw as RouteKey)) {
    return raw as RouteKey;
  }
  return 'home';
}

export default function App() {
  const [route, setRoute] = useState<RouteKey>(() => parseHashRoute());

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHashRoute());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleNavigate = (next: RouteKey) => {
    setRoute(next);
    window.location.hash = next === 'home' ? '#/' : `#/${next}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderPage = () => {
    switch (route) {
      case 'modules':
        return <ModulesPage onNavigate={handleNavigate} />;
      case 'workflows':
        return <WorkflowsPage onNavigate={handleNavigate} />;
      case 'platform':
        return <PlatformPage onNavigate={handleNavigate} />;
      case 'regulations':
        return <RegulationsPage onNavigate={handleNavigate} />;
      case 'demo':
        return <DemoPage />;
      case 'pricing':
        return <PricingPage onNavigate={handleNavigate} />;
      case 'case-studies':
        return <CaseStudiesPage onNavigate={handleNavigate} />;
      case 'about':
        return <AboutPage onNavigate={handleNavigate} />;
      case 'contact':
        return <ContactPage />;
      case 'admin':
        return <AdminPage />;
      case 'home':
      default:
        return <HomePage onNavigate={handleNavigate} />;
    }
  };

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <CmsProvider>
          <div className="min-h-screen flex flex-col bg-white text-[#102746]">
            {route !== 'admin' && <AnnouncementStrip onNavigate={handleNavigate} />}
            <Header currentRoute={route} onNavigate={handleNavigate} />
            <main className="flex-1">{renderPage()}</main>
            <Footer onNavigate={handleNavigate} />
          </div>
        </CmsProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
