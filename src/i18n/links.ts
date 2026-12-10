import { LOCALES, type Locale } from "./config";

/** Lien interne préfixé par la langue : href("en", "/donner?projet=arbres"). */
export function href(locale: Locale, path: string): string {
  if (path.startsWith("#")) return `/${locale}${path}`;
  return `/${locale}${path === "/" ? "" : path}`;
}

/** Balises canonical + hreflang pour une page donnée (chemin sans langue). */
export function alternates(locale: Locale, path: string) {
  return {
    canonical: href(locale, path || "/"),
    languages: Object.fromEntries([
      ...LOCALES.map((l) => [l, href(l, path || "/")]),
      ["x-default", href("en", path || "/")],
    ]),
  };
}
