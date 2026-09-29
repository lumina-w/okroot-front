import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle } from "lucide-react";

import {
  Alert,
  BackButton,
  BrandMark,
  Button,
  Input,
  PasswordInput,
} from "@/shared/ui";
import { usePageTitle } from "@/shared/lib/usePageTitle";
import { authApi } from "@/features/auth/api/authApi";
import { isApiError } from "@/shared/api";

const requestSchema = z.object({
  email: z.string().email("Ingresá un email válido"),
});

const confirmSchema = z
  .object({
    password: z.string().min(8, "Mínimo 8 caracteres"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

type RequestFormData = z.infer<typeof requestSchema>;
type ConfirmFormData = z.infer<typeof confirmSchema>;

export default function ResetPasswordPage() {
  usePageTitle("Recuperar contraseña");
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const uid = searchParams.get("uid");
  const token = searchParams.get("token");
  const isConfirming = Boolean(uid && token);
  const hasIncompleteLink = Boolean(uid || token) && !isConfirming;
  const [sent, setSent] = useState(false);
  const [sentEmail, setSentEmail] = useState("");
  const [resetComplete, setResetComplete] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register: registerRequest,
    handleSubmit: handleRequestSubmit,
    formState: { errors: requestErrors, isSubmitting: isRequesting },
  } = useForm<RequestFormData>({ resolver: zodResolver(requestSchema) });

  const {
    register: registerConfirm,
    handleSubmit: handleConfirmSubmit,
    formState: { errors: confirmErrors, isSubmitting: isConfirmingRequest },
  } = useForm<ConfirmFormData>({ resolver: zodResolver(confirmSchema) });

  const onRequest = async (data: RequestFormData) => {
    setServerError(null);
    try {
      await authApi.passwordReset({ email: data.email });
      setSentEmail(data.email);
      setSent(true);
    } catch (error) {
      setServerError(
        isApiError(error) ? error.message : "No pudimos enviar el enlace.",
      );
    }
  };

  const onConfirm = async (data: ConfirmFormData) => {
    if (!uid || !token) return;
    setServerError(null);
    try {
      await authApi.passwordResetConfirm({
        uid,
        token,
        new_password: data.password,
      });
      setResetComplete(true);
    } catch (error) {
      setServerError(
        isApiError(error)
          ? error.message
          : "No pudimos restablecer la contraseña.",
      );
    }
  };

  return (
    <div className="screen min-h-dvh bg-cream flex flex-col px-6 pt-14 pb-10">
      <div className="mb-6">
        <BackButton to="/login" label="Volver al inicio" />
      </div>

      <BrandMark size={36} className="mb-8" />

      {hasIncompleteLink ? (
        <div className="flex flex-col gap-5">
          <Alert>El enlace de recuperación está incompleto.</Alert>
          <Button onClick={() => navigate("/reset-password")}>
            Solicitar otro enlace
          </Button>
        </div>
      ) : isConfirming && !resetComplete ? (
        <>
          <div className="mb-6">
            <h1 className="t-display-lg mb-2">Creá una contraseña nueva</h1>
            <p className="m-0 font-sans text-body-md text-muted">
              Usá al menos 8 caracteres y guardala en un lugar seguro.
            </p>
          </div>

          <form
            onSubmit={handleConfirmSubmit(onConfirm)}
            noValidate
            className="flex flex-col gap-4"
            aria-label="Formulario para crear una contraseña nueva"
          >
            <PasswordInput
              label="Contraseña nueva"
              placeholder="Mínimo 8 caracteres"
              autoComplete="new-password"
              error={confirmErrors.password?.message}
              {...registerConfirm("password")}
            />
            <PasswordInput
              label="Confirmar contraseña"
              placeholder="Repetí la contraseña"
              autoComplete="new-password"
              error={confirmErrors.confirmPassword?.message}
              {...registerConfirm("confirmPassword")}
            />
            {serverError ? <Alert>{serverError}</Alert> : null}
            <Button
              type="submit"
              disabled={isConfirmingRequest}
              aria-busy={isConfirmingRequest}
            >
              {isConfirmingRequest ? "Guardando…" : "Guardar contraseña"}
            </Button>
          </form>
        </>
      ) : resetComplete ? (
        <div
          className="flex flex-col items-center gap-4 pt-4 text-center"
          role="status"
          aria-live="polite"
        >
          <div className="grid h-16 w-16 place-items-center rounded-full bg-ok-bg">
            <CheckCircle size={32} color="var(--color-ok)" strokeWidth={1.8} />
          </div>
          <div>
            <h1 className="t-display-lg mb-2">Contraseña actualizada</h1>
            <p className="m-0 font-sans text-body-md text-muted">
              Ya podés iniciar sesión con tu contraseña nueva.
            </p>
          </div>
          <Button onClick={() => navigate("/login")}>
            Iniciar sesión
          </Button>
        </div>
      ) : !sent ? (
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
            onSubmit={handleRequestSubmit(onRequest)}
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
              error={requestErrors.email?.message}
              {...registerRequest("email")}
            />

            {serverError ? <Alert>{serverError}</Alert> : null}

            <Button
              type="submit"
              disabled={isRequesting}
              aria-busy={isRequesting}
            >
              {isRequesting ? "Enviando…" : "Enviar enlace"}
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
