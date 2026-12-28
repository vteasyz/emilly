import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:pointer-events-none disabled:opacity-50 cursor-pointer [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-rose-gradient text-[#090708] btn-shimmer shadow-rose-glow hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0",
        secondary:
          "bg-[#1A1417] text-white border border-[rgba(226,182,194,0.3)] hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] hover:bg-[#231B1F]",
        outline:
          "border border-[rgba(226,182,194,0.45)] bg-transparent text-white hover:bg-[var(--brand-primary)]/12 hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)]",
        ghost:
          "text-[#E9DCE1] hover:text-[var(--brand-primary)] hover:bg-white/5",
        destructive:
          "bg-red-500/90 text-white hover:bg-red-500 shadow-lg shadow-red-950/50",
        link: "text-[var(--brand-primary)] underline-offset-4 hover:underline p-0 h-auto",
      },
      size: {
        default: "h-11 px-6 py-2",
        sm: "h-9 px-4 text-xs",
        lg: "h-12 px-8 text-base",
        xl: "h-14 px-9 text-base tracking-wide",
        icon: "h-10 w-10 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
