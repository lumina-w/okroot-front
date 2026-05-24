import { useRef, useState } from "react";
import { Upload, FileText, AlertTriangle } from "lucide-react";

import { Button } from "@/shared/ui";
import { parseShoppingCsv } from "@/features/shopping/lib/shoppingCsv";
import type {
  ShoppingCsvParseResult,
  ShoppingCsvRow,
} from "@/features/shopping/types/shopping";

interface UploadFormProps {
  onSubmit: (rows: ShoppingCsvRow[]) => Promise<void>;
  submitting?: boolean;
}

export function UploadForm({ onSubmit, submitting = false }: UploadFormProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [result, setResult] = useState<ShoppingCsvParseResult | null>(null);
  const [reading, setReading] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setFileName(file.name);
    setReading(true);
    try {
      const text = await file.text();
      setResult(parseShoppingCsv(text));
    } catch {
      setResult({ rows: [], errors: ["No se pudo leer el archivo."] });
    } finally {
      setReading(false);
    }
  };

  const canSubmit =
    !!result && result.rows.length > 0 && !submitting && !reading;

  return (
    <div className="flex flex-col gap-4">
      <input
        ref={inputRef}
        type="file"
        accept=".csv,text/csv"
        className="sr-only"
        aria-label="Elegir archivo CSV"
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-deep-20 bg-white px-6 py-10 text-center transition-colors duration-200 hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-lavender">
          <Upload size={24} strokeWidth={1.8} className="text-violet" />
        </span>
        <span className="font-display font-semibold text-display-sm text-deep">
          {fileName ? "Elegir otro archivo" : "Subir archivo CSV"}
        </span>
        <span className="font-sans text-caption text-muted">
          Columnas: name, quantity, unit, category
        </span>
      </button>

      {fileName && (
        <div className="flex items-center gap-2 font-sans text-body-sm text-deep">
          <FileText
            size={16}
            strokeWidth={1.8}
            className="text-muted shrink-0"
            aria-hidden="true"
          />
          <span className="truncate">{fileName}</span>
        </div>
      )}

      {result && (
        <div className="flex flex-col gap-2">
          {result.rows.length > 0 && (
            <p className="font-sans text-body-sm text-ok-text m-0">
              {result.rows.length} item{result.rows.length !== 1 ? "s" : ""}{" "}
              válido
              {result.rows.length !== 1 ? "s" : ""} listo
              {result.rows.length !== 1 ? "s" : ""} para agregar.
            </p>
          )}

          {result.errors.length > 0 && (
            <div className="rounded-xl border-hairline bg-stone px-4 py-3">
              <p className="flex items-center gap-1.5 font-sans text-body-sm font-semibold text-caution m-0 mb-1.5">
                <AlertTriangle size={16} strokeWidth={1.8} aria-hidden="true" />
                {result.errors.length} problema
                {result.errors.length !== 1 ? "s" : ""}
              </p>
              <ul className="m-0 flex list-disc flex-col gap-1 pl-5">
                {result.errors.map((err, i) => (
                  <li key={i} className="font-sans text-caption text-muted">
                    {err}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <Button
        onClick={() => result && void onSubmit(result.rows)}
        disabled={!canSubmit}
        aria-busy={submitting}
      >
        {submitting ? "Agregando…" : "Agregar a la lista"}
      </Button>
    </div>
  );
}
