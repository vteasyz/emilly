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
      ? "h-14 w-14"
      : "h-11 w-11";

  const content = (
    <div className={cn("inline-flex items-center gap-3 group", className)}>
      <div
        className={cn(
          "relative shrink-0 overflow-hidden rounded-full border border-[var(--brand-primary)]/50 bg-black p-[1.5px] shadow-[0_0_20px_-4px_rgba(248,200,220,0.45)] transition-transform duration-300 group-hover:scale-105",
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
              "font-bold tracking-tight text-rose-metallic",
              size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-lg"
            )}
          >
            Emilly Fitness
          </span>
          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.26em] text-[var(--brand-metallic)]">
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
