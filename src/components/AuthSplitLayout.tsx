import React from 'react';
import { BrandMark } from '@/src/components/BrandMark';

interface AuthSplitLayoutProps {
  children: React.ReactNode;
}

export function AuthSplitLayout({ children }: AuthSplitLayoutProps) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white">
      {/* Left half: Brand panel */}
      <aside className="relative flex flex-col justify-between bg-[#0F766E] px-6 py-10 sm:px-12 lg:px-16 lg:py-14 overflow-hidden">
        {/* Subtle geometric line pattern */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.08]"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <pattern
              id="gn-grid"
              width="48"
              height="48"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 48 0 L 0 0 0 48"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#gn-grid)" />
        </svg>

        <div className="relative z-10 lg:my-auto max-w-md">
          <BrandMark variant="light" size="lg" />
          <div className="mt-5 h-0.5 w-10 bg-[#F59E0B]" aria-hidden="true" />
          <p className="mt-4 text-base sm:text-lg leading-relaxed text-teal-50/95 font-normal">
            Manage social posts, approve content, and view monthly growth in one place.
          </p>
        </div>

        <p className="relative z-10 hidden lg:block text-xs text-teal-100/75">
          GrowthNest Digital · Client Portal
        </p>
      </aside>

      {/* Right half: Form area */}
      <main className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-16 bg-white">
        <div className="mx-auto w-full max-w-[400px]">{children}</div>
      </main>
    </div>
  );
}
