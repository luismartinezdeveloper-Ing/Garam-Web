import React, { useEffect } from 'react';
import { Project } from '../types/portfolio';

interface SeoHeadManagerProps {
  activeProject: Project | null;
}

const DEFAULT_TITLE = 'GARAM Constructores | De la visión a la obra';
const DEFAULT_DESCRIPTION =
  'GARAM Constructores: promoción, gerencia y construcción de espacios residenciales, comerciales, corporativos y hospitalarios en Caracas y Galipán.';
const DEFAULT_IMAGE = '/og-image.jpg';

export const SeoHeadManager: React.FC<SeoHeadManagerProps> = ({ activeProject }) => {
  useEffect(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://garamconstructores.com';
    const currentUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://garamconstructores.com/';

    const title = activeProject
      ? `${activeProject.title} (${activeProject.location}) | GARAM Constructores`
      : DEFAULT_TITLE;

    const description = activeProject
      ? `${activeProject.title} en ${activeProject.location} (${activeProject.area}): ${activeProject.slogan}`
      : DEFAULT_DESCRIPTION;

    const image = activeProject
      ? activeProject.heroImage.startsWith('http')
        ? activeProject.heroImage
        : `${origin}${activeProject.heroImage}`
      : `${origin}${DEFAULT_IMAGE}`;

    document.title = title;

    const setMetaTag = (selector: string, attr: 'name' | 'property', key: string, content: string) => {
      let el = document.head.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMetaTag('meta[name="description"]', 'name', 'description', description);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', image);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', currentUrl);
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', image);

    // Canonical Link
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', currentUrl);

    // Dynamic Project JSON-LD Structured Data
    const scriptId = 'garam-dynamic-project-schema';
    let schemaScript = document.getElementById(scriptId) as HTMLScriptElement | null;

    if (activeProject) {
      if (!schemaScript) {
        schemaScript = document.createElement('script');
        schemaScript.id = scriptId;
        schemaScript.type = 'application/ld+json';
        document.head.appendChild(schemaScript);
      }
      const structuredData = {
        '@context': 'https://schema.org',
        '@type': 'CreativeWork',
        name: activeProject.title,
        headline: activeProject.subtitle,
        description: activeProject.memoria,
        image: image,
        locationCreated: {
          '@type': 'Place',
          name: activeProject.location,
        },
        creator: {
          '@type': 'GeneralContractor',
          name: 'GARAM Constructores',
        },
        keywords: activeProject.materials.join(', '),
      };
      schemaScript.textContent = JSON.stringify(structuredData);
    } else if (schemaScript) {
      schemaScript.remove();
    }
  }, [activeProject]);

  return null;
};
