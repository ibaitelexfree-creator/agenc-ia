import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup, act } from '@testing-library/react';
import { BlobCard } from './BlobCard';

type ObserverRecord = {
  callback: IntersectionObserverCallback;
  options?: IntersectionObserverInit;
  elements: Element[];
  disconnect: ReturnType<typeof vi.fn>;
};

describe('BlobCard deferred video loading', () => {
  let observers: ObserverRecord[] = [];
  let loadSpy: ReturnType<typeof vi.fn>;
  let playSpy: ReturnType<typeof vi.fn>;
  let pauseSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    observers = [];
    loadSpy = vi.fn();
    playSpy = vi.fn().mockResolvedValue(undefined);
    pauseSpy = vi.fn();

    HTMLMediaElement.prototype.load = loadSpy as unknown as () => void;
    HTMLMediaElement.prototype.play = playSpy as unknown as () => Promise<void>;
    HTMLMediaElement.prototype.pause = pauseSpy as unknown as () => void;
    HTMLMediaElement.prototype.canPlayType = vi.fn(() => 'probably') as unknown as (type: string) => CanPlayTypeResult;

    class MockIntersectionObserver implements IntersectionObserver {
      readonly root: Element | Document | null = null;
      readonly rootMargin: string;
      readonly thresholds: ReadonlyArray<number> = [];
      private record: ObserverRecord;

      constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
        this.rootMargin = options?.rootMargin ?? '0px';
        this.record = {
          callback,
          options,
          elements: [],
          disconnect: vi.fn(),
        };
        observers.push(this.record);
      }
      observe = (el: Element) => {
        this.record.elements.push(el);
      };
      unobserve = vi.fn();
      disconnect = () => {
        (this.record.disconnect as unknown as () => void)();
      };
      takeRecords = () => [];
    }

    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    document.querySelectorAll('video').forEach((v) => v.remove());
  });

  it('defers video.src assignment on initial mount with preload="none"', () => {
    render(
      <BlobCard
        title="Cursos"
        color="#2563EB"
        videoSrc="/videos/cursos_optimized.webm"
        imageSrc="/images/cursos_thumb.webp"
        paths={['M0,0 L10,10', 'M0,0 L20,20', 'M0,0 L30,30']}
        href="/courses"
      />
    );

    const video = document.body.querySelector('video') as HTMLVideoElement;
    expect(video).not.toBeNull();
    expect(video.getAttribute('src')).toBeNull();
    expect(video.dataset.src).toBe('/videos/cursos_optimized.webm');
    expect(video.preload).toBe('none');
    expect(loadSpy).not.toHaveBeenCalled();
  });

  it('loads video.src once on intersection and avoids duplicate loads on repeated intersections', () => {
    render(
      <BlobCard
        title="Club"
        color="#2563EB"
        videoSrc="/videos/club_optimized.webm"
        imageSrc="/images/club_thumb.webp"
        paths={['M0,0 L10,10', 'M0,0 L20,20', 'M0,0 L30,30']}
        href="/club"
      />
    );

    const video = document.body.querySelector('video') as HTMLVideoElement;
    const loadObserver = observers.find((o) => o.options?.rootMargin === '200px')!;
    expect(loadObserver).toBeDefined();

    act(() => {
      loadObserver.callback([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver);
    });

    expect(video.getAttribute('src')).toBe('/videos/club_optimized.webm');
    expect(video.preload).toBe('metadata');
    expect(loadSpy).toHaveBeenCalledTimes(1);
    expect(loadObserver.disconnect).toHaveBeenCalledTimes(1);

    act(() => {
      loadObserver.callback([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver);
    });
    expect(loadSpy).toHaveBeenCalledTimes(1);
  });

  it('plays video when visibility observer intersects and cleans up on unmount', () => {
    const { unmount } = render(
      <BlobCard
        title="Equipos"
        color="#2563EB"
        videoSrc="/videos/equipos_optimized.webm"
        imageSrc="/images/equipos_thumb.webp"
        paths={['M0,0 L10,10', 'M0,0 L20,20', 'M0,0 L30,30']}
        href="/teams"
      />
    );

    const visObserver = observers.find((o) => o.options?.threshold === 0.1)!;
    act(() => {
      visObserver.callback([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver);
    });

    expect(playSpy).toHaveBeenCalled();

    unmount();
    expect(document.body.querySelector('video')).toBeNull();
    expect(visObserver.disconnect).toHaveBeenCalled();
  });

  it('handles 5 independent BlobCard instances without cross-talk', () => {
    const names = ['cursos', 'club', 'equipos', 'udalekuak', 'entidades'];
    render(
      <>
        {names.map((n) => (
          <BlobCard
            key={n}
            title={n}
            color="#2563EB"
            videoSrc={`/videos/${n}_optimized.webm`}
            imageSrc={`/images/${n}_thumb.webp`}
            paths={['M0,0 L10,10', 'M0,0 L20,20', 'M0,0 L30,30']}
            href={`/${n}`}
          />
        ))}
      </>
    );

    const videos = Array.from(document.body.querySelectorAll('video'));
    expect(videos).toHaveLength(5);
    videos.forEach((v) => {
      expect(v.getAttribute('src')).toBeNull();
      expect(v.preload).toBe('none');
    });
    expect(loadSpy).not.toHaveBeenCalled();
  });
});
