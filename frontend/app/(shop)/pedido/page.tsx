import { PedidoClient } from "./pedido-client";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function PedidoPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const raw = params.p;
  const encoded = Array.isArray(raw) ? (raw[0] ?? null) : (raw ?? null);

  return <PedidoClient encoded={encoded} />;
}
