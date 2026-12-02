import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { PROJECTS } from '../src/data/portfolioData';
import {
  getFeaturedProjectImageUrls,
  preloadFeaturedProjects,
  isImagePreloaded,
  resetPreloadCache,
} from '../src/utils/imagePreload';

describe('imagePreload utility', () => {
  beforeEach(() => {
    resetPreloadCache();
  });

  test('getFeaturedProjectImageUrls extracts primary featured images of the first three projects', () => {
    const urls = getFeaturedProjectImageUrls(PROJECTS, 3);
    assert.equal(urls.length, 3);
    assert.equal(urls[0], PROJECTS[0].heroImage);
    assert.equal(urls[1], PROJECTS[1].heroImage);
    assert.equal(urls[2], PROJECTS[2].heroImage);
  });

  test('getFeaturedProjectImageUrls deduplicates identical heroImages and ignores blank entries', () => {
    const sample = [
      { ...PROJECTS[0], heroImage: '/obras/a.webp' },
      { ...PROJECTS[1], heroImage: '   ' },
      { ...PROJECTS[2], heroImage: '/obras/a.webp' },
      { ...PROJECTS[3], heroImage: '/obras/b.webp' },
    ];
    const urls = getFeaturedProjectImageUrls(sample, 4);
    assert.deepEqual(urls, ['/obras/a.webp', '/obras/b.webp']);
  });

  test('preloadFeaturedProjects injects preload links, preloads & decodes images once', async () => {
    const appendedLinks: Array<Record<string, string>> = [];
    const createdImages: string[] = [];

    const originalWindow = (globalThis as Record<string, unknown>).window;
    const originalDocument = (globalThis as Record<string, unknown>).document;
    const originalImage = (globalThis as Record<string, unknown>).Image;

    class MockImage {
      decoding = '';
      referrerPolicy = '';
      fetchPriority = '';
      complete = false;
      naturalWidth = 0;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      private _src = '';

      get src() {
        return this._src;
      }

      set src(val: string) {
        this._src = val;
        createdImages.push(val);
        this.complete = true;
        this.naturalWidth = 1920;
        queueMicrotask(() => {
          this.onload?.();
        });
      }

      async decode() {
        return Promise.resolve();
      }
    }

    (globalThis as Record<string, unknown>).window = {};
    (globalThis as Record<string, unknown>).Image = MockImage;
    (globalThis as Record<string, unknown>).document = {
      head: {
        querySelectorAll: () =>
          appendedLinks.map((attrs) => ({
            getAttribute: (name: string) => attrs[name] ?? null,
          })),
        appendChild: (el: { rel: string; as: string; href: string; _attrs?: Record<string, string> }) => {
          appendedLinks.push({
            rel: el.rel,
            as: el.as,
            href: el.href,
            ...(el._attrs || {}),
          });
        },
      },
      createElement: () => {
        const attrs: Record<string, string> = {};
        return {
          rel: '',
          as: '',
          href: '',
          _attrs: attrs,
          setAttribute: (k: string, v: string) => {
            attrs[k] = v;
          },
        };
      },
    };

    try {
      const firstRun = await preloadFeaturedProjects(PROJECTS, 3);
      const secondRun = await preloadFeaturedProjects(PROJECTS, 3);

      assert.equal(firstRun.length, 3);
      assert.deepEqual(secondRun, firstRun);
      assert.equal(createdImages.length, 3);
      assert.equal(appendedLinks.length, 3);

      for (const url of firstRun) {
        assert.equal(isImagePreloaded(url), true);
      }
      assert.ok(appendedLinks.every((l) => l.fetchpriority === 'high'));
    } finally {
      (globalThis as Record<string, unknown>).window = originalWindow;
      (globalThis as Record<string, unknown>).document = originalDocument;
      (globalThis as Record<string, unknown>).Image = originalImage;
    }
  });
});
