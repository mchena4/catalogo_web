"use client";

import { ArrowLeft, Lock, Mail } from "lucide-react";
import Link from "next/link";
import type { SubmitEventHandler } from "react";
import type { FieldErrors, UseFormRegister } from "react-hook-form";

import { inputClass, labelClass } from "@/components/admin/field";
import type { LoginValues } from "@/lib/admin-schemas";

interface LoginFormProps {
  register: UseFormRegister<LoginValues>;
  errors: FieldErrors<LoginValues>;
  isSubmitting: boolean;
  errorServidor: string | null;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
}

// Props para el form del login
export function LoginForm({
  register,
  errors,
  isSubmitting,
  errorServidor,
  onSubmit,
}: LoginFormProps) {
  return (
    // Volver a la tienda
    <div className="p-8 sm:p-10">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-neutral-500 transition hover:text-neutral-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver a la tienda
      </Link>

      <h2 className="mt-8 text-2xl font-semibold tracking-tight text-neutral-900">
        Iniciar sesión
      </h2>
      <p className="mt-1 text-sm text-neutral-500">
        Ingresá con tu cuenta de administrador.
      </p>

      {/* Form de login */}
      <form onSubmit={onSubmit} className="mt-8 space-y-5">
        <div>
          {/* Email */}
          <label htmlFor="email" className={labelClass}>
            Email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="admin@tienda.com"
              className={`${inputClass} pl-10`}
              {...register("email")}
            />
          </div>
          {/* Mostrar mensaje de error en email */}
          {errors.email && (
            <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
          )}
        </div>

        <div>
          {/* Contrasenia  */}
          <label htmlFor="password" className={labelClass}>
            Contraseña
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              className={`${inputClass} pl-10`}
              {...register("password")}
            />
            {/* Mensaje de error en contrasenia */}
          </div>
          {errors.password && (
            <p className="mt-1 text-xs text-red-600">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Mostrar mensaje de error de servidor */}
        {errorServidor && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorServidor}
          </p>
        )}

        {/* Iniciar sesion */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Ingresando…" : "Ingresar"}
        </button>
      </form>
    </div>
  );
}
