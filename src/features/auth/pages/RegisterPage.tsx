import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeft, ArrowRight } from "lucide-react";

import { Button, Input, PasswordInput } from "@/shared/ui";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { usePageTitle } from "@/shared/lib/usePageTitle";
import { isApiError } from "@/shared/api";
import { GoogleSignInButton } from "@/features/auth/components/GoogleSignInButton";

const schema = z
  .object({
    name: z.string().min(2, "El nombre es requerido"),
    email: z.string().email("Email no válido"),
    password: z.string().min(8, "Mínimo 8 caracteres"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  usePageTitle("Crear cuenta");
  const navigate = useNavigate();
  const {
    register: registerUser,
    googleLogin,
    registerMutation,
    googleMutation,
  } = useAuth();
  const isPending = registerMutation.isPending || googleMutation.isPending;
  const error = registerMutation.error ?? googleMutation.error;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async ({ email, password, name }: FormData) => {
    try {
      await registerUser({ email, name, password });
      navigate("/onboarding", { replace: true });
    } catch (err) {
      if (isApiError(err)) {
        if (err.fields) {
          for (const [field, msgs] of Object.entries(err.fields)) {
            if (field === "email" || field === "password" || field === "name") {
              setError(field as "email" | "password" | "name", {
                type: "server",
                message: msgs[0],
              });
            }
          }
        } else if (
          err.field === "email" ||
          err.field === "password" ||
          err.field === "name"
        ) {
          setError(err.field, { type: "server", message: err.message });
        }
      }
    }
  };

  const onGoogleCredential = async (credential: string) => {
    const res = await googleLogin({ credential });
    navigate(res.user.onboardingComplete ? "/scanner" : "/onboarding", {
      replace: true,
    });
  };

  return (
    <div className="screen min-h-dvh flex flex-col px-6 pt-[60px] pb-8 gap-[22px]">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1 font-sans text-body-sm font-medium text-deep self-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet rounded"
        aria-label="Volver a inicio de sesión"
      >
        <ChevronLeft
          size={16}
          color="var(--color-deep)"
          strokeWidth={1.8}
          aria-hidden="true"
        />
        Volver
      </button>

      <div className="flex flex-col gap-1.5">
        <h1 className="t-display-xl">Crear cuenta</h1>
        <p className="t-body-md text-muted m-0">
          Gratis. Sin tarjeta. Sin excusas.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-3.5"
        aria-label="Formulario de registro"
      >
        <Input
          label="Nombre"
          type="text"
          placeholder="Ana"
          autoComplete="given-name"
          error={errors.name?.message}
          {...register("name")}
        />
        <Input
          label="Email"
          type="email"
          placeholder="tu@email.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <PasswordInput
          label="Contraseña"
          placeholder="Mínimo 8 caracteres"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register("password")}
        />
        <PasswordInput
          label="Confirmar contraseña"
          placeholder="Repetí la contraseña"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        {error && (
          <div
            role="alert"
            className="text-body-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2"
          >
            {error.message}
          </div>
        )}

        <div className="h-1" aria-hidden="true" />

        <Button
          type="submit"
          disabled={isPending}
          aria-busy={isPending}
          icon={
            <ArrowRight
              size={16}
              color="var(--color-cream)"
              strokeWidth={1.8}
            />
          }
        >
          {isPending ? "Creando cuenta…" : "Crear cuenta y continuar"}
        </Button>

        <div className="flex items-center gap-3 my-2" aria-hidden="true">
          <div className="flex-1 h-[0.5px] bg-border" />
          <span className="t-micro">o</span>
          <div className="flex-1 h-[0.5px] bg-border" />
        </div>

        <GoogleSignInButton
          onCredential={onGoogleCredential}
          disabled={isPending}
        />
      </form>

      <div className="flex-1" aria-hidden="true" />
      <p className="font-sans text-caption text-muted text-center m-0">
        Al crear cuenta aceptas los{" "}
        <Link
          to="/terms"
          className="text-violet font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet rounded"
        >
          términos
        </Link>{" "}
        y la{" "}
        <Link
          to="/privacy"
          className="text-violet font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet rounded"
        >
          política de privacidad
        </Link>
        .
      </p>
    </div>
  );
}
