import { BottomNav } from "@/shared/ui";
import { AppHeader } from "@/shared/components/AppHeader";
import { ProBanner } from "@/features/payments/components/ProBanner";
import { SyncStatusBadge } from "@/shared/components/SyncStatusBadge";

interface MainLayoutProps {
  children: React.ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <div
      className="screen min-h-dvh bg-lavender pb-[110px] relative"
      style={{ paddingTop: "calc(var(--pro-banner-h) + 57px)" }}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 bg-white px-4 py-2 rounded-lg font-sans text-body-sm text-deep focus-visible:ring-2 focus-visible:ring-violet"
      >
        Ir al contenido principal
      </a>
      <AppHeader />
      <ProBanner />
      <div className="fixed top-3 right-4 z-40">
        <SyncStatusBadge />
      </div>
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
