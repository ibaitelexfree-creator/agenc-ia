'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';

const FALLBACK_SRC = '/images/ai/section4-community.webp';

interface BlogThumbnailProps {
  src?: string | null;
  alt: string;
  className?: string;
  sizes?: string;
  fill?: boolean;
  width?: number;
  height?: number;
}

export default function BlogThumbnail({
  src,
  alt,
  className,
  sizes = '(max-width: 640px) 92vw, 420px',
  fill = false,
  width,
  height,
}: BlogThumbnailProps) {
  const [hasErrored, setHasErrored] = useState(false);

  useEffect(() => {
    setHasErrored(false);
  }, [src]);

  const trimmedSrc = typeof src === 'string' ? src.trim() : '';
  const effectiveSrc = !hasErrored && trimmedSrc.length > 0 ? trimmedSrc : FALLBACK_SRC;

  const handleError = () => {
    if (!hasErrored) {
      setHasErrored(true);
    }
  };

  if (fill) {
    return (
      <Image
        src={effectiveSrc}
        alt={alt}
        fill
        sizes={sizes}
        loading="lazy"
        decoding="async"
        className={className}
        onError={handleError}
      />
    );
  }

  return (
    <Image
      src={effectiveSrc}
      alt={alt}
      width={width ?? 420}
      height={height ?? 300}
      sizes={sizes}
      loading="lazy"
      decoding="async"
      className={className}
      onError={handleError}
    />
  );
}
