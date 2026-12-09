import Image from "next/image";
import Link from "next/link";

export function BrandLogo() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2 focus:outline-none"
      aria-label="Davetle Ana Sayfa"
    >
      <Image
        src="/logo.jpg"
        alt="Davetle E-Davetiye"
        width={64}
        height={64}
        priority
        className="h-14 w-14 rounded-xl object-contain mix-blend-multiply sm:h-16 sm:w-16"
      />
    </Link>
  );
}
