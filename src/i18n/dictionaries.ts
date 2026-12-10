import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { dictionaryFor } from "./dict";
import { isLocale, type Locale } from "./config";

/** Langue de la page courante, lue depuis le segment /[lang]. */
export async function getLocale(): Promise<Locale> {
  const value = await lang();
  if (!isLocale(value)) notFound();
  return value;
}

/** Langue et dictionnaire de la page courante (Server Components). */
export async function getI18n() {
  const locale = await getLocale();
  return { locale, dict: dictionaryFor(locale) };
}
