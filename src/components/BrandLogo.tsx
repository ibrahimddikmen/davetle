import Image from "next/image";
import Link from "next/link";

type BrandLogoProps = {
  size?: "header" | "footer";
};

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps["size"]>, string> = {
  header: "h-16 w-auto sm:h-20",
  footer: "h-14 w-auto opacity-90",
};

export function BrandLogo({ size = "header" }: BrandLogoProps) {
  return (
    <Link
      href="/"
      className="group inline-flex items-center rounded-2xl px-1.5 py-1 transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9A7422]/40"
      aria-label="Davetle Ana Sayfa"
    >
      <Image
        src="/logo.png"
        alt="Davetle E-Davetiye"
        width={552}
        height={487}
        priority={size === "header"}
        className={`${SIZE_CLASSES[size]} object-contain drop-shadow-[0_2px_10px_rgba(154,116,34,0.12)] transition-transform duration-300 ease-out group-hover:scale-[1.03]`}
      />
    </Link>
  );
}
