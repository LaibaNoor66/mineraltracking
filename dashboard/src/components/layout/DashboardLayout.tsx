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
      <main className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3 py-4 sm:px-4 sm:py-6">
        <div className="w-full space-y-5 sm:space-y-8">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}
