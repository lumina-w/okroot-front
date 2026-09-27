import { useEffect } from "react";
import { cn } from "@/shared/lib/utils";

export type ToastVariant = "success" | "error" | "info";

export interface ToastMessage {
  message: string;
  variant?: ToastVariant;
}

interface ToastProps extends ToastMessage {
  onDismiss: () => void;
  /** Auto-dismiss delay in ms (default 3000). */
  duration?: number;
}

const VARIANT_CLASSES: Record<ToastVariant, string> = {
  success: "bg-ok-bg text-ok-text border-ok-text/20",
  error: "bg-no-bg text-no-text border-no-text/20",
  info: "bg-deep text-cream border-transparent",
};

/**
 * Transient feedback pinned near the bottom of the app column. Auto-dismisses
 * and is dismissible. On-brand (OKroot tokens) — no shadcn.
 */
export function Toast({
  message,
  variant = "info",
  onDismiss,
  duration = 3000,
}: ToastProps) {
  useEffect(() => {
    const t = setTimeout(onDismiss, duration);
    return () => clearTimeout(t);
  }, [onDismiss, duration, message]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-0 bottom-[120px] z-[70] mx-auto flex max-w-md justify-center px-6"
    >
      <button
        type="button"
        onClick={onDismiss}
        className={cn(
          "w-full rounded-xl border px-4 py-3 text-left",
          "font-sans text-body-sm font-medium",
          "animate-slide-up focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet",
          VARIANT_CLASSES[variant],
        )}
      >
        {message}
      </button>
    </div>
  );
}
