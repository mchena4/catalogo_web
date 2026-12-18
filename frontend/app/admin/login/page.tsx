"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { loginAdmin, mensajeError } from "@/lib/admin-api";
import { useAdminAuthStore } from "@/lib/admin-auth-store";
import { loginSchema, type LoginValues } from "@/lib/admin-schemas";
import { useMounted } from "@/hooks/use-mounted";
import { LoginBrandingPanel } from "@/components/admin/login-panel";
import { LoginForm } from "@/components/admin/login-form";

export default function AdminLoginPage() {
  // Funciones para gestionar login
  const router = useRouter();
  const mounted = useMounted();
  const access = useAdminAuthStore((state) => state.access);
  const setSession = useAdminAuthStore((state) => state.setSession);
  const [errorServidor, setErrorServidor] = useState<string | null>(null);

  // Validar errores
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  // Redirigir a admin cuando se cargan los datos del login
  useEffect(() => {
    if (mounted && access) {
      router.replace("/admin");
    }
  }, [access, mounted, router]);

  // Iniciar sesion
  const onSubmit = async (values: LoginValues) => {
    setErrorServidor(null);
    try {
      // Guardar datos de la sesion y redirigir a ruta admin
      const session = await loginAdmin(values.email, values.password);
      setSession(session);
      router.replace("/admin");
    } catch (error) {
      setErrorServidor(mensajeError(error));
    }
  };

  // Estado de carga mientras se monta el componente
  if (!mounted || access) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-100">
        <p className="text-sm text-neutral-500">Cargando…</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-100 px-4 py-10">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-xl lg:grid-cols-2">
        <LoginBrandingPanel />
        <LoginForm
          register={register}
          errors={errors}
          isSubmitting={isSubmitting}
          errorServidor={errorServidor}
          onSubmit={handleSubmit(onSubmit)}
        />
      </div>
    </div>
  );
}
