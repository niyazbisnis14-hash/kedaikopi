import { useState } from 'react';
import { Coffee } from 'lucide-react';

interface CoffeeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'lazy' | 'eager';
}

export function CoffeeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  loading = 'lazy',
}: CoffeeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EFE7DA] via-[#E5D8C5] to-[#D6C3AA] text-[#4A2E1F] p-6 text-center ${className}`}
      >
        <Coffee className="w-8 h-8 mb-2 opacity-75" strokeWidth={1.5} aria-hidden="true" />
        <span className="font-display text-sm font-medium tracking-tight">
          {fallbackTitle ?? alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
