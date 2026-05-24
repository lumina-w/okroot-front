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
        <label htmlFor={inputId} className="t-micro">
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
            "w-full px-4 py-3 rounded-lg bg-white",
            "font-sans text-body-md text-text",
            "border-[0.5px] border-border outline-none",
            "placeholder:text-muted",
            "transition-[border-color,box-shadow] duration-[150ms]",
            "focus:border-violet focus:shadow-[0_0_0_2px_var(--color-violet-30)]",
            suffix && "pr-[52px]",
            error && [
              "border-no",
              "focus:border-no focus:shadow-[0_0_0_2px_rgba(220,38,38,0.20)]",
            ],
            className,
          )}
          {...props}
        />
        {suffix && (
          <div
            id={suffixId}
            className="absolute right-[14px] top-1/2 -translate-y-1/2 font-sans text-caption text-muted font-medium pointer-events-none select-none"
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
          className="font-sans text-caption text-no mt-0.5"
        >
          {error}
        </p>
      )}
    </div>
  );
});
