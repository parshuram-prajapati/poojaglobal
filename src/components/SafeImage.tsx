import React, { useState } from 'react';
import { buildWebpSrcSet, getOptimizedImageMeta } from '../utils/imageOptimization';

export const HardwareBlueprintIllustration: React.FC<{
  title?: string;
  className?: string;
}> = ({ title = 'Hardware Sourcing Network', className = '' }) => {
  return (
    <div
      className={`w-full h-full bg-[#F1E8D6] flex flex-col items-center justify-center p-6 relative overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 320 220"
        className="w-full h-full max-w-[280px]"
        fill="none"
        aria-label={title}
      >
        <rect
          x="16"
          y="16"
          width="288"
          height="188"
          rx="18"
          fill="#FFFFFF"
          stroke="#064B59"
          strokeOpacity="0.16"
          strokeWidth="1.5"
        />
        <circle cx="272" cy="52" r="24" fill="#FFC229" fillOpacity="0.28" />
        <circle cx="58" cy="172" r="18" fill="#DCE7E5" />

        {/* Hex Bolt & Nut Technical Drawing */}
        <polygon
          points="96,72 118,85 118,111 96,124 74,111 74,85"
          stroke="#064B59"
          strokeWidth="2.4"
          fill="#F1E8D6"
        />
        <circle cx="96" cy="98" r="10" stroke="#064B59" strokeWidth="2" fill="#FFFFFF" />

        {/* Threaded Shaft & Fastener Assembly */}
        <rect
          x="148"
          y="78"
          width="112"
          height="24"
          rx="4"
          fill="#DCE7E5"
          stroke="#064B59"
          strokeWidth="2"
        />
        <rect
          x="136"
          y="70"
          width="16"
          height="40"
          rx="3"
          fill="#064B59"
        />
        <path
          d="M172 78V102M188 78V102M204 78V102M220 78V102M236 78V102"
          stroke="#064B59"
          strokeWidth="1.6"
        />

        {/* Structural Hinge / Bracket */}
        <rect
          x="74"
          y="138"
          width="186"
          height="32"
          rx="8"
          fill="#F7F1E5"
          stroke="#064B59"
          strokeWidth="1.6"
        />
        <circle cx="96" cy="154" r="5" fill="#FFC229" stroke="#064B59" strokeWidth="1.5" />
        <circle cx="167" cy="154" r="5" fill="#064B59" />
        <circle cx="238" cy="154" r="5" fill="#FFC229" stroke="#064B59" strokeWidth="1.5" />
      </svg>
    </div>
  );
};

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'low' | 'auto';
  decoding?: 'async' | 'sync' | 'auto';
  sizes?: string;
  width?: number;
  height?: number;
}

export const SafeImage: React.FC<SafeImageProps> = React.memo(({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
  loading = 'lazy',
  fetchPriority = 'auto',
  decoding = 'async',
  sizes = '(max-width: 767px) 92vw, (max-width: 1023px) 46vw, 400px',
  width,
  height,
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return <HardwareBlueprintIllustration title={fallbackTitle || alt} />;
  }

  const optimized = getOptimizedImageMeta(src);
  const resolvedWidth = width ?? optimized?.width;
  const resolvedHeight = height ?? optimized?.height;
  const defaultOptimizedSrc =
    optimized?.variants[optimized.variants.length - 1]?.url || src;

  if (optimized) {
    return (
      <picture className="block w-full h-full">
        <source
          type="image/webp"
          srcSet={buildWebpSrcSet(optimized)}
          sizes={sizes}
        />
        <img
          src={defaultOptimizedSrc}
          alt={alt}
          width={resolvedWidth}
          height={resolvedHeight}
          loading={loading}
          decoding={decoding}
          fetchPriority={fetchPriority}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={className}
        />
      </picture>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={resolvedWidth}
      height={resolvedHeight}
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
});

SafeImage.displayName = 'SafeImage';
