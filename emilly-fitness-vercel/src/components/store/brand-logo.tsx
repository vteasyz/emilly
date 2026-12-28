import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  href?: string;
  className?: string;
}

export function BrandLogo({
  size = "md",
  showText = true,
  href = "/",
  className,
}: BrandLogoProps) {
  const imgSize =
    size === "sm"
      ? "h-9 w-9"
      : size === "lg"
      ? "h-12 w-12 sm:h-14 sm:w-14"
      : "h-9 w-9 sm:h-11 sm:w-11";

  const content = (
    <div className={cn("inline-flex items-center gap-2.5 sm:gap-3 group", className)}>
      <div
        className={cn(
          "relative shrink-0 overflow-hidden rounded-full border-2 border-[var(--brand-secondary)] bg-black p-[1px] shadow-rose-glow transition-transform duration-300 group-hover:scale-105",
          imgSize
        )}
      >
        <img
          src="/images/logo-emilly-fitness.jpg"
          alt="Logo Emilly Fitness"
          className="h-full w-full rounded-full object-cover"
        />
      </div>
      {showText && (
        <div className="flex flex-col leading-none">
          <span
            className={cn(
              "font-extrabold tracking-tight text-rose-metallic",
              size === "sm" ? "text-base" : size === "lg" ? "text-xl sm:text-2xl" : "text-base sm:text-lg"
            )}
          >
            Emilly Fitness
          </span>
          <span className="mt-0.5 text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8E707C]">
            Moda Fitness
          </span>
        </div>
      )}
    </div>
  );

  if (!href) return content;

  return (
    <Link href={href} className="focus:outline-none">
      {content}
    </Link>
  );
}
