import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/outfit/300.css";
import "@fontsource/outfit/400.css";
import "@fontsource/outfit/500.css";
import { ProvedoresDoApp } from "@/components/providers/ProvedoresDoApp";

export const metadata: Metadata = {
  title: "ótimo — mercado saudável",
  description: "Grãos, frutas, bebidas e lanches naturais com o estoque sempre à vista.",
};

export const viewport: Viewport = {
  themeColor: "#22C55E",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <ProvedoresDoApp>{children}</ProvedoresDoApp>
      </body>
    </html>
  );
}
