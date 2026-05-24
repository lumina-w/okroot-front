import { Pill } from "./Pill";
import { usePendingCount } from "@/shared/sync/usePendingCount";

interface SyncStatusBadgeProps {
  className?: string;
}

export function SyncStatusBadge({ className }: SyncStatusBadgeProps) {
  const { count, connectivity } = usePendingCount();
  const offline = connectivity === "offline";
  const hasPending = count > 0;

  if (!offline && !hasPending) return null;

  const label = offline
    ? hasPending
      ? `${count} pendiente${count === 1 ? "" : "s"} · sin conexión`
      : "Sin conexión"
    : `${count} pendiente${count === 1 ? "" : "s"} de sincronizar`;

  return (
    <div
      className={`pointer-events-none fixed top-3 left-1/2 -translate-x-1/2 z-40 ${className ?? ""}`}
      role="status"
      aria-live="polite"
    >
      <Pill variant={offline ? "no" : "caution"}>{label}</Pill>
    </div>
  );
}
