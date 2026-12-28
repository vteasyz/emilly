import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wider uppercase transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-[var(--brand-primary)]/40 bg-[var(--brand-primary)]/15 text-[var(--brand-primary)]",
        solid:
          "border-transparent bg-rose-gradient text-[#090708]",
        outline:
          "border-[rgba(226,182,194,0.3)] text-[#E9DCE1]",
        success:
          "border-emerald-400/35 bg-emerald-500/15 text-emerald-300",
        warning:
          "border-amber-400/35 bg-amber-500/15 text-amber-300",
        info:
          "border-sky-400/35 bg-sky-500/15 text-sky-300",
        destructive:
          "border-red-400/35 bg-red-500/15 text-red-300",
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
