import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { BrandMark, Button, Input, PasswordInput } from "@/shared/ui";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { usePageTitle } from "@/shared/lib/usePageTitle";
import { isApiError } from "@/shared/api";
import { GoogleSignInButton } from "@/features/auth/components/GoogleSignInButton";

const schema = z.object({
  email: z.string().email("Email no válido"),
  password: z.string().min(1, "La contraseña es requerida"),
});

type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  usePageTitle("Iniciar sesión");
  const navigate = useNavigate();
  const { login, googleLogin, loginMutation, googleMutation, isLogged, user } =
    useAuth();
  const isPending = loginMutation.isPending || googleMutation.isPending;
  const error = loginMutation.error ?? googleMutation.error;

  // Incomplete onboarding → finish it first; otherwise into the app.
  const destFor = (onboardingComplete?: boolean) =>
    onboardingComplete === false ? "/onboarding" : "/scanner";

  useEffect(() => {
    if (isLogged)
      navigate(destFor(user?.onboardingComplete), { replace: true });
  }, [isLogged, user, navigate]);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormData) => {
    try {
      const res = await login(values);
      navigate(destFor(res.user.onboardingComplete), { replace: true });
    } catch (err) {
      if (isApiError(err) && err.fields) {
        for (const [field, msgs] of Object.entries(err.fields)) {
          if (field === "email" || field === "password") {
            setError(field, { type: "server", message: msgs[0] });
          }
        }
      }
    }
  };

  const onGoogleCredential = async (credential: string) => {
    const res = await googleLogin({ credential });
    navigate(destFor(res.user.onboardingComplete), { replace: true });
  };

  return (
    <div className="screen min-h-dvh flex flex-col px-6 pt-[72px] pb-8 gap-7">
      <div className="flex flex-col items-center gap-3" aria-hidden="true">
        <BrandMark size={36} />
      </div>

      <div className="flex flex-col gap-1.5">
        <h1 className="t-display-xl">Bienvenida de vuelta</h1>
        <p className="t-body-md text-muted m-0">
          Entrá para retomar tu diario.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-3.5"
        aria-label="Formulario de inicio de sesión"
      >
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
          placeholder="••••••••"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />
        <Link
          to="/reset-password"
          className="font-sans text-body-sm font-medium text-violet self-start -mt-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet rounded"
          tabIndex={0}
        >
          ¿Olvidaste tu contraseña?
        </Link>

        {error && (
          <div
            role="alert"
            className="text-body-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2"
          >
            {error.message}
          </div>
        )}

        <div className="h-1" aria-hidden="true" />

        <Button type="submit" disabled={isPending} aria-busy={isPending}>
          {isPending ? "Ingresando…" : "Ingresar"}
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

        <Button
          variant="ghost"
          type="button"
          onClick={() => navigate("/register")}
        >
          Crear cuenta gratis
        </Button>
      </form>

      <div className="flex-1" aria-hidden="true" />
      <p className="t-tagline text-center" aria-hidden="true">
        Come limpio, vive libre.
      </p>
    </div>
  );
}
