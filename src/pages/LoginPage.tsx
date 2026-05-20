import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

import { BrandMark, Button, Input } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';
import { usePageTitle } from '@/lib/usePageTitle';
import { isApiError } from '@/lib/api';

const schema = z.object({
  email:    z.string().email('Email no válido'),
  password: z.string().min(1, 'La contraseña es requerida'),
});

type FormData = z.infer<typeof schema>;

function parseLoginError(err: unknown): string {
  if (!axios.isAxiosError(err)) {
    return 'Error inesperado. Intentá de nuevo.';
  }
  if (!err.response) {
    return 'Error de conexión. Verificá tu internet.';
  }
  if (err.response.status === 429) {
    return 'Demasiados intentos. Esperá 10 minutos.';
  }
  const detail = (err.response.data as { detail?: string } | undefined)?.detail;
  return detail ?? 'Email o contraseña incorrectos.';
}

export default function LoginPage() {
  usePageTitle('Iniciar sesión');
  const navigate = useNavigate();
  const { login, loginMutation, isLogged } = useAuth();
  const { isPending, error } = loginMutation;

  useEffect(() => {
    if (isLogged) navigate('/scanner', { replace: true });
  }, [isLogged, navigate]);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    try {
      await login(data);
      navigate('/scanner', { replace: true });
    } catch (err) {
      if (isApiError(err)) {
        if (err.fields) {
          for (const [field, msgs] of Object.entries(err.fields)) {
            if (field === 'email' || field === 'password') {
              setError(field, { type: 'server', message: msgs[0] });
            }
          }
        } else if (err.field === 'email' || err.field === 'password') {
          setError(err.field, { type: 'server', message: err.message });
        }
      }
    }
  };

  return (
    <div className="screen min-h-dvh flex flex-col px-6 pt-[72px] pb-8 gap-7">
      <div className="flex flex-col items-center gap-3" aria-hidden="true">
        <BrandMark size={96} />
        <span className="font-display font-bold text-[28px] text-deep tracking-[-0.02em]">
          Root
        </span>
      </div>

      <div className="flex flex-col gap-1.5">
        <h1 className="t-display-xl">Bienvenida de vuelta</h1>
        <p className="t-body-md text-muted m-0">Entrá para retomar tu diario.</p>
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
          {...register('email')}
        />
        <Input
          label="Contraseña"
          type="password"
          placeholder="••••••••"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Link
          to="/reset-password"
          className="font-sans text-body-sm font-medium text-violet self-start -mt-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet rounded"
          tabIndex={0}
        >
          ¿Olvidaste tu contraseña?
        </Link>

        {error && !error.fields && !error.field && (
          <div
            role="alert"
            className="text-body-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2"
          >
            {error.message}
          </div>
        )}

        <div className="h-1" aria-hidden="true" />

        <Button type="submit" disabled={isPending} aria-busy={isPending}>
          {isPending ? 'Ingresando…' : 'Ingresar'}
        </Button>

        <div className="flex items-center gap-3 my-2" aria-hidden="true">
          <div className="flex-1 h-[0.5px] bg-border" />
          <span className="t-micro">o</span>
          <div className="flex-1 h-[0.5px] bg-border" />
        </div>

        <Button
          variant="ghost"
          type="button"
          onClick={() => navigate('/register')}
        >
          Crear cuenta gratis
        </Button>
      </form>

      <div className="flex-1" aria-hidden="true" />
      <p className="t-tagline text-center" aria-hidden="true">
        Comé limpio. Vivé libre.
      </p>
    </div>
  );
}
