import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { site } from "@/content/site";

type BrandLogoProps = {
  tone?: "ink" | "paper";
  variant?: "header" | "footer" | "menu";
  href?: string | null;
  onClick?: () => void;
};

export function BrandLogo({
  tone = "ink",
  variant = "header",
  href = "/",
  onClick,
}: BrandLogoProps) {
  const content = (
    <>
      <span className="brand-mark" aria-hidden="true">
        <Image
          src="/brand/emblem.png"
          alt=""
          width={760}
          height={732}
          sizes="(max-width: 860px) 42px, 48px"
          quality={90}
          priority={variant === "header"}
        />
      </span>
      <span className="brand-copy">
        <span className="brand-cm">CM</span>
        <span className="brand-name">Multiservicios</span>
      </span>
    </>
  );

  const className = clsx(
    "brand",
    `brand--${tone}`,
    `brand--${variant}`,
  );

  if (!href) {
    return <div className={className}>{content}</div>;
  }

  return (
    <Link
      href={href}
      className={className}
      aria-label={`${site.name}, inicio`}
      onClick={onClick}
    >
      {content}
    </Link>
  );
}
