import { cn } from "@/shared/lib/utils";

export type PillVariant =
  | "condition"
  | "warning"
  | "ok"
  | "caution"
  | "no"
  | "onDeep";

const VARIANT_CLASSES: Record<PillVariant, string> = {
  condition: "bg-lavender text-violet",
  warning: "bg-stone text-honey",
  ok: "bg-ok-bg text-ok-text",
  caution: "bg-caution-bg text-caution",
  no: "bg-no-bg text-no-text",
  onDeep: "bg-violet-20 text-cream-80",
};

interface PillProps {
  children: React.ReactNode;
  variant?: PillVariant;
  icon?: React.ReactNode;
  className?: string;
}

export function Pill({
  children,
  variant = "condition",
  icon,
  className,
}: PillProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full whitespace-nowrap",
        "font-sans font-medium text-micro leading-none",
        "px-[10px] py-1",
        VARIANT_CLASSES[variant],
        className,
      )}
    >
      {icon && <span aria-hidden="true">{icon}</span>}
      {children}
    </span>
  );
}
