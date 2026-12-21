import React from 'react';
import { VirtualLabNavbar } from '@/components/virtual-lab/VirtualLabNavbar';
import { VirtualLabFooter } from '@/components/virtual-lab/VirtualLabFooter';

export default function VirtualLabLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      style={{ colorScheme: 'light' }}
      className="flex min-h-screen w-full flex-col bg-white text-[#081938]"
    >
      <VirtualLabNavbar />
      <main className="flex-1 w-full min-w-0">{children}</main>
      <VirtualLabFooter />
    </div>
  );
}
