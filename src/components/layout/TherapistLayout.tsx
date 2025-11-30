'use client';

import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { TherapistDisclaimer } from '@/components/shared/TherapistDisclaimer';

interface TherapistLayoutProps {
  children: React.ReactNode;
}

export function TherapistLayout({ children }: TherapistLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar className="hidden md:flex" />
        <main className="flex-1 overflow-y-auto bg-slate-50 p-4 md:p-8">
          <div className="mx-auto max-w-6xl space-y-4">
            <TherapistDisclaimer />
            {children}
          </div>
        </main>
      </div>
      {/* Mobile Navigation would go here if implemented separately, or use responsive Sidebar */}
    </div>
  );
}

