'use client';

import React from 'react';
import { type MaterialDemoVariant } from './materialDemoData';

export interface MaterialDemoShellProps {
  activeVariant: MaterialDemoVariant;
  children?: React.ReactNode;
}

export function MaterialDemoShell({ children }: MaterialDemoShellProps) {
  return (
    <div className="min-h-screen w-full bg-[#07182B] text-white pt-[116px] md:pt-[128px] pb-14 md:pb-20 overflow-x-clip">
      {/* Sequential Sections (1 -> 2 -> 3) */}
      <div className="w-full px-0 md:px-4 space-y-10 md:space-y-14">{children}</div>
    </div>
  );
}
