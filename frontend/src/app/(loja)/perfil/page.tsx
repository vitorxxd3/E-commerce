import type { Metadata } from "next";
import { EditorDePerfil } from "@/components/profile/EditorDePerfil";

export const metadata: Metadata = {
  title: "Meu perfil — ótimo",
};

export default function ProfilePage() {
  return <EditorDePerfil />;
}
