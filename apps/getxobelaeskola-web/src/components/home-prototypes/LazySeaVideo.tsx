'use client';

import React, { useEffect, useRef } from 'react';

interface LazySeaVideoProps {
  src: string;
  poster: string;
  className?: string;
  videoRef?: React.MutableRefObject<HTMLVideoElement | null>;
}

/**
 * Defers video source assignment until approaching the viewport via IntersectionObserver.
 * Keeps poster visible immediately while preventing eager MP4 downloads on initial page load.
 */
export function LazySeaVideo({ src, poster, className, videoRef: externalRef }: LazySeaVideoProps) {
  const internalRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = internalRef.current;
    if (!video) return;

    let hasLoaded = false;
    const loadAndPlay = (shouldPlay: boolean) => {
      if (!hasLoaded) {
        hasLoaded = true;
        video.src = src;
        video.load();
      }
      if (shouldPlay) {
        video.play().catch(() => {});
      }
    };

    if (typeof window !== 'undefined' && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) {
            loadAndPlay(true);
            observer.disconnect();
          }
        },
        { rootMargin: '250px', threshold: 0.01 }
      );
      observer.observe(video);
      return () => observer.disconnect();
    } else {
      loadAndPlay(true);
    }
  }, [src]);

  return (
    <video
      ref={(el) => {
        internalRef.current = el;
        if (externalRef) externalRef.current = el;
      }}
      data-src={src}
      poster={poster}
      loop
      muted
      playsInline
      preload="none"
      onLoadedData={(e) => {
        e.currentTarget.play().catch(() => {});
      }}
      className={className}
    />
  );
}
