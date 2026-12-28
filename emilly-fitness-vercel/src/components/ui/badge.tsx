import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wider uppercase transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-[var(--brand-primary)]/30 bg-[#FFF0F5] text-[var(--brand-accent)]",
        solid:
          "border-transparent bg-rose-gradient text-white",
        outline:
          "border-[rgba(216,117,154,0.35)] bg-white text-[#4A3B41]",
        success:
          "border-emerald-200 bg-emerald-50 text-emerald-700",
        warning:
          "border-amber-200 bg-amber-50 text-amber-800",
        info:
          "border-sky-200 bg-sky-50 text-sky-700",
        destructive:
          "border-red-200 bg-red-50 text-red-700",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
