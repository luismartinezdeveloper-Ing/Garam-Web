import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { deriveCatalogPictureSources } from '../src/components/ResponsivePicture';
import { PROJECTS } from '../src/data/portfolioData';

describe('ResponsivePicture source derivation & asset integrity', () => {
  test('derives AVIF and WebP responsive srcSets for standard /obras/ catalog assets', () => {
    const sources = deriveCatalogPictureSources('/obras/p04-comercial.webp');
    assert.deepEqual(sources, {
      avifSrcSet: '/obras/p04-comercial-960.avif 960w, /obras/p04-comercial.avif 1920w',
      webpSrcSet: '/obras/p04-comercial-960.webp 960w, /obras/p04-comercial.webp 1920w',
    });

    const nested = deriveCatalogPictureSources('/obras/casa-am/fachada-principal.webp');
    assert.deepEqual(nested, {
      avifSrcSet:
        '/obras/casa-am/fachada-principal-960.avif 960w, /obras/casa-am/fachada-principal.avif 1920w',
      webpSrcSet:
        '/obras/casa-am/fachada-principal-960.webp 960w, /obras/casa-am/fachada-principal.webp 1920w',
    });
  });

  test('ignores 8K masters, -960 variants, external URLs, and non-webp files', () => {
    assert.deepEqual(deriveCatalogPictureSources('/obras/casa-33-fachada-8k.webp'), {});
    assert.deepEqual(deriveCatalogPictureSources('/obras/p04-comercial-960.webp'), {});
    assert.deepEqual(deriveCatalogPictureSources('https://cdn.example.com/render.webp'), {});
    assert.deepEqual(deriveCatalogPictureSources('/obras/render.jpg'), {});
  });

  test('respects explicit avif/webp source overrides', () => {
    const explicit = deriveCatalogPictureSources(
      '/obras/custom.jpg',
      '/obras/custom.avif',
      '/obras/custom.webp'
    );
    assert.deepEqual(explicit, {
      avifSrcSet: '/obras/custom.avif',
      webpSrcSet: '/obras/custom.webp',
    });
  });

  test('every derived AVIF and WebP srcSet candidate across all PROJECTS exists as a non-empty file in public/', () => {
    const urls = new Set<string>();
    for (const p of PROJECTS) {
      urls.add(p.heroImage);
      for (const m of p.gallery) {
        urls.add(m.url);
        if (m.beforeUrl) urls.add(m.beforeUrl);
        if (m.afterUrl) urls.add(m.afterUrl);
      }
    }

    for (const url of urls) {
      const derived = deriveCatalogPictureSources(url);
      if (!derived.avifSrcSet || !derived.webpSrcSet) continue;

      const candidates = [...derived.avifSrcSet.split(','), ...derived.webpSrcSet.split(',')].map(
        (entry) => entry.trim().split(/\s+/)[0]
      );

      for (const rel of candidates) {
        const diskPath = path.join(process.cwd(), 'public', rel.replace(/^\/+/, ''));
        assert.ok(fs.existsSync(diskPath), `Missing responsive variant on disk: ${rel}`);
        assert.ok(fs.statSync(diskPath).size > 0, `Empty responsive variant on disk: ${rel}`);
      }
    }
  });
});
