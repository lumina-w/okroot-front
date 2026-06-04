import { useNavigate, useSearchParams } from "react-router-dom";
import { XCircle } from "lucide-react";

import { MainLayout } from "@/shared/layout/MainLayout";
import { Header, Button } from "@/shared/ui";
import { usePageTitle } from "@/shared/lib/usePageTitle";

const REASON_MESSAGE: Record<string, string> = {
  cancelled: "Cancelaste el pago. No se te cobró nada.",
  canceled: "Cancelaste el pago. No se te cobró nada.",
  failed: "No pudimos procesar el pago. Prueba con otro medio.",
  rejected: "El pago fue rechazado. Prueba con otro medio.",
};

export default function PaymentError() {
  usePageTitle("Pago no completado");
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const reason = params.get("reason") ?? "";
  const message =
    REASON_MESSAGE[reason] ?? "El pago no se completó. Intenta de nuevo.";

  return (
    <MainLayout>
      <Header eyebrow="Pago" title="No completado" />

      <div className="flex flex-col items-center gap-5 px-6 pt-10 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-no-bg">
          <XCircle
            size={36}
            strokeWidth={1.8}
            className="text-no-text"
            aria-hidden="true"
          />
        </span>
        <div role="alert">
          <h2 className="m-0 font-display text-display-md font-bold text-deep">
            Pago no completado
          </h2>
          <p className="mt-2 mb-0 max-w-[32ch] font-sans text-body-sm text-muted">
            {message}
          </p>
        </div>

        <div className="flex w-full max-w-sm flex-col gap-2">
          <Button variant="primary" onClick={() => navigate("/upgrade")}>
            Intentar de nuevo
          </Button>
          <Button variant="ghost" onClick={() => navigate("/diario")}>
            Volver al diario
          </Button>
        </div>
      </div>
    </MainLayout>
  );
}
