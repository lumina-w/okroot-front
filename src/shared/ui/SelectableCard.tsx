import { Check } from "lucide-react";
import { cn } from "@/shared/lib/utils";

interface SelectableCardProps {
  selected: boolean;
  onClick: () => void;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  id?: string;
  /** Use "radio" when the parent is a radiogroup (single-select); defaults to "checkbox" */
  role?: "checkbox" | "radio";
}

export function SelectableCard({
  selected,
  onClick,
  title,
  subtitle,
  icon,
  id,
  role = "checkbox",
}: SelectableCardProps) {
  return (
    <button
      type="button"
      id={id}
      onClick={onClick}
      role={role}
      aria-checked={selected}
      className={cn(
        "w-full flex items-center gap-3.5 rounded-2xl px-4 py-[14px]",
        "text-left cursor-pointer",
        "transition-all duration-200",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet focus-visible:ring-offset-2",
        selected
          ? "bg-violet-soft border-[1.5px] border-primary"
          : "bg-white border-hairline",
      )}
    >
      {icon && (
        <div
          aria-hidden="true"
          className={cn(
            "w-10 h-10 rounded-[10px] shrink-0 grid place-items-center",
            selected ? "bg-white" : "bg-violet-soft",
          )}
        >
          {icon}
        </div>
      )}

      <div className="flex-1 min-w-0">
        <p className="font-display font-semibold text-display-sm text-text m-0 mb-0.5 truncate">
          {title}
        </p>
        {subtitle && (
          <p className="font-sans text-caption text-muted m-0 leading-[1.4]">
            {subtitle}
          </p>
        )}
      </div>

      <div
        aria-hidden="true"
        className={cn(
          "w-5 h-5 rounded-full shrink-0 grid place-items-center",
          selected
            ? "bg-primary"
            : "border border-[1.5px] border-line-strong bg-transparent",
        )}
      >
        {selected && (
          <Check size={12} color="#fff" strokeWidth={2.4} aria-hidden="true" />
        )}
      </div>
    </button>
  );
}
