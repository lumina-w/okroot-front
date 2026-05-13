import { BottomNav, SyncStatusBadge } from '@/components/ui';

interface MainLayoutProps {
  children: React.ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="screen min-h-dvh bg-cream pb-[110px] relative">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 bg-white px-4 py-2 rounded-lg font-sans text-body-sm text-deep focus-visible:ring-2 focus-visible:ring-violet"
      >
        Ir al contenido principal
      </a>
      <SyncStatusBadge />
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
