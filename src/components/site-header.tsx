import Link from "next/link";
import { Logo } from "./logo";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <Link href="/" className="flex items-center gap-2.5 text-forest" aria-label="Gawahbonga, accueil">
          <Logo className="h-8 w-8" />
          <span className="font-display text-xl font-semibold">Gawahbonga</span>
        </Link>
        <nav className="flex items-center gap-1 text-sm font-medium sm:gap-2">
          <Link href="/#projets" className="hidden rounded-full px-3 py-2 text-ink/80 hover:bg-sand sm:inline-block">
            Projets
          </Link>
          <Link href="/foret" className="rounded-full px-3 py-2 text-ink/80 hover:bg-sand">
            La forêt
          </Link>
          <Link
            href="/donner"
            className="rounded-full bg-forest px-4 py-2 text-paper shadow-sm hover:bg-forest-2"
          >
            Donner
          </Link>
        </nav>
      </div>
    </header>
  );
}
