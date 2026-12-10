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
    default: "Gawahbonga · Plantez un arbre à Lombok",
    template: "%s · Gawahbonga",
  },
  description:
    "Soutenez la fondation Gawahbonga à Bonga, Lombok : 80 000 arbres plantés en cinq ans, une école gratuite pour 400 élèves. Un arbre coûte 10 €.",
  openGraph: {
    title: "Gawahbonga · Plantez un arbre à Lombok",
    description:
      "Un arbre à 10 €, avec votre nom gravé dessus. Ou un don pour l'école, les jeunes filles et l'aquaponie.",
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
