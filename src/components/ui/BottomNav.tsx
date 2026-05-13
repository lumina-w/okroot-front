import { NavLink } from 'react-router-dom';
import { ScanLine, BookOpen, ChefHat, BarChart3 } from 'lucide-react';
import { cn } from '@/lib/utils';

const TABS = [
  { to: '/scanner',  label: 'Scanner',  Icon: ScanLine  },
  { to: '/diario',   label: 'Diario',   Icon: BookOpen  },
  { to: '/recetas',  label: 'Recetas',  Icon: ChefHat   },
  { to: '/insights', label: 'Insights', Icon: BarChart3 },
] as const;

export function BottomNav() {
  return (
    <nav
      aria-label="Navegación principal"
      className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t-hairline max-w-md mx-auto"
    >
      <div
        className="grid grid-cols-4 px-4 pt-[10px]"
        style={{ paddingBottom: 'max(30px, env(safe-area-inset-bottom, 30px))' }}
      >
        {TABS.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-1 py-[6px] relative',
                'font-sans font-medium text-[10px] tracking-[0.04em]',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet rounded-sm',
                isActive ? 'text-violet' : 'text-muted',
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
                <span>{label}</span>
                {isActive && (
                  <span
                    className="absolute bottom-0 w-1 h-1 rounded-full bg-violet"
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
