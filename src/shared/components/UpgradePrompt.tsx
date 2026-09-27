import { useNavigate } from "react-router-dom";
import { Crown, X } from "lucide-react";

import { Button } from "@/shared/ui";

interface UpgradePromptProps {
  open: boolean;
  onClose: () => void;
  /** Body copy — defaults to the scan-limit message. */
  message?: string;
  title?: string;
}

const DEFAULT_TITLE = "Llegaste al límite";
const DEFAULT_MESSAGE =
  "Alcanzaste los 30 escaneos mensuales del plan Free. Mejorá a Pro para escaneos ilimitados.";

/**
 * Modal nudging non-Pro users to upgrade (e.g. after the daily scan limit).
 * Routes to /upgrade; never blocks the rest of the app once dismissed.
 */
export function UpgradePrompt({
  open,
  onClose,
  message,
  title,
}: UpgradePromptProps) {
  const navigate = useNavigate();
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/40 px-6 pb-[120px] sm:items-center sm:pb-0"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-prompt-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-floating animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-soft">
            <Crown
              size={20}
              strokeWidth={1.8}
              className="text-primary"
              aria-hidden="true"
            />
          </span>
          <div className="flex-1">
            <h2
              id="upgrade-prompt-title"
              className="m-0 font-display text-display-sm font-semibold text-deep"
            >
              {title ?? DEFAULT_TITLE}
            </h2>
            <p className="mt-1 mb-0 font-sans text-body-sm text-muted">
              {message ?? DEFAULT_MESSAGE}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded-md p-1 text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
          >
            <X size={18} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-2">
          <Button
            variant="accent"
            onClick={() => {
              onClose();
              navigate("/upgrade");
            }}
            icon={<Crown size={18} strokeWidth={1.8} aria-hidden="true" />}
          >
            Mejorar a Pro
          </Button>
          <Button variant="ghost" onClick={onClose}>
            Ahora no
          </Button>
        </div>
      </div>
    </div>
  );
}
