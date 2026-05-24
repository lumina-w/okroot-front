import { forwardRef } from "react";
import { cn } from "@/shared/lib/utils";

export type ButtonVariant = "primary" | "accent" | "ghost" | "destructive";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  fullWidth?: boolean;
  icon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-deep text-cream hover:bg-deep-90",
  accent: "bg-violet text-white hover:opacity-90",
  ghost: "bg-white text-deep border border-deep-20 hover:bg-mist",
  destructive: "bg-no text-white hover:opacity-90",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "primary",
      fullWidth = true,
      icon,
      children,
      className,
      disabled,
      type = "button",
      ...props
    },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        className={cn(
          "inline-flex items-center justify-center gap-2",
          "font-sans font-semibold text-body-sm tracking-[0.02em]",
          "px-6 py-[14px] rounded-lg",
          "transition-[transform,background-color,opacity] duration-200",
          "active:scale-[0.98]",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet focus-visible:ring-offset-2",
          "disabled:opacity-40 disabled:pointer-events-none",
          fullWidth && "w-full",
          VARIANT_CLASSES[variant],
          className,
        )}
        {...props}
      >
        {icon && (
          <span className="shrink-0" aria-hidden="true">
            {icon}
          </span>
        )}
        {children}
      </button>
    );
  },
);
