import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/shared/lib/utils";

interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  children,
  className,
}: SheetProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay
          className="fixed inset-0 z-40 animate-fade-in"
          style={{
            background:
              "color-mix(in srgb, var(--color-accent) 25%, transparent)",
          }}
        />
        <Dialog.Content
          className={cn(
            "fixed bottom-0 inset-x-0 z-50 mx-auto w-full max-w-md",
            "bg-cream rounded-t-[24px] shadow-floating outline-none",
            "animate-sheet-in",
            "data-[state=closed]:animate-sheet-out",
            className,
          )}
          style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
          aria-describedby={description ? "sheet-desc" : undefined}
        >
          {/* Drag handle */}
          <div className="flex justify-center pt-3" aria-hidden="true">
            <div className="w-8 h-1 rounded-full bg-border" />
          </div>

          {/* Header */}
          <div className="flex items-center justify-between px-6 pt-4 pb-2">
            <Dialog.Title className="font-display font-semibold text-display-sm text-ink m-0">
              {title}
            </Dialog.Title>
            <Dialog.Close
              className="p-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
              aria-label="Cerrar"
            >
              <X
                size={20}
                strokeWidth={1.8}
                color="var(--color-muted)"
                aria-hidden="true"
              />
            </Dialog.Close>
          </div>

          {description && (
            <p
              id="sheet-desc"
              className="px-6 pb-1 font-sans text-body-sm text-muted m-0"
            >
              {description}
            </p>
          )}

          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
