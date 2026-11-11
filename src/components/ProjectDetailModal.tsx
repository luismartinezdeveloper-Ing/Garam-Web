import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Project } from '../types/portfolio';
import { PROJECTS } from '../data/portfolioData';
import { handleImageError } from '../utils/imageFallback';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  MapPin,
  Maximize2,
  Layers,
  CheckCircle2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  HardHat,
  Compass,
  Camera,
  FileText,
  Boxes,
} from 'lucide-react';

interface ProjectDetailModalProps {
  project: Project | null;
  onSelectProject?: (project: Project) => void;
  onClose: () => void;
}

type ModalTab = 'gallery' | 'memoria' | 'materials';

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  project,
  onSelectProject,
  onClose,
}) => {
  const [activeMediaIdx, setActiveMediaIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<ModalTab>('gallery');
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);

  // Touch swipe tracking refs
  const touchStartRef = useRef<{ x: number; y: number; time: number; ignore: boolean } | null>(
    null
  );

  useEffect(() => {
    setActiveMediaIdx(0);
    setActiveTab('gallery');
    setIsLightboxOpen(false);
    setZoomLevel(1);
  }, [project?.id]);

  const currentProjectIndex = project
    ? PROJECTS.findIndex((p) => p.id === project.id)
    : -1;

  const prevProject =
    currentProjectIndex >= 0
      ? PROJECTS[(currentProjectIndex - 1 + PROJECTS.length) % PROJECTS.length]
      : null;

  const nextProject =
    currentProjectIndex >= 0
      ? PROJECTS[(currentProjectIndex + 1) % PROJECTS.length]
      : null;

  const goToPrevProject = useCallback(() => {
    if (!prevProject || !onSelectProject) return;
    setSlideDirection(-1);
    onSelectProject(prevProject);
  }, [prevProject, onSelectProject]);

  const goToNextProject = useCallback(() => {
    if (!nextProject || !onSelectProject) return;
    setSlideDirection(1);
    onSelectProject(nextProject);
  }, [nextProject, onSelectProject]);

  // Keyboard Escape and arrows dismissal/navigation
  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isLightboxOpen) {
          setIsLightboxOpen(false);
          setZoomLevel(1);
        } else {
          onClose();
        }
      } else if (e.key === 'ArrowRight' && (activeTab === 'gallery' || isLightboxOpen)) {
        setActiveMediaIdx((prev) => (prev + 1) % project.gallery.length);
        setZoomLevel(1);
      } else if (e.key === 'ArrowLeft' && (activeTab === 'gallery' || isLightboxOpen)) {
        setActiveMediaIdx((prev) => (prev - 1 + project.gallery.length) % project.gallery.length);
        setZoomLevel(1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, isLightboxOpen, project, activeTab]);

  if (!project) return null;

  const activeMedia = project.gallery[activeMediaIdx] || project.gallery[0];
  const displayUrl =
    isLightboxOpen && activeMedia?.master8kUrl
      ? activeMedia.master8kUrl
      : activeMedia?.url || project.heroImage;

  // Touch Gesture Handlers for Mobile & Tablet Project Switching
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (isLightboxOpen || e.touches.length !== 1) return;
    const target = e.target as HTMLElement | null;
    // Ignore touch gestures that originate inside BeforeAfterSlider or horizontal scrollers
    const isInteractiveChild = Boolean(
      target?.closest('[data-no-project-swipe="true"]') ||
        target?.closest('[role="tablist"]')
    );
    const touch = e.touches[0];
    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now(),
      ignore: isInteractiveChild,
    };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!touchStartRef.current || touchStartRef.current.ignore || isLightboxOpen) {
      touchStartRef.current = null;
      return;
    }

    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;
    const elapsed = Date.now() - touchStartRef.current.time;
    touchStartRef.current = null;

    // Require clear horizontal swipe (min 60px, horizontal > 1.4x vertical, under 650ms)
    const isHorizontalSwipe =
      Math.abs(deltaX) >= 60 &&
      Math.abs(deltaX) > Math.abs(deltaY) * 1.4 &&
      elapsed <= 650;

    if (!isHorizontalSwipe) return;

    if (deltaX < 0) {
      goToNextProject();
    } else {
      goToPrevProject();
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/55 backdrop-blur-md overflow-y-auto animate-fade-in font-sans cursor-pointer print:hidden"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative w-full max-w-5xl my-auto ios-glass-modal rounded-xl overflow-hidden flex flex-col max-h-[92vh] cursor-default touch-pan-y"
      >
        
        {/* Top Sticky Header with Previous/Next Project Navigation */}
        <div className="sticky top-0 z-20 ios-glass px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3 border-b border-brand-stone/80">
          <div className="flex items-center gap-2 text-xs min-w-0">
            <span className="font-semibold text-brand-ink tracking-wider uppercase truncate">
              {project.category}
            </span>
            <span aria-hidden="true" className="text-brand-muted">·</span>
            <span className="font-medium text-brand-muted truncate">
              {project.location}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {onSelectProject && prevProject && nextProject && (
              <div className="flex items-center bg-white rounded-md border border-brand-stone p-0.5">
                <button
                  type="button"
                  onClick={goToPrevProject}
                  className="px-2.5 py-1 text-xs font-medium text-brand-muted hover:text-brand-ink hover:bg-brand-paper rounded transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  title={`Obra anterior: ${prevProject.title}`}
                  aria-label={`Obra anterior: ${prevProject.title}`}
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Anterior</span>
                </button>
                <span aria-hidden="true" className="h-3.5 w-px bg-brand-stone" />
                <button
                  type="button"
                  onClick={goToNextProject}
                  className="px-2.5 py-1 text-xs font-medium text-brand-muted hover:text-brand-ink hover:bg-brand-paper rounded transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  title={`Siguiente obra: ${nextProject.title}`}
                  aria-label={`Siguiente obra: ${nextProject.title}`}
                >
                  <span className="hidden md:inline">Siguiente</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <button
              onClick={onClose}
              className="p-1.5 text-brand-muted hover:text-brand-ink hover:bg-brand-paper rounded-md transition-colors cursor-pointer"
              aria-label="Cerrar ficha"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Animated Project Body (Slides smoothly on swipe / prev-next switch) */}
        <AnimatePresence mode="wait" initial={false} custom={slideDirection}>
          <motion.div
            key={project.id}
            custom={slideDirection}
            initial={{ opacity: 0, x: slideDirection * 36 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: slideDirection * -36 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="p-6 sm:p-10 overflow-y-auto space-y-6"
          >
            {/* Main Title & Slogan */}
            <div className="space-y-2 border-b border-brand-stone pb-5">
              <h2 className="font-editorial text-4xl font-normal tracking-tight text-brand-ink sm:text-6xl">
                {project.title}
              </h2>
              <p className="text-base sm:text-lg text-brand-muted font-normal">
                {project.subtitle}
              </p>
            </div>

            {/* Technical Spec Sheet Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 py-4 border-b border-brand-stone text-xs">
              <div>
                <div className="text-brand-muted mb-1">Ubicación</div>
                <div className="font-semibold text-brand-ink flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-brand-copper shrink-0" />
                  <span>{project.location}</span>
                </div>
              </div>

              <div>
                <div className="text-brand-muted mb-1">Área Construida</div>
                <div className="font-mono tabular-nums font-semibold text-brand-ink">
                  {project.area}
                </div>
              </div>

              {project.parcelArea && (
                <div>
                  <div className="text-brand-muted mb-1">Parcela</div>
                  <div className="font-mono tabular-nums font-semibold text-brand-ink">
                    {project.parcelArea}
                  </div>
                </div>
              )}

              <div>
                <div className="text-brand-muted mb-1">Estatus de Ejecución</div>
                <div className="font-semibold text-brand-ink">
                  {project.status}
                </div>
              </div>
            </div>

            {/* Clean 3-Tab Navigation Bar */}
            <div
              role="tablist"
              aria-label="Secciones de la ficha técnica"
              className="flex items-center gap-2 border-b border-brand-stone pb-3 overflow-x-auto scrollbar-none"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'gallery'}
                onClick={() => setActiveTab('gallery')}
                className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'gallery'
                    ? 'bg-brand-ink text-white'
                    : 'bg-white border border-brand-stone text-brand-muted hover:text-brand-ink'
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Registro Fotográfico</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'memoria'}
                onClick={() => setActiveTab('memoria')}
                className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'memoria'
                    ? 'bg-brand-ink text-white'
                    : 'bg-white border border-brand-stone text-brand-muted hover:text-brand-ink'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Memoria & Ingeniería</span>
              </button>

              {project.detailedMaterials && project.detailedMaterials.length > 0 && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'materials'}
                  onClick={() => setActiveTab('materials')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'materials'
                      ? 'bg-brand-ink text-white'
                      : 'bg-white border border-brand-stone text-brand-muted hover:text-brand-ink'
                  }`}
                >
                  <Boxes className="w-3.5 h-3.5" />
                  <span>Materialidad Noble</span>
                </button>
              )}
            </div>

            {/* TAB 1: Media Gallery / Photography Viewer */}
            {activeTab === 'gallery' && (
              <div className="space-y-4">
                {activeMedia && (
                  <div className="space-y-2">
                    {activeMedia.type === 'antes_despues' ? (
                      <div data-no-project-swipe="true">
                        <BeforeAfterSlider
                          beforeImage={activeMedia.beforeUrl || activeMedia.url}
                          afterImage={activeMedia.afterUrl || activeMedia.url}
                          caption={activeMedia.caption}
                        />
                      </div>
                    ) : (
                      <div
                        onClick={() => setIsLightboxOpen(true)}
                        className="relative aspect-[16/9] rounded-xl bg-slate-900 overflow-hidden border border-brand-stone group cursor-zoom-in"
                        title="Haz clic para ampliar a pantalla completa"
                      >
                        <img
                          src={activeMedia.url}
                          alt={activeMedia.caption}
                          referrerPolicy="no-referrer"
                          style={{ imageRendering: '-webkit-optimize-contrast' }}
                          className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-102"
                          onError={(e) => handleImageError(e, project.heroImage)}
                        />

                        <div className="absolute top-3 inset-x-3 flex items-center justify-between pointer-events-none">
                          <span className="px-3 py-1 bg-black/60 backdrop-blur-md rounded-md text-white text-[11px] font-mono tabular-nums font-medium pointer-events-auto">
                            Vista {activeMediaIdx + 1} / {project.gallery.length}
                          </span>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setIsLightboxOpen(true);
                            }}
                            className="px-3.5 py-1.5 bg-black/65 hover:bg-black/85 backdrop-blur-md rounded-md text-white text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer pointer-events-auto border border-white/20"
                          >
                            <Maximize2 className="w-3.5 h-3.5 text-white" />
                            <span>Pantalla Completa</span>
                          </button>
                        </div>

                        <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/85 via-black/45 to-transparent text-white text-xs flex items-end justify-between gap-4">
                          <p className="line-clamp-2 max-w-2xl font-medium">{activeMedia.caption}</p>
                          <span className="text-[10px] text-white/75 font-mono shrink-0 hidden sm:inline">
                            Ampliar vista
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Gallery Thumbnails Strip */}
                {project.gallery.length > 1 && (
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 pt-2">
                    {project.gallery.map((media, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveMediaIdx(idx)}
                        className={`relative aspect-[16/10] rounded-lg overflow-hidden transition-all border cursor-pointer group ${
                          activeMediaIdx === idx
                            ? 'border-brand-ink ring-2 ring-brand-ink opacity-100'
                            : 'border-brand-stone opacity-65 hover:opacity-100 hover:border-brand-ink/50'
                        }`}
                      >
                        <img
                          src={media.url}
                          alt={media.caption}
                          referrerPolicy="no-referrer"
                          style={{ imageRendering: '-webkit-optimize-contrast' }}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          onError={(e) => handleImageError(e, project.heroImage)}
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: Memoria Descriptiva & Ingeniería */}
            {activeTab === 'memoria' && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 py-2">
                <div className="md:col-span-7 space-y-4">
                  <div className="text-xs font-semibold text-brand-muted tracking-wider uppercase flex items-center gap-2">
                    <Compass className="w-3.5 h-3.5 text-brand-copper" />
                    <span>CONCEPTO & MEMORIA DESCRIPTIVA</span>
                  </div>
                  <h3 className="font-editorial text-3xl font-normal tracking-tight text-brand-ink sm:text-4xl">
                    Arquitectura pensada desde la materia y el lugar.
                  </h3>
                  <p className="text-sm sm:text-base text-brand-muted leading-relaxed font-normal">
                    {project.memoria}
                  </p>

                  {project.engineeringChallenge && (
                    <div className="mt-6 pt-5 border-t border-brand-stone space-y-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-brand-ink tracking-wider uppercase">
                        <HardHat className="w-4 h-4 text-brand-copper" />
                        <span>Reto de Ingeniería & Solución Estructural</span>
                      </div>
                      <p className="text-xs sm:text-sm text-brand-muted leading-relaxed font-normal">
                        {project.engineeringChallenge}
                      </p>
                    </div>
                  )}
                </div>

                <div className="md:col-span-5 bg-white p-6 rounded-xl border border-brand-stone self-start">
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-brand-ink">
                      Alcance & Especificaciones Clave
                    </h4>
                    <ul className="space-y-2.5 text-xs text-brand-muted">
                      {project.keyFeatures.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-brand-copper shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: Materialidad Noble & Especificación Técnica */}
            {activeTab === 'materials' && project.detailedMaterials && (
              <div className="space-y-5 py-2">
                <div>
                  <h4 className="font-editorial text-2xl sm:text-3xl font-normal text-brand-ink tracking-tight">
                    Materialidad & Especificación Técnica
                  </h4>
                  <p className="text-xs text-brand-muted mt-0.5">
                    Catálogo de materiales nobles, ensayos y métodos constructivos aplicados en la obra.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {project.detailedMaterials.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-5 bg-white rounded-xl border border-brand-stone space-y-3 hover:border-brand-ink/30 transition-all"
                    >
                      <h5 className="font-editorial text-xl font-normal text-brand-ink border-b border-brand-stone/70 pb-2">
                        {item.name}
                      </h5>

                      <div className="space-y-1 text-xs">
                        <div className="text-brand-ink font-mono text-[11px] leading-relaxed">
                          {item.spec}
                        </div>
                      </div>

                      <div className="space-y-1 text-xs pt-2 border-t border-brand-stone/60">
                        <div className="text-brand-muted text-[11px] leading-relaxed">
                          <span className="font-semibold text-brand-ink">Aplicación: </span>
                          {item.application}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Modal Footer Actions + Touch Swipe Hint */}
        <div className="p-4 sm:p-6 bg-brand-paper border-t border-brand-stone flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-xs text-brand-muted">
            <span className="hidden sm:inline">GARAM CONSTRUCTORES · PORTAFOLIO 2026</span>
            {onSelectProject && prevProject && nextProject && (
              <span className="sm:hidden text-[11px] text-brand-muted">
                Desliza horizontalmente para cambiar de obra
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            {onSelectProject && nextProject && (
              <button
                type="button"
                onClick={goToNextProject}
                className="px-4 py-2.5 text-xs font-semibold rounded-md border border-brand-stone bg-white text-brand-ink hover:bg-brand-paper transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <span>Siguiente: {nextProject.title}</span>
                <ChevronRight className="w-3.5 h-3.5 text-brand-copper" />
              </button>
            )}

            <button
              onClick={onClose}
              className="px-6 py-2.5 text-xs font-semibold rounded-md bg-brand-ink text-white hover:bg-brand-ink/90 transition-all cursor-pointer whitespace-nowrap"
            >
              Cerrar Ficha
            </button>
          </div>
        </div>

      </div>

      {/* Full-Screen 8K Ultra-HD Master Lightbox Overlay */}
      {isLightboxOpen && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            setIsLightboxOpen(false);
            setZoomLevel(1);
          }}
          className="fixed inset-0 z-60 bg-black/95 backdrop-blur-2xl flex flex-col justify-between p-3 sm:p-6 select-none animate-fade-in cursor-default"
        >
          {/* Lightbox Top Control Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between gap-4 p-3 bg-white/10 backdrop-blur-md rounded-xl border border-white/15 text-white z-20 shrink-0"
          >
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold tracking-wider text-brand-copper-light flex items-center gap-1.5 uppercase">
                <Layers className="w-3.5 h-3.5" />
                <span>Visor de Alta Resolución</span>
              </span>
              <span aria-hidden="true" className="text-white/30 hidden sm:inline">·</span>
              <span className="text-xs font-medium text-white/90 hidden sm:inline font-mono tabular-nums">
                {project.title} · Vista {activeMediaIdx + 1}/{project.gallery.length}
              </span>
              {activeMedia?.resolution && (
                <span className="text-brand-copper-light text-[11px] font-mono tabular-nums hidden md:inline">
                  ({activeMedia.resolution})
                </span>
              )}
            </div>

            {/* Zoom & Action Controls */}
            <div className="flex items-center gap-2">
              <div className="flex items-center bg-black/40 rounded-full p-1 border border-white/10">
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.max(0.75, +(z - 0.25).toFixed(2)))}
                  className="p-1.5 hover:bg-white/20 rounded-full transition-colors text-white/80 hover:text-white cursor-pointer"
                  title="Reducir zoom"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-[11px] font-mono px-2 text-white/90 min-w-12 text-center">
                  {Math.round(zoomLevel * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.min(3, +(z + 0.25).toFixed(2)))}
                  className="p-1.5 hover:bg-white/20 rounded-full transition-colors text-white/80 hover:text-white cursor-pointer"
                  title="Aumentar zoom 8K"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomLevel(1)}
                  className="p-1.5 hover:bg-white/20 rounded-full transition-colors text-white/80 hover:text-white cursor-pointer ml-1"
                  title="Restablecer tamaño (100%)"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsLightboxOpen(false);
                  setZoomLevel(1);
                }}
                className="p-2 bg-white/15 hover:bg-white/30 rounded-full text-white transition-colors cursor-pointer ml-2"
                aria-label="Cerrar visor"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Central Image Viewport with Pan/Zoom and Navigation */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex-1 flex items-center justify-center overflow-hidden my-3"
          >
            {project.gallery.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  setActiveMediaIdx((prev) => (prev - 1 + project.gallery.length) % project.gallery.length);
                  setZoomLevel(1);
                }}
                className="absolute left-2 sm:left-4 z-30 p-3 rounded-full bg-black/60 hover:bg-black/90 text-white backdrop-blur-md border border-white/20 transition-all hover:scale-110 cursor-pointer shadow-xl"
                aria-label="Foto anterior"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            <div className="w-full h-full flex items-center justify-center overflow-auto p-2">
              <img
                src={displayUrl}
                alt={activeMedia?.caption}
                referrerPolicy="no-referrer"
                style={{
                  transform: `scale(${zoomLevel})`,
                  transformOrigin: 'center center',
                  transition: 'transform 0.18s ease-out',
                  imageRendering: '-webkit-optimize-contrast',
                  maxHeight: '82vh',
                }}
                className="max-w-full object-contain rounded-xl shadow-2xl pointer-events-auto transition-transform"
                onError={(e) => handleImageError(e, project.heroImage)}
              />
            </div>

            {project.gallery.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  setActiveMediaIdx((prev) => (prev + 1) % project.gallery.length);
                  setZoomLevel(1);
                }}
                className="absolute right-2 sm:right-4 z-30 p-3 rounded-full bg-black/60 hover:bg-black/90 text-white backdrop-blur-md border border-white/20 transition-all hover:scale-110 cursor-pointer shadow-xl"
                aria-label="Siguiente foto"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>

          {/* Lightbox Bottom Info & Thumbnails Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="p-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/15 text-white z-20 shrink-0 space-y-3"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <p className="text-xs sm:text-sm font-medium text-white/95">
                {activeMedia?.caption}
              </p>
              <div className="text-[11px] font-mono text-white/60 flex items-center gap-2">
                <span>{project.location}</span>
                <span>·</span>
                <span className="text-brand-copper-light font-bold">GARAM 8K MASTER ARCHIVE</span>
              </div>
            </div>

            {project.gallery.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pt-1 pb-1">
                {project.gallery.map((media, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setActiveMediaIdx(idx);
                      setZoomLevel(1);
                    }}
                    className={`relative w-16 h-11 sm:w-20 sm:h-13 rounded-lg overflow-hidden border shrink-0 transition-all cursor-pointer ${
                      activeMediaIdx === idx
                        ? 'border-amber-400 ring-2 ring-amber-400 scale-105 opacity-100'
                        : 'border-white/20 opacity-50 hover:opacity-90'
                    }`}
                  >
                    <img
                      src={media.url}
                      alt={media.caption}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
