import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
  {
    // Variantes de estilo para el componente Badge
    variants: {
      variant: {
        default: "bg-neutral-900 text-white",
        secondary: "bg-neutral-100 text-neutral-700",
        success: "bg-emerald-100 text-emerald-800",
        danger: "bg-red-100 text-red-700",
        promo: "bg-rose-600 text-white",
      },
    },
    // Valor predeterminado
    defaultVariants: {
      variant: "default",
    },
  },
);

// Definición de las props del componente Badge
export interface BadgeProps
  // Permite pasar atributos HTML estándar para un elemento <span>
  extends
    React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

// Renderizar span con clases y props combinadas
export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
