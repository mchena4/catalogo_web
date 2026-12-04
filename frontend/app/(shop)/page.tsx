export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-neutral-50 p-8 text-center">
      <p className="text-sm font-medium uppercase tracking-[0.3em] text-neutral-500">
        Catálogo de Ropa
      </p>
      <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-neutral-900">
        Tu próxima prenda favorita está acá
      </h1>
      <p className="max-w-md text-neutral-600">
        Estamos preparando el catálogo. Muy pronto vas a poder elegir tus
        prendas y enviar tu pedido por WhatsApp.
      </p>
    </main>
  );
}
