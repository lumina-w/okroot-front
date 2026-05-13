import { cn } from '@/lib/utils';

export type AlertVariant = 'destructive' | 'info';

const VARIANT_CLASSES: Record<AlertVariant, string> = {
  destructive: 'bg-no-bg text-no-text',
  info:        'bg-lavender text-violet',
};

interface AlertProps {
  children: React.ReactNode;
  variant?: AlertVariant;
  className?: string;
}

export function Alert({
  children,
  variant = 'destructive',
  className,
}: AlertProps) {
  return (
    <div
      role="alert"
      aria-live="polite"
      className={cn(
        'rounded-lg px-[14px] py-3',
        'font-sans font-medium text-body-sm leading-snug',
        VARIANT_CLASSES[variant],
        className,
      )}
    >
      {children}
    </div>
  );
}
