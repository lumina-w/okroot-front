import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle, XCircle } from "lucide-react";

import { BrandMark } from "@/shared/ui";
import { usePageTitle } from "@/shared/lib/usePageTitle";
import { authApi } from "@/features/auth/api/authApi";

type ConfirmationState = "loading" | "success" | "error";

export default function ConfirmEmailPage() {
  usePageTitle("Confirmar email");
  const [params] = useSearchParams();
  const [state, setState] = useState<ConfirmationState>("loading");

  useEffect(() => {
    const uid = params.get("uid");
    const token = params.get("token");
    if (!uid || !token) {
      setState("error");
      return;
    }

    void authApi
      .confirmEmail({ uid, token })
      .then(() => setState("success"))
      .catch(() => setState("error"));
  }, [params]);

  const success = state === "success";
  const loading = state === "loading";

  return (
    <div className="screen min-h-dvh bg-cream flex flex-col items-center text-center px-6 pt-14 pb-10">
      <BrandMark size={36} className="mb-10" />
      <div
        className={`w-16 h-16 rounded-full grid place-items-center mb-5 ${success ? "bg-ok-bg" : "bg-stone"}`}
        aria-hidden="true"
      >
        {loading ? null : success ? (
          <CheckCircle size={32} color="var(--color-ok)" strokeWidth={1.8} />
        ) : (
          <XCircle size={32} color="var(--color-no)" strokeWidth={1.8} />
        )}
      </div>
      <h1 className="font-display font-semibold text-display-lg text-deep m-0 mb-2">
        {loading
          ? "Confirmando tu email…"
          : success
            ? "Email confirmado"
            : "No pudimos confirmar tu email"}
      </h1>
      <p className="font-sans text-body-md text-muted m-0 max-w-sm">
        {loading
          ? "Estamos validando tu enlace."
          : success
            ? "Tu cuenta ya está activa."
            : "El enlace puede haber expirado o no ser válido."}
      </p>
      {!loading && (
        <Link
          to="/login"
          className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-[14px] font-sans text-body-sm font-semibold tracking-[0.02em] text-white shadow-[0_8px_24px_-8px_rgb(148_51_234_/_0.55)] transition-[background-color,box-shadow,transform] hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 active:scale-[0.98]"
        >
          Ir a iniciar sesión
        </Link>
      )}
    </div>
  );
}
