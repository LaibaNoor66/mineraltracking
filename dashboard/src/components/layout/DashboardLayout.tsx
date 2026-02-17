import type { ReactNode } from 'react';
import { AppHeader } from './AppHeader';
import { TopNav } from './TopNav';
import { Footer } from './Footer';

interface DashboardLayoutProps {
  children: ReactNode;
  title?: string;
}

export function DashboardLayout({ children, title = 'Events' }: DashboardLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <AppHeader title={title} showBack />
      <TopNav />
      <main className="min-h-0 flex-1 overflow-y-auto px-2 py-6 sm:px-3">
        <div className="w-full space-y-8">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}
