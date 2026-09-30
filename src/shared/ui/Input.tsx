import { forwardRef, useId } from "react";
import { cn } from "@/shared/lib/utils";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  suffix?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, suffix, className, id, ...props },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const suffixId = `${inputId}-suffix`;

  const describedBy =
    [error ? errorId : null, suffix ? suffixId : null]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="font-sans text-label font-semibold text-ink-2"
        >
          {label}
        </label>
      )}

      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            "w-full h-[52px] px-4 rounded-input bg-white",
            "font-sans text-body text-ink",
            "border-2 border-line-strong outline-none",
            "placeholder:text-faint",
            "transition-[border-color] duration-150",
            "focus:border-primary",
            suffix && "pr-[52px]",
            error && "border-no focus:border-no",
            className,
          )}
          {...props}
        />
        {suffix && (
          <div
            id={suffixId}
            className="absolute right-[14px] top-1/2 -translate-y-1/2 font-sans text-label text-muted font-medium pointer-events-none select-none"
          >
            {suffix}
          </div>
        )}
      </div>

      {error && (
        <p
          id={errorId}
          role="alert"
          aria-live="polite"
          className="font-sans text-label font-medium text-no"
        >
          {error}
        </p>
      )}
    </div>
  );
});
