import { en } from "./en";
import { fr, type Dictionary } from "./fr";
import type { Locale } from "./config";

export type { Dictionary };

const DICTIONARIES: Record<Locale, Dictionary> = { fr, en };

/** Dictionnaire d'une langue donnée. Utilisable partout côté serveur. */
export function dictionaryFor(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}
