import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { PROJECTS } from '../src/data/portfolioData';
import {
  normalizeCatalogCacheKey,
  extractProjectImageUrls,
  getOfflineLibrarySnapshot,
} from '../src/utils/offlineImageCache';

describe('offlineImageCache utility', () => {
  test('normalizeCatalogCacheKey trims whitespace and extracts /obras/ path from full URLs', () => {
    assert.equal(normalizeCatalogCacheKey('  /obras/casa-33-garam.webp  '), '/obras/casa-33-garam.webp');
    assert.equal(
      normalizeCatalogCacheKey('https://garam.example.com/obras/portfolio/p04-comercial.avif'),
      '/obras/portfolio/p04-comercial.avif'
    );
    assert.equal(normalizeCatalogCacheKey(''), '');
  });

  test('extractProjectImageUrls deduplicates heroImage, gallery urls, and comparison images', () => {
    const sample = {
      ...PROJECTS[0],
      heroImage: '/obras/hero.webp',
      gallery: [
        { type: 'obra' as const, url: '/obras/hero.webp', caption: 'Hero dup' },
        {
          type: 'antes_despues' as const,
          url: '/obras/after.webp',
          beforeUrl: '/obras/before.webp',
          afterUrl: '/obras/after.webp',
          caption: 'Comparison',
        },
        { type: 'obra' as const, url: 'data:image/svg+xml;utf8,<svg/>', caption: 'Inline ignored' },
      ],
    };

    assert.deepEqual(extractProjectImageUrls(sample), [
      '/obras/hero.webp',
      '/obras/after.webp',
      '/obras/before.webp',
    ]);
  });

  test('getOfflineLibrarySnapshot degrades safely when IndexedDB is unavailable', async () => {
    const snapshot = await getOfflineLibrarySnapshot(PROJECTS);
    assert.deepEqual(snapshot, {
      visitedProjects: [],
      cachedOnlyProjects: [],
      totalCachedImages: 0,
      totalBytes: 0,
    });
  });
});
