import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ArrowRight } from 'lucide-react';
import axios from 'axios';

import { Button, Input } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';
import { usePageTitle } from '@/lib/usePageTitle';
import { isApiError } from '@/lib/api';

const schema = z
  .object({
    name:            z.string().min(2, 'El nombre es requerido'),
    email:           z.string().email('Email no válido'),
    password:        z.string().min(8, 'Mínimo 8 caracteres'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  });

type FormData = z.infer<typeof schema>;

function parseRegisterError(err: unknown): string {
  if (!axios.isAxiosError(err)) {
    return 'Error inesperado. Intentá de nuevo.';
  }
  if (!err.response) {
    return 'Error de conexión. Verificá tu internet.';
  }
  const status = err.response.status;
  const data = err.response.data as
    | { detail?: string; email?: string[]; password?: string[] }
    | undefined;

  if (status === 409) return 'Ese email ya está registrado.';
  if (status === 429) return 'Demasiados intentos. Esperá unos minutos.';

  if (data?.detail) return data.detail;
  if (data?.email?.[0]) return data.email[0];
  if (data?.password?.[0]) return data.password[0];
  if (status === 400) return 'Revisá los datos e intentá de nuevo.';

  return 'No se pudo crear la cuenta. Intentá de nuevo.';
}

export default function RegisterPage() {
  usePageTitle('Crear cuenta');
<<<<<<< HEAD
  const navigate = useNavigate();
  const { register: registerUser, registerMutation } = useAuth();
  const { isPending, error } = registerMutation;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async ({ email, name, password }: FormData) => {
    try {
      await registerUser({ email, name, password });
      navigate('/onboarding', { replace: true });
    } catch (err) {
      if (isApiError(err)) {
        if (err.fields) {
          for (const [field, msgs] of Object.entries(err.fields)) {
            if (field === 'email' || field === 'password' || field === 'name') {
              setError(field as 'email' | 'password' | 'name', {
                type: 'server',
                message: msgs[0],
              });
            }
          }
        } else if (err.field === 'email' || err.field === 'password' || err.field === 'name') {
          setError(err.field, { type: 'server', message: err.message });
        }
      }
    }
  };

  return (
    <div className="screen min-h-dvh flex flex-col px-6 pt-[60px] pb-8 gap-[22px]">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1 font-sans text-body-sm font-medium text-deep self-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet rounded"
        aria-label="Volver a inicio de sesión"
      >
        <ChevronLeft size={16} color="var(--color-deep)" strokeWidth={1.8} aria-hidden="true" />
        Volver
      </button>

      <div className="flex flex-col gap-1.5">
        <h1 className="t-display-xl">Crear cuenta</h1>
        <p className="t-body-md text-muted m-0">Gratis. Sin tarjeta. Sin excusas.</p>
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
          {...register('name')}
        />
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
          placeholder="Mínimo 8 caracteres"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Input
          label="Confirmar contraseña"
          type="password"
          placeholder="Repetí la contraseña"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        {error && !error.fields && !error.field && (
          <div
            role="alert"
            className="text-body-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2"
          >
            {error.message}
          </div>
        )}

        <div className="h-1" aria-hidden="true" />

        {error && <Alert variant="destructive">{error}</Alert>}

        <Button
          type="submit"
          disabled={isPending}
          aria-busy={isPending}
          icon={<ArrowRight size={16} color="var(--color-cream)" strokeWidth={1.8} />}
        >
          {isPending ? 'Creando cuenta…' : 'Crear cuenta y continuar'}
        </Button>
      </form>

      <div className="flex-1" aria-hidden="true" />
      <p className="font-sans text-caption text-muted text-center m-0">
        Al crear cuenta aceptás los{' '}
        <a href="/terms" className="text-violet font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet rounded">
          términos
        </a>{' '}
        y la{' '}
        <a href="/privacy" className="text-violet font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet rounded">
          política de privacidad
        </a>
        .
      </p>
    </div>
  );
}
