import React, { Suspense, lazy, useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { HomepageHero } from './components/HomepageHero';
import { CorporateProfile } from './components/CorporateProfile';
import { ServicesSection } from './components/ServicesSection';
import { ProjectsCatalog } from './components/ProjectsCatalog';
import { Footer } from './components/Footer';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { SeoHeadManager } from './components/SeoHeadManager';
import { useTheme } from './hooks/useTheme';
import { PROJECTS } from './data/portfolioData';
import { Project } from './types/portfolio';
import { preloadFeaturedProjects } from './utils/imagePreload';
import { cacheVisitedProject } from './utils/offlineImageCache';

const loadProjectDetailModal = () =>
  import('./components/ProjectDetailModal').then((module) => ({
    default: module.ProjectDetailModal,
  }));

const LazyProjectDetailModal = lazy(loadProjectDetailModal);
const LazyInquiryModal = lazy(() =>
  import('./components/InquiryModal').then((module) => ({
    default: module.InquiryModal,
  }))
);
const LazyAiConsultantDrawer = lazy(() =>
  import('./components/AiConsultantDrawer').then((module) => ({
    default: module.AiConsultantDrawer,
  }))
);
const LazyVipConciergeWidget = lazy(() =>
  import('./components/VipConciergeWidget').then((module) => ({
    default: module.VipConciergeWidget,
  }))
);
const LazyOfflineIndicator = lazy(() =>
  import('./components/OfflineIndicator').then((module) => ({
    default: module.OfflineIndicator,
  }))
);

function findProjectFromUrl(): Project | null {
  if (typeof window === 'undefined') return null;
  const obraParam = new URLSearchParams(window.location.search).get('obra');
  if (!obraParam) return null;
  return PROJECTS.find((p) => p.id === obraParam) ?? null;
}

export default function App() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(() => findProjectFromUrl());
  const [activeCategory, setActiveCategory] = useState<string>('Todos');
  const [isInquiryOpen, setIsInquiryOpen] = useState<boolean>(false);
  const [selectedServiceForInquiry, setSelectedServiceForInquiry] = useState<string | undefined>(undefined);
  const [isAiConsultantOpen, setIsAiConsultantOpen] = useState<boolean>(false);
  const { isDark, toggleTheme } = useTheme();

  const syncProjectToUrl = useCallback((project: Project | null, mode: 'push' | 'replace' = 'push') => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    const currentParam = url.searchParams.get('obra');
    const nextParam = project ? project.id : null;

    if (currentParam === nextParam) return;

    if (nextParam) {
      url.searchParams.set('obra', nextParam);
    } else {
      url.searchParams.delete('obra');
    }

    const nextUrl = `${url.pathname}${url.search}${url.hash}`;
    window.history[mode === 'replace' ? 'replaceState' : 'pushState'](
      { obraId: nextParam },
      '',
      nextUrl
    );
  }, []);

  const handleOpenProject = useCallback(
    (project: Project) => {
      const wasOpen = Boolean(selectedProject);
      setIsInquiryOpen(false);
      setIsAiConsultantOpen(false);
      setSelectedProject(project);
      syncProjectToUrl(project, wasOpen ? 'replace' : 'push');
    },
    [selectedProject, syncProjectToUrl]
  );

  const handleCloseProject = useCallback(() => {
    setSelectedProject(null);
    syncProjectToUrl(null, 'push');
  }, [syncProjectToUrl]);

  // Master Dismiss All function to close all open modals/drawers
  const dismissAllModals = useCallback(() => {
    setSelectedProject(null);
    syncProjectToUrl(null, 'replace');
    setIsInquiryOpen(false);
    setIsAiConsultantOpen(false);
  }, [syncProjectToUrl]);

  // Preload primary featured images for the first three catalog projects
  useEffect(() => {
    void preloadFeaturedProjects(PROJECTS, 3);
  }, []);

  // Persist visited project metadata & photography into IndexedDB for offline reading
  useEffect(() => {
    if (!selectedProject) return;
    void cacheVisitedProject(selectedProject);
  }, [selectedProject]);

  // Sync browser back/forward navigation with ?obra=<id>
  useEffect(() => {
    const handlePopState = () => {
      setSelectedProject(findProjectFromUrl());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Lock body scroll when any modal/drawer is open
  const hasAnyModalOpen = Boolean(selectedProject || isInquiryOpen || isAiConsultantOpen);

  useEffect(() => {
    if (hasAnyModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [hasAnyModalOpen]);

  const handleSelectServiceForInquiry = (serviceTitle: string) => {
    dismissAllModals();
    setSelectedServiceForInquiry(serviceTitle);
    setIsInquiryOpen(true);
  };

  return (
    <div className="min-h-screen bg-brand-paper text-brand-ink flex flex-col font-sans selection:bg-brand-copper selection:text-white transition-colors duration-250">
      {/* Dynamic SEO, OpenGraph & Schema.org Synchronizer */}
      <SeoHeadManager activeProject={selectedProject} activeCategory={activeCategory} />

      {/* Offline PWA Reading Experience & Status Indicator */}
      <Suspense fallback={null}>
        <LazyOfflineIndicator onSelectProject={handleOpenProject} />
      </Suspense>

      {/* Interactive Web Interface */}
      <div className="flex flex-col min-h-screen">
        {/* Skip to Main Content Link for Keyboard & Screen Reader Users */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-md focus:bg-brand-navy focus:px-4 focus:py-2.5 focus:text-xs focus:font-semibold focus:tracking-wide focus:text-white focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-brand-copper-light"
        >
          Saltar al contenido principal
        </a>

        {/* Top Viewport Scroll Progress Bar */}
        <ScrollProgressBar />

        {/* Top Header Navigation */}
        <Header
          onOpenInquiry={() => {
            dismissAllModals();
            setSelectedServiceForInquiry(undefined);
            setIsInquiryOpen(true);
          }}
          onToggleAiConsultant={() => {
            setIsAiConsultantOpen((prev) => !prev);
          }}
          onDismissAll={dismissAllModals}
          isDark={isDark}
          onToggleTheme={toggleTheme}
        />

        {/* Main Content Area */}
        <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
          {/* Hero Section */}
          <HomepageHero
            onOpenPresentation={() => {
              const obrasEl = document.getElementById('obras');
              obrasEl?.scrollIntoView({ behavior: 'smooth' });
            }}
            onOpenInquiry={() => {
              dismissAllModals();
              setSelectedServiceForInquiry(undefined);
              setIsInquiryOpen(true);
            }}
          />

          {/* Projects Catalog Section (Dual View: Cuadrícula + Índice) */}
          <ProjectsCatalog
            onSelectProject={handleOpenProject}
            onPrefetchProject={() => {
              void loadProjectDetailModal();
            }}
            onCategoryChange={setActiveCategory}
          />

          {/* Services Section (Compact Editorial Index) */}
          <ServicesSection
            onSelectServiceForInquiry={handleSelectServiceForInquiry}
          />

          {/* Corporate Profile & Approach (Concise Synthesis) */}
          <CorporateProfile />

        </main>

        {/* Footer */}
        <Footer
          onOpenInquiry={() => {
            dismissAllModals();
            setSelectedServiceForInquiry(undefined);
            setIsInquiryOpen(true);
          }}
        />

        {/* Project Detail Dossier Modal */}
        {selectedProject && (
          <Suspense fallback={null}>
            <LazyProjectDetailModal
              project={selectedProject}
              onSelectProject={handleOpenProject}
              onClose={handleCloseProject}
            />
          </Suspense>
        )}

        {/* Estimate Inquiry Request Modal */}
        {isInquiryOpen && (
          <Suspense fallback={null}>
            <LazyInquiryModal
              isOpen={isInquiryOpen}
              onClose={() => setIsInquiryOpen(false)}
              preselectedService={selectedServiceForInquiry}
            />
          </Suspense>
        )}

        {/* AI Architectural Advisor Drawer */}
        {isAiConsultantOpen && (
          <Suspense fallback={null}>
            <LazyAiConsultantDrawer
              isOpen={isAiConsultantOpen}
              onClose={() => setIsAiConsultantOpen(false)}
              onOpenInquiry={() => {
                dismissAllModals();
                setIsInquiryOpen(true);
              }}
            />
          </Suspense>
        )}

        {/* Floating VIP Concierge & WhatsApp Lead Capture Widget */}
        <Suspense fallback={null}>
          <LazyVipConciergeWidget
            onOpenInquiry={() => {
              dismissAllModals();
              setSelectedServiceForInquiry(undefined);
              setIsInquiryOpen(true);
            }}
            onOpenAiConsultant={() => {
              dismissAllModals();
              setIsAiConsultantOpen(true);
            }}
          />
        </Suspense>
      </div>
    </div>
  );
}
