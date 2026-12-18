// Panel de login con informacion
export function LoginBrandingPanel() {
  return (
    <div className="hidden flex-col justify-between bg-neutral-950 p-10 text-white lg:flex">
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.25em] text-neutral-500">
          Catálogo
        </p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">
          Panel de administración
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-400">
          Gestioná productos, categorías, talles, colores, imágenes y la
          configuración de la tienda desde un solo lugar.
        </p>
      </div>
      <p className="text-xs text-neutral-500">
        Acceso exclusivo para personal autorizado.
      </p>
    </div>
  );
}
