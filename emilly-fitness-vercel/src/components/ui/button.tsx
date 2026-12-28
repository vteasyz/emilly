import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:pointer-events-none disabled:opacity-50 cursor-pointer [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "bg-rose-gradient text-white btn-shimmer shadow-rose-glow hover:brightness-105 hover:-translate-y-0.5 active:translate-y-0",
        whatsapp:
          "bg-[#1FBF5B] text-white shadow-[0_10px_24px_-8px_rgba(31,191,91,0.55)] hover:bg-[#19AD50] hover:-translate-y-0.5 active:translate-y-0 btn-shimmer",
        secondary:
          "bg-[#FFF0F5] text-[#1F171A] border border-[rgba(216,117,154,0.28)] hover:border-[var(--brand-primary)] hover:bg-[#FCE3EC]",
        outline:
          "border border-[rgba(216,117,154,0.42)] bg-white text-[#1F171A] hover:bg-[#FFF0F5] hover:border-[var(--brand-primary)] hover:text-[var(--brand-accent)]",
        ghost:
          "text-[#4A3B41] hover:text-[var(--brand-accent)] hover:bg-[#FFF0F5]",
        destructive:
          "bg-red-600 text-white hover:bg-red-700 shadow-sm",
        link: "text-[var(--brand-accent)] underline-offset-4 hover:underline p-0 h-auto",
      },
      size: {
        default: "h-11 px-6 py-2",
        sm: "h-9 px-4 text-xs",
        lg: "h-12 px-7 text-base",
        xl: "h-13 sm:h-14 px-8 text-base tracking-wide",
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
