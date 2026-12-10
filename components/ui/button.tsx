"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const Button = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<"button"> & {
    variant?: "default" | "destructive" | "outline" | "ghost" | "link";
    size?: "default" | "sm" | "lg";
  }
>(
  ({ className, variant = "default", size = "default", type, ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0",
          variant === "default" && "bg-primary text-primary-foreground hover:bg-primary/90",
          variant === "destructive" && "bg-destructive text-white hover:bg-destructive/90",
          variant === "outline" && "border border-border bg-transparent text-foreground hover:bg-secondary",
          variant === "ghost" && "text-foreground hover:bg-secondary",
          variant === "link" && "text-primary underline-offset-4 hover:underline",
          size === "default" && "h-10 px-4 gap-2",
          size === "sm" && "h-9 px-3 gap-2 text-sm",
          size === "lg" && "h-11 px-6 gap-2",
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };
