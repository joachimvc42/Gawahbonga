import { NextResponse, type NextRequest } from "next/server";
import { isAdminAuthorization } from "@/lib/admin-auth";
import { LOCALE_COOKIE, isLocale, pickLocale } from "@/i18n/config";

const ADMIN_PATH = /^\/(?:(?:fr|en)\/)?admin(?:\/|$)/;

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Espace fondation : mot de passe obligatoire.
  if (ADMIN_PATH.test(pathname) && !isAdminAuthorization(request.headers.get("authorization"))) {
    return new NextResponse("Accès réservé à la fondation.", {
      status: 401,
      headers: { "WWW-Authenticate": 'Basic realm="Gawah Bonga admin", charset="UTF-8"' },
    });
  }
  if (pathname === "/admin") {
    return NextResponse.redirect(new URL("/fr/admin", request.url));
  }
  if (pathname.startsWith("/admin/")) return NextResponse.next();

  // 2. Pages déjà préfixées par une langue.
  if (isLocale(pathname.split("/")[1])) return NextResponse.next();

  // 3. Sinon : langue choisie (cookie), puis langue du navigateur.
  const cookie = request.cookies.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(cookie) ? cookie : pickLocale(request.headers.get("accept-language"));
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Tout sauf l'API, les fichiers internes de Next.js et les fichiers statiques.
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
