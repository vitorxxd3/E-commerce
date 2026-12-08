import type { Metadata } from "next";
import { PaginaDeAdministracaoDeProdutos } from "@/components/admin/PaginaDeAdministracaoDeProdutos";

export const metadata: Metadata = {
  title: "Administração de produtos — ótimo",
};

export default function ProductAdministrationPage() {
  return <PaginaDeAdministracaoDeProdutos />;
}
