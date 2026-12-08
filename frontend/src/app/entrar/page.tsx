import type { Metadata } from "next";
import { PaginaDeAcesso } from "@/components/auth/PaginaDeAcesso";

export const metadata: Metadata = {
  title: "Entrar ou criar conta — ótimo",
};

export default function SignInPage() {
  return <PaginaDeAcesso />;
}
