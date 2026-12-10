// Authentification HTTP Basic pour l'espace /admin.
// Identifiant : ADMIN_USER (par défaut « fondation »), mot de passe : ADMIN_PASSWORD.
// Sans ADMIN_PASSWORD, l'espace admin est fermé.

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function isAdminAuthorization(header: string | null | undefined): boolean {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || !header?.startsWith("Basic ")) return false;
  let decoded: string;
  try {
    decoded = atob(header.slice(6));
  } catch {
    return false;
  }
  const sep = decoded.indexOf(":");
  if (sep < 0) return false;
  const user = decoded.slice(0, sep);
  const pass = decoded.slice(sep + 1);
  const expectedUser = process.env.ADMIN_USER || "fondation";
  return safeEqual(user, expectedUser) && safeEqual(pass, password);
}
