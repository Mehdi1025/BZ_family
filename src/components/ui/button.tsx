import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "group/btn relative inline-flex items-center justify-center gap-2 whitespace-nowrap",
    "rounded-full font-sans font-semibold tracking-tight",
    "transition-[background-color,color,border-color,transform,box-shadow] duration-300 ease-press",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-papier",
    "disabled:pointer-events-none disabled:opacity-50 active:scale-[0.97]",
    "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
    "[&_svg]:transition-transform [&_svg]:duration-300",
    "hover:[&_svg:last-child]:translate-x-0.5",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "bg-encre text-papier hover:bg-signal hover:text-white",
        accent: "bg-signal text-white hover:bg-encre hover:text-papier",
        accentWarm: "bg-jaune text-encre hover:bg-encre hover:text-papier",
        outline: "border border-encre/20 bg-transparent text-encre hover:border-encre hover:bg-encre hover:text-papier",
        inverse: "border border-papier/30 bg-transparent text-papier hover:bg-papier hover:text-encre",
        secondary: "bg-papier-deep text-encre hover:bg-line",
        ghost: "text-encre hover:text-signal-deep",
        link: "text-signal-deep underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-6 text-sm",
        sm: "h-9 px-4 text-xs",
        lg: "h-14 px-8 text-base",
        icon: "h-10 w-10",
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
