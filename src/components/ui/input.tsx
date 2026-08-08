import * as React from "react";
import { cn } from "@/src/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-11 w-full rounded-2xl border border-[#8A7468]/50 bg-[#443832]/60 px-4 py-2 text-sm text-[#E7E1D3] placeholder:text-[#E7E1D3]/40 focus:border-[#E7E1D3] focus:outline-none focus:ring-2 focus:ring-[#E7E1D3]/20 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
