import { Camera, ImagePlus } from "lucide-react";

import { Button } from "@/shared/ui";

interface ScannerEmptyStateProps {
  atFreeLimit: boolean;
  onOpenCamera: () => void;
  onOpenUpload: () => void;
  onUpgrade: () => void;
}

/** Idle call-to-action shown before the first scan of the session. */
export function ScannerEmptyState({
  atFreeLimit,
  onOpenCamera,
  onOpenUpload,
  onUpgrade,
}: ScannerEmptyStateProps) {
  return (
    <div className="bg-white rounded-xl border-hairline px-5 pt-8 pb-6 flex flex-col items-center gap-4">
      <div
        className="w-14 h-14 rounded-[14px] bg-lavender grid place-items-center"
        aria-hidden="true"
      >
        <Camera size={26} color="var(--color-violet)" strokeWidth={1.8} />
      </div>
      <div className="text-center">
        <p className="font-display font-semibold text-display-sm text-text m-0">
          Escanea una etiqueta
        </p>
        <p className="font-sans text-caption text-muted m-0 mt-1">
          .jpg, .png o .webp · máx. 5MB
        </p>
      </div>
      <div className="flex w-full flex-col gap-2">
        <Button
          variant="primary"
          onClick={onOpenCamera}
          disabled={atFreeLimit}
          icon={<Camera size={18} strokeWidth={1.8} aria-hidden="true" />}
        >
          Tomar foto
        </Button>
        <Button
          variant="ghost"
          onClick={onOpenUpload}
          disabled={atFreeLimit}
          icon={<ImagePlus size={18} strokeWidth={1.8} aria-hidden="true" />}
        >
          Subir imagen
        </Button>
        {atFreeLimit && (
          <Button variant="accent" onClick={onUpgrade}>
            Mejorar a Pro para escaneos ilimitados
          </Button>
        )}
      </div>
    </div>
  );
}
