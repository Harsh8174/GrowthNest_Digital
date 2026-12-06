import React from 'react';

interface BrandMarkProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'lg';
}

export function BrandMark({ variant = 'light', size = 'lg' }: BrandMarkProps) {
  const isLightOnTeal = variant === 'light';
  const iconSize = size === 'lg' ? 40 : 32;

  return (
    <div className="inline-flex items-center gap-3">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="40"
          height="40"
          rx="8"
          fill={isLightOnTeal ? '#FFFFFF' : '#0F766E'}
        />
        <path
          d="M11 26.5L17.5 20L21.5 24L29 14.5"
          stroke={isLightOnTeal ? '#0F766E' : '#FFFFFF'}
          strokeWidth="2.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M23.5 14.5H29V20"
          stroke="#F59E0B"
          strokeWidth="2.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={
          size === 'lg'
            ? `text-2xl font-semibold tracking-tight whitespace-nowrap ${
                isLightOnTeal ? 'text-white' : 'text-slate-900'
              }`
            : `text-lg font-semibold tracking-tight whitespace-nowrap ${
                isLightOnTeal ? 'text-white' : 'text-slate-900'
              }`
        }
      >
        GrowthNest Digital
      </span>
    </div>
  );
}
