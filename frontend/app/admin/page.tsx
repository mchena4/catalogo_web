export default function AdminHomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-neutral-950 p-8 text-center text-neutral-100">
      <p className="text-xs font-medium uppercase tracking-[0.3em] text-neutral-500">
        Administración
      </p>
      <h1 className="text-3xl font-semibold">Panel de administracion</h1>
      <p className="max-w-sm text-neutral-400">
        Panel de gestión de productos, categorías, talles y colores
      </p>
    </main>
  );
}
