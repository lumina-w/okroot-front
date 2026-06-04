import { forwardRef, useState, useId } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/shared/lib/utils";

interface PasswordInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
  error?: string;
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput({ label, error, className, id, ...props }, ref) {
    const [visible, setVisible] = useState(false);
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const toggleId = `${inputId}-toggle`;

    const describedBy = error ? errorId : undefined;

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
            type={visible ? "text" : "password"}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            aria-controls={toggleId}
            className={cn(
              "w-full px-4 py-3 pr-12 rounded-lg bg-white",
              "font-sans text-body-md text-text",
              "border-[0.5px] border-border outline-none",
              "placeholder:text-muted",
              "transition-[border-color,box-shadow] duration-[150ms]",
              "focus:border-violet focus:shadow-[0_0_0_2px_var(--color-violet-30)]",
              error && [
                "border-no",
                "focus:border-no focus:shadow-[0_0_0_2px_rgba(220,38,38,0.20)]",
              ],
              className,
            )}
            {...props}
          />
          <button
            id={toggleId}
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded text-muted hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
          >
            {visible ? (
              <EyeOff size={18} strokeWidth={1.8} />
            ) : (
              <Eye size={18} strokeWidth={1.8} />
            )}
          </button>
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
  },
);
