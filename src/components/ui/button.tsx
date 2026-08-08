import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/src/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E7E1D3]/50 disabled:pointer-events-none disabled:opacity-50 cursor-pointer active:scale-98",
  {
    variants: {
      variant: {
        default:
          "bg-[#E7E1D3] text-[#443832] hover:bg-[#EFEADF] hover:shadow-lg font-semibold",
        secondary:
          "bg-[#6F5A50] text-[#E7E1D3] hover:bg-[#8A7468] border border-[#8A7468]/50",
        outline:
          "border border-[#E7E1D3]/40 bg-transparent text-[#E7E1D3] hover:bg-[#E7E1D3]/15 hover:border-[#E7E1D3]",
        ghost:
          "text-[#E7E1D3] hover:bg-[#E7E1D3]/15 hover:text-white",
        gold:
          "bg-gradient-to-r from-[#C9A24B] to-[#E6C36E] text-[#443832] font-bold hover:brightness-110 gold-glow",
        destructive:
          "bg-[#B36B4A] text-white hover:bg-[#B36B4A]/80",
        link: "text-[#E7E1D3] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-6 py-2.5",
        sm: "h-9 px-4 text-xs",
        lg: "h-12 px-8 text-base",
        icon: "h-10 w-10 p-0 rounded-full",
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
