import React, { useState, useMemo, useRef } from 'react';
import { PROJECTS } from '../data/portfolioData';
import { Project } from '../types/portfolio';
import { handleImageError } from '../utils/imageFallback';
import {
  Search,
  ArrowUpRight,
  Maximize2,
  X,
  LayoutGrid,
  List,
  MapPin,
} from 'lucide-react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from 'framer-motion';
import { FadeIn } from './MotionReveal';

interface ParallaxProjectImageProps {
  src: string;
  alt: string;
  fallbackSrc?: string;
  loading?: 'eager' | 'lazy';
  intensity?: number;
  containerClassName?: string;
  children?: React.ReactNode;
}

const ParallaxProjectImage: React.FC<ParallaxProjectImageProps> = ({
  src,
  alt,
  fallbackSrc,
  loading = 'lazy',
  intensity = 9,
  containerClassName = '',
  children,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const rawY = useTransform(
    scrollYProgress,
    [0, 1],
    shouldReduceMotion ? ['0%', '0%'] : [`-${intensity}%`, `${intensity}%`]
  );

  const smoothY = useSpring(rawY, {
    stiffness: 110,
    damping: 28,
    mass: 0.25,
  });

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden bg-slate-900 ${containerClassName}`}
    >
      <motion.div
        style={{
          y: smoothY,
          scale: shouldReduceMotion ? 1 : 1 + (intensity * 2.1) / 100,
        }}
        className="w-full h-full will-change-transform"
      >
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          style={{ imageRendering: '-webkit-optimize-contrast' }}
          className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
          loading={loading}
          onError={(e) => handleImageError(e, fallbackSrc || src)}
        />
      </motion.div>
      {children}
    </div>
  );
};

interface ProjectsCatalogProps {
  onSelectProject: (project: Project) => void;
}

export const ProjectsCatalog: React.FC<ProjectsCatalogProps> = ({
  onSelectProject,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'grid' | 'index'>('grid');
  const [hoveredProjectId, setHoveredProjectId] = useState<string | null>(null);

  const shouldReduceMotion = useReducedMotion();

  const editorialEase: [number, number, number, number] = [0.16, 1, 0.3, 1];

  const cardRestShadow =
    '0 4px 18px -6px rgba(13, 21, 39, 0.06), 0 2px 6px -2px rgba(139, 94, 60, 0.04)';
  const cardHoverShadow =
    '0 22px 45px -12px rgba(13, 21, 39, 0.20), 0 8px 22px -6px rgba(139, 94, 60, 0.15)';

  const fadeInUpCardVariants = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 34,
      scale: 1,
      boxShadow: cardRestShadow,
    },
    visible: (staggerIndex: number = 0) => ({
      opacity: 1,
      y: 0,
      scale: 1,
      boxShadow: cardRestShadow,
      transition: {
        opacity: {
          duration: shouldReduceMotion ? 0.01 : 0.72,
          delay: shouldReduceMotion ? 0 : staggerIndex * 0.11,
          ease: editorialEase,
        },
        y: {
          duration: shouldReduceMotion ? 0.01 : 0.72,
          delay: shouldReduceMotion ? 0 : staggerIndex * 0.11,
          ease: editorialEase,
        },
        scale: {
          duration: 0.38,
          ease: editorialEase,
        },
        boxShadow: {
          duration: 0.38,
          ease: editorialEase,
        },
      },
    }),
  };

  const categories: string[] = [
    'Todos',
    'Residencial',
    'Comercial',
    'Corporativo',
    'Salud / Especializada',
    'Urbanismo',
  ];

  const filteredProjects = useMemo(() => {
    return PROJECTS.filter((p) => {
      const matchesCategory =
        selectedCategory === 'Todos' || p.category === selectedCategory;
      const matchesSearch =
        searchQuery.trim() === '' ||
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.slogan.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const activePreviewProject = useMemo(() => {
    if (filteredProjects.length === 0) return null;
    if (hoveredProjectId) {
      const found = filteredProjects.find((p) => p.id === hoveredProjectId);
      if (found) return found;
    }
    return filteredProjects[0];
  }, [filteredProjects, hoveredProjectId]);

  return (
    <section id="obras" className="py-16 sm:py-24 bg-brand-paper border-b border-brand-stone font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Section Header + Single-Row Filter & View Mode Bar */}
        <FadeIn direction="up" distance={24}>
          <div className="space-y-6 border-b border-brand-stone pb-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <div className="text-xs font-semibold text-brand-muted tracking-widest uppercase">
                  PORTAFOLIO DE OBRAS
                </div>
                <h2 className="font-editorial text-4xl font-normal leading-tight tracking-tight text-brand-ink text-balance sm:text-5xl">
                  Arquitectura construida.
                </h2>
              </div>

              {/* Search Input + View Mode Switcher */}
              <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                <div className="relative flex-1 md:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-brand-muted/80" />
                  <input
                    type="search"
                    aria-label="Buscar obras por nombre o ubicación"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar obra o ubicación..."
                    className="w-full pl-9 pr-8 py-2 bg-white rounded-md border border-brand-stone text-xs text-brand-ink placeholder:text-brand-muted/80 focus:outline-none focus:border-brand-ink transition-all"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-brand-muted hover:text-brand-ink p-0.5 cursor-pointer"
                      aria-label="Limpiar búsqueda"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Dual View Toggle: Cuadrícula vs Índice */}
                <div
                  role="group"
                  aria-label="Cambiar modo de visualización del catálogo"
                  className="flex items-center p-1 bg-white rounded-md border border-brand-stone shrink-0"
                >
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    aria-pressed={viewMode === 'grid'}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      viewMode === 'grid'
                        ? 'bg-brand-ink text-white'
                        : 'text-brand-muted hover:text-brand-ink'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>Cuadrícula</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('index')}
                    aria-pressed={viewMode === 'index'}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      viewMode === 'index'
                        ? 'bg-brand-ink text-white'
                        : 'text-brand-muted hover:text-brand-ink'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    <span>Índice</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Single-Row Category Tabs */}
            <div
              role="group"
              aria-label="Filtrar por categoría"
              className="flex items-center gap-1.5 overflow-x-auto scrollbar-none"
            >
              {categories.map((cat) => {
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    aria-pressed={isActive}
                    className={`relative px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer z-10 ${
                      isActive ? 'text-white' : 'text-brand-muted hover:text-brand-ink'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeCategoryIndicator"
                        className="absolute inset-0 bg-brand-ink rounded-md -z-10"
                        transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                      />
                    )}
                    <span>{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </FadeIn>

        {/* Dynamic Portfolio Content */}
        <AnimatePresence mode="wait">
          {filteredProjects.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="p-12 text-center bg-white rounded-xl border border-brand-stone space-y-4"
            >
              <p className="text-sm text-brand-muted">
                No se encontraron obras con ese criterio.
              </p>
              <button
                onClick={() => {
                  setSelectedCategory('Todos');
                  setSearchQuery('');
                }}
                className="px-4 py-2 rounded-md bg-brand-ink text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Ver todas las obras
              </button>
            </motion.div>
          ) : viewMode === 'grid' ? (
            <motion.div
              key={`grid-${selectedCategory}-${searchQuery}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="space-y-8"
            >
              {/* Featured Project with Fade-In-Up Scroll Reveal & Editorial Parallax */}
              {filteredProjects.length > 0 && (() => {
                const flagship = filteredProjects[0];

                return (
                  <motion.article
                    key={flagship.id}
                    custom={0}
                    variants={fadeInUpCardVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.14, margin: '0px 0px -45px 0px' }}
                    whileHover={
                      shouldReduceMotion
                        ? undefined
                        : {
                            scale: 1.02,
                            boxShadow: cardHoverShadow,
                            transition: { duration: 0.38, ease: editorialEase },
                          }
                    }
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.995 }}
                    onClick={() => onSelectProject(flagship)}
                    className="group bg-white rounded-xl border border-brand-stone overflow-hidden hover:border-brand-ink/30 transition-colors duration-300 cursor-pointer will-change-transform"
                  >
                    <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                      
                      {/* Left: Uninterrupted Main Photograph with Smooth Parallax */}
                      <ParallaxProjectImage
                        src={flagship.heroImage}
                        alt={flagship.title}
                        fallbackSrc={flagship.heroImage}
                        loading="eager"
                        intensity={10}
                        containerClassName="lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:min-h-[420px]"
                      >
                        <div className="absolute inset-0 bg-brand-ink/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center pointer-events-none">
                          <div className="px-4 py-2 bg-white text-brand-ink text-xs font-semibold rounded-md shadow-lg flex items-center gap-2">
                            <Maximize2 className="w-3.5 h-3.5" />
                            <span>Abrir Ficha y Galería</span>
                          </div>
                        </div>
                      </ParallaxProjectImage>

                      {/* Right: Concise Editorial Overview */}
                      <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-between space-y-6">
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-brand-muted">
                            <span className="font-medium text-brand-ink">{flagship.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{flagship.location}</span>
                          </div>

                          <h3 className="font-editorial text-3xl sm:text-5xl font-normal tracking-tight text-brand-ink group-hover:text-brand-copper transition-colors">
                            {flagship.title}
                          </h3>

                          <p className="text-sm text-brand-muted leading-relaxed line-clamp-3">
                            {flagship.slogan}
                          </p>
                        </div>

                        <div className="pt-4 border-t border-brand-stone flex items-center justify-between text-xs">
                          <div className="font-mono tabular-nums text-brand-ink font-semibold">
                            {flagship.area}
                          </div>
                          <span className="font-semibold text-brand-ink group-hover:text-brand-copper transition-colors flex items-center gap-1">
                            <span>Ver Ficha Técnica</span>
                            <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </span>
                        </div>
                      </div>

                    </div>
                  </motion.article>
                );
              })()}

              {/* Secondary Projects Grid with Sequential Fade-In-Up Scroll Stagger & Parallax */}
              {filteredProjects.length > 1 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                  {filteredProjects.slice(1).map((project, idx) => (
                    <motion.article
                      key={project.id}
                      custom={idx % 3}
                      variants={fadeInUpCardVariants}
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true, amount: 0.14, margin: '0px 0px -45px 0px' }}
                      whileHover={
                        shouldReduceMotion
                          ? undefined
                          : {
                              scale: 1.02,
                              boxShadow: cardHoverShadow,
                              transition: { duration: 0.38, ease: editorialEase },
                            }
                      }
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.995 }}
                      className="group bg-white rounded-xl border border-brand-stone hover:border-brand-ink/30 overflow-hidden flex flex-col justify-between h-full cursor-pointer transition-colors duration-300 will-change-transform"
                      onClick={() => onSelectProject(project)}
                    >
                      <div>
                        {/* Clean Photography with Smooth Parallax */}
                        <ParallaxProjectImage
                          src={project.heroImage}
                          alt={project.title}
                          fallbackSrc={project.heroImage}
                          loading="lazy"
                          intensity={8}
                          containerClassName="aspect-[16/10]"
                        >
                          <div className="absolute inset-0 bg-brand-ink/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center pointer-events-none">
                            <div className="px-3.5 py-1.5 bg-white text-brand-ink text-xs font-semibold rounded-md shadow-lg flex items-center gap-1.5">
                              <Maximize2 className="w-3.5 h-3.5" />
                              <span>Ver Obra</span>
                            </div>
                          </div>
                        </ParallaxProjectImage>

                        {/* Minimalist Editorial Card Copy */}
                        <div className="p-6 space-y-2.5">
                          <div className="flex flex-wrap items-center gap-1.5 text-xs text-brand-muted">
                            <span className="font-medium text-brand-ink">{project.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{project.location}</span>
                          </div>

                          <h3 className="font-editorial text-2xl sm:text-3xl font-normal tracking-tight text-brand-ink group-hover:text-brand-copper transition-colors">
                            {project.title}
                          </h3>

                          <p className="text-xs sm:text-sm text-brand-muted line-clamp-2 leading-relaxed">
                            {project.slogan}
                          </p>
                        </div>
                      </div>

                      <div className="px-6 pb-5 pt-3 border-t border-brand-stone/70 flex items-center justify-between text-xs">
                        <span className="font-mono tabular-nums text-brand-muted">
                          {project.area}
                        </span>
                        <span className="font-semibold text-brand-ink group-hover:text-brand-copper transition-colors flex items-center gap-1">
                          <span>Explorar</span>
                          <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>
                      </div>
                    </motion.article>
                  ))}
                </div>
              )}
            </motion.div>
          ) : (
            /* Mode B: Monographic Architectural Index List + Live Hover Photography Preview */
            <motion.div
              key={`index-${selectedCategory}-${searchQuery}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              {/* Left: Architectural Index Table */}
              <div className="lg:col-span-7 bg-white rounded-xl border border-brand-stone overflow-hidden divide-y divide-brand-stone">
                <div className="hidden sm:grid sm:grid-cols-12 gap-4 px-6 py-3 bg-brand-paper/60 text-[11px] font-semibold uppercase tracking-wider text-brand-muted">
                  <div className="col-span-5">Obra</div>
                  <div className="col-span-3">Tipología</div>
                  <div className="col-span-2">Ubicación</div>
                  <div className="col-span-2 text-right">Superficie</div>
                </div>

                {filteredProjects.map((project, idx) => {
                  const isHovered = activePreviewProject?.id === project.id;
                  return (
                    <motion.button
                      key={project.id}
                      type="button"
                      initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2, margin: '0px 0px -25px 0px' }}
                      transition={{
                        duration: shouldReduceMotion ? 0.01 : 0.55,
                        delay: shouldReduceMotion ? 0 : Math.min(idx * 0.05, 0.35),
                        ease: editorialEase,
                      }}
                      onMouseEnter={() => setHoveredProjectId(project.id)}
                      onFocus={() => setHoveredProjectId(project.id)}
                      onClick={() => onSelectProject(project)}
                      className={`w-full text-left px-6 py-4 sm:py-5 transition-colors flex flex-col sm:grid sm:grid-cols-12 gap-2 sm:gap-4 items-start sm:items-center cursor-pointer group ${
                        isHovered ? 'bg-brand-paper/75' : 'bg-white hover:bg-brand-paper/50'
                      }`}
                    >
                      <div className="sm:col-span-5 flex items-center gap-3">
                        <span
                          className={`font-editorial text-2xl font-normal tracking-tight transition-colors ${
                            isHovered ? 'text-brand-copper' : 'text-brand-ink group-hover:text-brand-copper'
                          }`}
                        >
                          {project.title}
                        </span>
                      </div>

                      <div className="sm:col-span-3 text-xs text-brand-muted">
                        {project.category}
                      </div>

                      <div className="sm:col-span-2 text-xs text-brand-muted truncate">
                        {project.location}
                      </div>

                      <div className="sm:col-span-2 w-full sm:w-auto flex items-center justify-between sm:justify-end gap-2 text-xs font-mono tabular-nums text-brand-ink">
                        <span>{project.area}</span>
                        <ArrowUpRight
                          className={`w-3.5 h-3.5 transition-transform ${
                            isHovered
                              ? 'text-brand-copper translate-x-0.5 -translate-y-0.5'
                              : 'text-brand-muted'
                          }`}
                        />
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {/* Right: Sticky Live Architectural Preview Panel with Parallax */}
              {activePreviewProject && (
                <div className="lg:col-span-5 lg:sticky lg:top-28">
                  <motion.div
                    custom={1}
                    variants={fadeInUpCardVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.14 }}
                    whileHover={
                      shouldReduceMotion
                        ? undefined
                        : {
                            scale: 1.02,
                            boxShadow: cardHoverShadow,
                            transition: { duration: 0.38, ease: editorialEase },
                          }
                    }
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.995 }}
                    onClick={() => onSelectProject(activePreviewProject)}
                    className="bg-white rounded-xl border border-brand-stone overflow-hidden hover:border-brand-ink/30 transition-colors duration-300 cursor-pointer group will-change-transform"
                  >
                    <ParallaxProjectImage
                      key={activePreviewProject.id}
                      src={activePreviewProject.heroImage}
                      alt={activePreviewProject.title}
                      fallbackSrc={activePreviewProject.heroImage}
                      loading="eager"
                      intensity={7}
                      containerClassName="aspect-[16/10]"
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent pointer-events-none" />
                      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white text-xs">
                        <span className="flex items-center gap-1.5 font-medium">
                          <MapPin className="w-3.5 h-3.5 text-brand-copper-light" />
                          <span>{activePreviewProject.location}</span>
                        </span>
                        <span className="font-mono tabular-nums text-white/90">
                          {activePreviewProject.area}
                        </span>
                      </div>
                    </ParallaxProjectImage>

                    <div className="p-6 space-y-3">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-brand-copper">
                        {activePreviewProject.category} · {activePreviewProject.status}
                      </div>
                      <h3 className="font-editorial text-3xl font-normal text-brand-ink">
                        {activePreviewProject.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-brand-muted leading-relaxed line-clamp-3">
                        {activePreviewProject.slogan}
                      </p>
                      <div className="pt-3 border-t border-brand-stone flex items-center justify-between text-xs font-semibold text-brand-ink group-hover:text-brand-copper transition-colors">
                        <span>Abrir Ficha Técnica Tabulada</span>
                        <ArrowUpRight className="w-4 h-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </div>
                    </div>
                  </motion.div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </section>
  );
};
