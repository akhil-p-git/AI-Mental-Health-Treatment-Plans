'use client';

import { Header } from './Header';
import { ClientNavigation } from './ClientNavigation';

interface ClientLayoutProps {
  children: React.ReactNode;
}

export function ClientLayout({ children }: ClientLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Header />
      <ClientNavigation />
      <main className="flex-1 p-4 md:p-8">
        <div className="mx-auto max-w-5xl">
          {children}
        </div>
      </main>
    </div>
  );
}

