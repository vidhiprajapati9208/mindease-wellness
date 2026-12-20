import React, { useState } from 'react';
import { UserRound } from 'lucide-react';

const getInitials = (name = '') => {
  const cleaned = name
    .replace(/^Dr\.\s+/i, '')
    .replace(/,\s*(PhD|PsyD|LCSW|LMFT|MD).*$/i, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ME';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const TherapistAvatar = ({
  src,
  name,
  alt,
  width = 256,
  height = 256,
  loading = 'lazy',
  className = 'w-full h-full object-cover',
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt || `${name} portrait placeholder`}
        className="w-full h-full flex flex-col items-center justify-center bg-[#fdf2f0] dark:bg-[#2a1725] p-4 select-none"
      >
        <div className="w-20 h-20 rounded-full bg-[#faecea] dark:bg-[#381f32] border-2 border-[#e3c3bd] dark:border-pink-500/30 flex flex-col items-center justify-center text-[#8f2940] dark:text-rose-200 shadow-sm relative">
          <UserRound aria-hidden="true" className="w-5 h-5 opacity-60 mb-0.5" />
          <span className="font-editorial italic text-xl font-semibold leading-none">
            {getInitials(name)}
          </span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || name}
      width={width}
      height={height}
      loading={loading}
      decoding="async"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};

export default TherapistAvatar;
