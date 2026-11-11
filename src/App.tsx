import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { CorporateProfile } from './components/CorporateProfile';
import { ServicesSection } from './components/ServicesSection';
import { ProjectsCatalog } from './components/ProjectsCatalog';
import { Footer } from './components/Footer';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { InquiryModal } from './components/InquiryModal';
import { AiConsultantDrawer } from './components/AiConsultantDrawer';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { VipConciergeWidget } from './components/VipConciergeWidget';
import { SeoHeadManager } from './components/SeoHeadManager';
import { OfflineIndicator } from './components/OfflineIndicator';
import { useTheme } from './hooks/useTheme';
import { Project } from './types/portfolio';

export default function App() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isInquiryOpen, setIsInquiryOpen] = useState<boolean>(false);
  const [selectedServiceForInquiry, setSelectedServiceForInquiry] = useState<string | undefined>(undefined);
  const [isAiConsultantOpen, setIsAiConsultantOpen] = useState<boolean>(false);
  const { isDark, toggleTheme } = useTheme();

  // Master Dismiss All function to close all open modals/drawers
  const dismissAllModals = useCallback(() => {
    setSelectedProject(null);
    setIsInquiryOpen(false);
    setIsAiConsultantOpen(false);
  }, []);

  // Global Escape key dismiss-all handler
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dismissAllModals();
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [dismissAllModals]);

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
      <SeoHeadManager activeProject={selectedProject} />

      {/* Offline PWA Status Indicator */}
      <OfflineIndicator />

      {/* Interactive Web Interface */}
      <div className="flex flex-col min-h-screen">
        {/* Top Viewport Scroll Progress Bar */}
        <ScrollProgressBar />
        
        {/* Top Header Navigation */}
        <Header
          onOpenPresentation={() => {
            dismissAllModals();
            setSelectedServiceForInquiry(undefined);
            setIsInquiryOpen(true);
          }}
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
        <main className="flex-1">
          {/* Hero Section */}
          <HeroSection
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
            onSelectProject={(project) => {
              dismissAllModals();
              setSelectedProject(project);
            }}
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

        {/* Project Detail Dossier Modal */}
        {selectedProject && (
          <ProjectDetailModal
            project={selectedProject}
            onSelectProject={(nextProj) => setSelectedProject(nextProj)}
            onClose={() => setSelectedProject(null)}
          />
        )}

        {/* Estimate Inquiry Request Modal */}
        {isInquiryOpen && (
          <InquiryModal
            isOpen={isInquiryOpen}
            onClose={() => setIsInquiryOpen(false)}
            preselectedService={selectedServiceForInquiry}
          />
        )}

        {/* AI Architectural Advisor Drawer */}
        {isAiConsultantOpen && (
          <AiConsultantDrawer
            isOpen={isAiConsultantOpen}
            onClose={() => setIsAiConsultantOpen(false)}
            onOpenInquiry={() => {
              dismissAllModals();
              setIsInquiryOpen(true);
            }}
          />
        )}

        {/* Floating VIP Concierge & WhatsApp Lead Capture Widget */}
        <VipConciergeWidget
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
      </div>
    </div>
  );
}
