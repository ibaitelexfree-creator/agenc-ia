import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, act } from '@testing-library/react';
import { LazySeaVideo } from './LazySeaVideo';

describe('LazySeaVideo', () => {
  let observeCallback: IntersectionObserverCallback | null = null;
  const disconnectMock = vi.fn();
  const observeMock = vi.fn();

  beforeEach(() => {
    observeCallback = null;
    disconnectMock.mockClear();
    observeMock.mockClear();

    window.IntersectionObserver = class {
      observe = observeMock;
      disconnect = disconnectMock;
      unobserve = vi.fn();
      constructor(cb: IntersectionObserverCallback) {
        observeCallback = cb;
      }
    } as unknown as typeof IntersectionObserver;

    HTMLMediaElement.prototype.load = vi.fn();
    HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined);
  });

  it('defers src on initial render and keeps poster + preload="none"', () => {
    const { container } = render(
      <LazySeaVideo src="/videos/sea-video-s2.mp4" poster="/videos/sea-video-s2-poster.webp" />
    );
    const video = container.querySelector('video')!;
    expect(video.getAttribute('src')).toBeNull();
    expect(video.getAttribute('data-src')).toBe('/videos/sea-video-s2.mp4');
    expect(video.getAttribute('poster')).toBe('/videos/sea-video-s2-poster.webp');
    expect(video.getAttribute('preload')).toBe('none');
    expect(observeMock).toHaveBeenCalledWith(video);
  });

  it('assigns src, loads, plays, and disconnects observer when intersecting', () => {
    const { container } = render(
      <LazySeaVideo src="/videos/sea-video-s3.mp4" poster="/videos/sea-video-s3-poster.webp" />
    );
    const video = container.querySelector('video')!;

    act(() => {
      observeCallback?.([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver);
    });

    expect(video.getAttribute('src')).toBe('/videos/sea-video-s3.mp4');
    expect(HTMLMediaElement.prototype.load).toHaveBeenCalledTimes(1);
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1);
    expect(disconnectMock).toHaveBeenCalledTimes(1);
  });
});
