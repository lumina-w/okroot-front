import { NavLink } from "react-router-dom";
import {
  ScanLine,
  BookOpen,
  ChefHat,
  BarChart3,
  ShoppingBag,
  Crown,
} from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useAuthStore } from "@/features/auth/stores/auth";

const BASE_TABS = [
  { to: "/scanner", label: "Escáner", Icon: ScanLine },
  { to: "/diary", label: "Diario", Icon: BookOpen },
  { to: "/recipes", label: "Recetas", Icon: ChefHat },
  { to: "/insights", label: "Insights", Icon: BarChart3 },
] as const;

const MARKET_TAB = {
  to: "/market",
  label: "Mercado",
  Icon: ShoppingBag,
} as const;
const PRO_TAB = { to: "/upgrade", label: "Pro", Icon: Crown } as const;

export function BottomNav() {
  const isPro = useAuthStore((s) => s.user?.isPro ?? false);
  const tabs = isPro ? [...BASE_TABS, MARKET_TAB] : [...BASE_TABS, PRO_TAB];

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed bottom-0 left-0 right-0 z-30 max-w-md mx-auto rounded-t-[24px] border border-b-0 border-line bg-white"
    >
      <div
        className={cn(
          "grid px-4 pt-[10px]",
          tabs.length === 5 ? "grid-cols-5" : "grid-cols-4",
        )}
        style={{
          paddingBottom: "max(30px, env(safe-area-inset-bottom, 30px))",
        }}
      >
        {tabs.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                "flex flex-col items-center gap-1 py-[6px] relative",
                "font-sans font-medium text-[10px] tracking-[0.04em]",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet rounded-sm",
                isActive ? "text-primary" : "text-faint",
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
                <span>{label}</span>
                {isActive && (
                  <span
                    className="absolute bottom-0 w-1 h-1 rounded-full bg-primary"
                    aria-hidden="true"
                  />
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
