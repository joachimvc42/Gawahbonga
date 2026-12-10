"use client";

import { usePathname, useRouter } from "next/navigation";
import { LOCALE_COOKIE, type Locale } from "@/i18n/config";

/** Lien vers la même page dans l'autre langue. Garde les paramètres d'URL et mémorise le choix. */
export function LangSwitch({ target, label, title }: { target: Locale; label: string; title: string }) {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const rest = pathname.replace(/^\/(fr|en)(?=\/|$)/, "");
  const path = `/${target}${rest}`;

  return (
    <a
      href={path}
      hrefLang={target}
      lang={target}
      title={title}
      onClick={(e) => {
        e.preventDefault();
        document.cookie = `${LOCALE_COOKIE}=${target}; path=/; max-age=31536000; samesite=lax`;
        router.push(path + window.location.search + window.location.hash);
      }}
      className="whitespace-nowrap rounded-full border border-line px-3 py-2 text-ink/80 hover:bg-sand"
    >
      {label}
    </a>
  );
}
