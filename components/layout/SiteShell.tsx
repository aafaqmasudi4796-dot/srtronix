'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { AIChatbot } from '@/components/chat/AIChatbot';
import { ThreeDBackground } from '@/components/ui/ThreeDBackground';

interface SiteShellProps {
  children: React.ReactNode;
}

/**
 * Separates the SRTRONIX Corporate Website shell from the dedicated
 * SRTRONIX Virtual Lab platform shell without altering existing URLs
 * or duplicating the AI voice assistant.
 */
export function SiteShell({ children }: SiteShellProps) {
  const pathname = usePathname();
  const isVirtualLab = pathname === '/virtual-lab' || pathname.startsWith('/virtual-lab/');

  if (isVirtualLab) {
    return (
      <>
        {children}
        <AIChatbot />
      </>
    );
  }

  return (
    <>
      <ThreeDBackground />
      <Navbar />
      <main className="flex-1 min-w-0 w-full overflow-x-hidden">
        {children}
      </main>
      <Footer />
      <AIChatbot />
    </>
  );
}
