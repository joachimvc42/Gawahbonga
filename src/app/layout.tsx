import type { Metadata } from "next";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/inter";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Gawah Bonga Foundation · Adoptez un arbre à Lombok",
    template: "%s · Gawah Bonga",
  },
  description:
    "Soutenez la Gawah Bonga Foundation à Lombok : plus de 75 000 arbres plantés sur le mont Bonga depuis 2021 et plus de 400 élèves boursiers. Un arbre coûte 10 €, avec votre nom gravé dessus.",
  icons: { icon: "/logo-gbf.png" },
  openGraph: {
    title: "Gawah Bonga Foundation · Adoptez un arbre à Lombok",
    description:
      "Un arbre à 10 €, avec votre nom gravé dessus. Ou un don pour les enseignants, l'école, les jeunes filles et l'aquaponie.",
    locale: "fr_FR",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className="h-full">
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
