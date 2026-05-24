import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/shared/lib/utils";

interface BackButtonProps {
  to?: string;
  label?: string;
  className?: string;
}

export function BackButton({
  to,
  label = "Volver",
  className,
}: BackButtonProps) {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      onClick={() => (to ? navigate(to) : navigate(-1))}
      className={cn(
        "inline-flex items-center gap-1",
        "font-sans text-body-sm font-medium text-deep",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet rounded",
        className,
      )}
      aria-label={label}
    >
      <ChevronLeft
        size={16}
        color="var(--color-deep)"
        strokeWidth={1.8}
        aria-hidden="true"
      />
      {label}
    </button>
  );
}
