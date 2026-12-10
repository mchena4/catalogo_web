import { z } from "zod";

// Schema de login del panel de administracion
export const loginSchema = z.object({
  email: z.string().trim().min(1, "Ingresá tu email").email("Email inválido"),
  password: z.string().min(1, "Ingresá tu contraseña"),
});

export type LoginValues = z.infer<typeof loginSchema>;

// Schema en campos al crear un producto desde el panel de administracion
export const productoAdminSchema = z
  .object({
    nombre: z.string().trim().min(1, "Ingresá un nombre"),
    descripcion: z.string(),
    precio: z
      .string()
      .trim()
      .min(1, "Ingresá un precio")
      // Validar precio (numero positivo)
      .refine(
        (valor) => !Number.isNaN(Number(valor)) && Number(valor) >= 0,
        "Precio inválido",
      ),
    precio_promocional: z.string(),
    categoria: z.string().min(1, "Elegí una categoría"),
    disponible: z.boolean(),
    destacado: z.boolean(),
    orden: z.number().int().min(0, "El orden no puede ser negativo"),
  })
  // Validar precio (numero positivo)
  .refine(
    (valores) =>
      !valores.precio_promocional ||
      (!Number.isNaN(Number(valores.precio_promocional)) &&
        Number(valores.precio_promocional) >= 0),
    {
      path: ["precio_promocional"],
      message: "Precio promocional inválido",
    },
  )
  // Validar que el campo de precio promocional sea menor al precio normal del producto
  .refine(
    (valores) =>
      !valores.precio_promocional ||
      Number(valores.precio_promocional) < Number(valores.precio),
    {
      path: ["precio_promocional"],
      message: "Debe ser menor al precio normal",
    },
  );

export type ProductoAdminValues = z.infer<typeof productoAdminSchema>;

// Schema en campos de la configuracion de la tienda
export const configuracionSchema = z.object({
  nombre_tienda: z.string().trim().min(1, "Ingresá el nombre de la tienda"),
  whatsapp_numero: z.string(),
  whatsapp_mensaje_plantilla: z
    .string()
    .trim()
    .min(1, "Ingresá la plantilla del mensaje"),
  email: z.string().trim(),
  instagram: z.string().trim(),
  moneda: z.string().trim().min(1, "Ingresá la moneda"),
});

export type ConfiguracionValues = z.infer<typeof configuracionSchema>;
