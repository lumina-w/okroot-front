import { Outlet } from 'react-router-dom';
import { NavigationProgress } from './NavigationProgress';
import { RouteTransition } from './RouteTransition';

/**
 * The 448px "device frame" that every PWA screen lives inside.
 * Rendered as a React Router layout route so the marketing landing
 * (mounted at "/") can opt out and run full-bleed on desktop.
 *
 * Adds the app-shell chrome shared by all screens: a slim navigation
 * progress bar and a soft per-route entrance transition.
 */
export function PhoneFrame() {
  return (
    <div className="w-full max-w-md mx-auto min-h-dvh relative bg-lavender shadow-[0_0_60px_rgba(42,22,80,0.35)] rounded-[28px] overflow-hidden">
      <NavigationProgress />
      <RouteTransition>
        <Outlet />
      </RouteTransition>
    </div>
  );
}
