import type { Metadata } from "next";
import "./globals.css";
import WhatsAppFlutuante from "./components/WhatsAppFlutuante";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.lamartinepaisagismo.com"),
  title: {
    default: "Lamartine Paisagismo | Revista Digital",
    template: "%s | Lamartine Paisagismo",
  },
  description:
    "Revista digital Lamartine Paisagismo. Projetos, arquitetura, jardins, paisagismo e natureza.",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Lamartine Paisagismo",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>
        {children}
        <WhatsAppFlutuante />
      </body>
    </html>
  );
}
