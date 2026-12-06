import { useState, useEffect } from 'react';
import logoMark from '../../assets/logo-mark.png';

export default function SmartImage({
  src,
  alt = '',
  className = '',
  fallbackClassName = '',
  logoClassName = 'w-14 h-14',
  fallbackLabel = '',
  loading = 'lazy',
}) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const isInvalid = !src || src === '/placeholder-product.jpg' || hasError;

  if (isInvalid) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#111] to-[#070707] ${fallbackClassName}`}
      >
        <img
          src={logoMark}
          alt={alt || 'LOCO Arts'}
          className={`object-contain opacity-30 ${logoClassName}`}
        />
        {fallbackLabel && (
          <span className="mt-2 text-[10px] font-heading uppercase tracking-[0.2em] text-neutral-500 text-center px-2">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading={loading}
      onError={() => setHasError(true)}
    />
  );
}
