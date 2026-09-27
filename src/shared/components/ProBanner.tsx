import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { X } from "lucide-react";

import { useAuthStore } from "@/features/auth/stores/auth";

const DISMISS_KEY = "root.proBanner.dismissed";
const BANNER_H = "40px";

function readDismissed(): boolean {
  if (typeof sessionStorage === "undefined") return false;
  return sessionStorage.getItem(DISMISS_KEY) === "1";
}

/**
 * App-wide upgrade prompt: a fixed-height bar pinned to the top of the app
 * column on every authenticated screen. Publishes its height to the
 * `--pro-banner-h` CSS var so page headers/content offset below it. Hidden
 * for Pro users, on the /pro page itself, and once dismissed (per session).
 */
export function ProBanner() {
  const user = useAuthStore((s) => s.user);
  const isPro = user?.isPro ?? false;
  const { pathname } = useLocation();
  const [dismissed, setDismissed] = useState(readDismissed);

  const onUpgradeFlow =
    pathname === "/upgrade" || pathname.startsWith("/payments");
  const visible = Boolean(user) && !isPro && !dismissed && !onUpgradeFlow;

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--pro-banner-h", visible ? BANNER_H : "0px");
    return () => {
      root.style.setProperty("--pro-banner-h", "0px");
    };
  }, [visible]);

  if (!visible) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="fixed inset-x-0 top-[60px] z-[40] mx-auto flex h-10 max-w-md items-center gap-2 bg-accent px-5">
      <Link
        to="/upgrade"
        className="flex-1 truncate font-sans text-caption text-cream"
      >
        Pasate a <span className="font-semibold">OKroot Pro</span> · escaneos
        ilimitados
      </Link>
      <Link
        to="/upgrade"
        className="rounded-md px-2 py-0.5 font-sans text-caption font-semibold text-violet-on focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-on"
      >
        Ver
      </Link>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Cerrar aviso"
        className="rounded-md p-0.5 text-cream-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream-60"
      >
        <X size={15} strokeWidth={1.8} aria-hidden="true" />
      </button>
    </div>
  );
}
