import Image from "next/image";

/** Logo officiel de la Gawah Bonga Foundation (public/logo-gbf.png). */
export function Logo({ className, preload }: { className?: string; preload?: boolean }) {
  return (
    <Image
      src="/logo-gbf.png"
      alt=""
      width={256}
      height={256}
      preload={preload}
      className={`rounded-full ${className ?? ""}`}
    />
  );
}
