import type { Metadata } from "next";
import { ListaDeHistoricoDePedidos } from "@/components/orders/ListaDeHistoricoDePedidos";

export const metadata: Metadata = {
  title: "Meus pedidos — ótimo",
};

export default function OrdersPage() {
  return <ListaDeHistoricoDePedidos />;
}
