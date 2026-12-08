import type { ReactNode } from "react";
import { EstruturaDaLoja } from "@/components/layout/EstruturaDaLoja";

export default function StoreLayout({ children }: { children: ReactNode }) {
  return <EstruturaDaLoja>{children}</EstruturaDaLoja>;
}
