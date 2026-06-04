import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle } from "lucide-react";

import { BrandMark, Button, Input, BackButton } from "@/shared/ui";
import { usePageTitle } from "@/shared/lib/usePageTitle";
import { authApi } from "@/features/auth/api/authApi";

const schema = z.object({
  email: z.string().email("Ingresá un email válido"),
});

type FormData = z.infer<typeof schema>;

export default function ResetPasswordPage() {
  usePageTitle("Recuperar contraseña");
  const [sent, setSent] = useState(false);
  const [sentEmail, setSentEmail] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    await authApi.passwordReset({ email: data.email });
    setSentEmail(data.email);
    setSent(true);
  };

  return (
    <div className="screen min-h-dvh bg-cream flex flex-col px-6 pt-14 pb-10">
      <div className="mb-6">
        <BackButton to="/login" label="Volver al inicio" />
      </div>

      <BrandMark size={96} className="mb-8" />

      {!sent ? (
        <>
          <div className="mb-6">
            <h1 className="font-display font-semibold text-display-lg text-deep m-0 mb-2 leading-[1.15]">
              Recuperar contraseña
            </h1>
            <p className="font-sans text-body-md text-muted m-0">
              Ingresá tu email y te enviamos un enlace para restablecer tu
              contraseña.
            </p>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="flex flex-col gap-4"
            aria-label="Formulario de recuperación de contraseña"
          >
            <Input
              label="Email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="vos@ejemplo.com"
              error={errors.email?.message}
              {...register("email")}
            />

            <Button
              type="submit"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
            >
              {isSubmitting ? "Enviando…" : "Enviar enlace"}
            </Button>
          </form>
        </>
      ) : (
        <div
          className="flex flex-col items-center text-center gap-4 pt-4"
          role="status"
          aria-live="polite"
        >
          <div
            className="w-16 h-16 rounded-full bg-ok-bg grid place-items-center"
            aria-hidden="true"
          >
            <CheckCircle size={32} color="var(--color-ok)" strokeWidth={1.8} />
          </div>
          <div>
            <h1 className="font-display font-semibold text-display-lg text-deep m-0 mb-2 leading-[1.15]">
              Revisa tu email
            </h1>
            <p className="font-sans text-body-md text-muted m-0">
              Enviamos un enlace a{" "}
              <strong className="font-semibold text-text">{sentEmail}</strong>.
              Si no lo encuentras, revisa la carpeta de spam.
            </p>
          </div>
          <Link
            to="/login"
            className="font-sans font-semibold text-body-sm text-violet focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet rounded"
          >
            Volver al inicio de sesión
          </Link>
        </div>
      )}
    </div>
  );
}
