"use client";

import { Button as HeroButton, ButtonProps as HeroButtonProps } from "@heroui/button";
import { forwardRef } from "react";
import { cn } from "@/shared/utils/cn";

// ========================================
// TYPES
// ========================================

export interface ButtonProps extends Omit<HeroButtonProps, "color" | "variant" | "size"> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "link" | "destructive";
  size?: "sm" | "md" | "lg" | "xl";
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: "left" | "right";
}

// ========================================
// VARIANTES DE STYLE
// ========================================

const buttonVariants = {
  primary: {
    className: "bg-black text-white hover:bg-ai active:bg-ai/90 border-2 border-black hover:border-ai font-ai-title",
    color: "primary" as const,
  },
  secondary: {
    className: "bg-white text-black hover:bg-gray-100 active:bg-gray-200 border-2 border-gray-200 hover:border-ai font-ai-body",
    color: "secondary" as const,
  },
  outline: {
    className: "border-2 border-black text-black bg-white hover:bg-ai hover:text-black hover:border-ai active:bg-ai/90 font-ai-title",
    variant: "bordered" as const,
  },
  ghost: {
    className: "text-black bg-transparent hover:bg-ai/10 active:bg-ai/20 border-transparent font-ai-body",
    variant: "light" as const,
  },
  link: {
    className: "text-black bg-transparent hover:text-ai underline p-0 h-auto min-w-0 font-ai-body",
    variant: "light" as const,
  },
  destructive: {
    className: "bg-red-600 text-white hover:bg-red-700 active:bg-red-800 border-2 border-red-600 font-ai-title",
    color: "danger" as const,
  },
};

const sizeVariants = {
  sm: "h-8 px-3 text-sm",
  md: "h-10 px-4 text-base",
  lg: "h-12 px-6 text-lg",
  xl: "h-14 px-8 text-xl",
};

// ========================================
// COMPOSANT BUTTON
// ========================================

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      loading = false,
      icon,
      iconPosition = "left",
      children,
      className,
      disabled,
      ...props
    },
    ref
  ) => {
    const variantConfig = buttonVariants[variant];
    const isDisabled = disabled || loading;

    return (
      <HeroButton
        ref={ref as any}
        {...variantConfig}
        {...props}
        disabled={isDisabled}
        className={cn(
          // Base styles
          "relative font-medium transition-all duration-300 rounded-lg",
          "focus:outline-none focus:ring-2 focus:ring-ai focus:ring-offset-0",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          
          // Size styles
          sizeVariants[size],
          
          // Variant styles
          variantConfig.className,
          
          // Loading state
          loading && "cursor-wait",
          
          className
        )}
        startContent={
          loading ? (
            <div className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full" />
          ) : (
            icon && iconPosition === "left" && icon
          )
        }
        endContent={icon && iconPosition === "right" && !loading ? icon : undefined}
      >
        {loading ? (
          <span className="opacity-0">{children}</span>
        ) : (
          children
        )}
      </HeroButton>
    );
  }
);

Button.displayName = "Button";

// ========================================
// COMPOSANTS SPÉCIALISÉS
// ========================================

export const IconButton = forwardRef<
  HTMLButtonElement,
  Omit<ButtonProps, "children"> & { "aria-label": string; icon: React.ReactNode }
>(({ icon, ...props }, ref) => (
  <Button ref={ref as any} {...props} className={cn("p-2 min-w-0", props.className)}>
    {icon}
  </Button>
));

IconButton.displayName = "IconButton";

export const LoadingButton = forwardRef<
  HTMLButtonElement,
  ButtonProps & { loading: boolean }
>(({ loading, children, ...props }, ref) => (
  <Button ref={ref as any} loading={loading} {...props}>
    {children}
  </Button>
));

LoadingButton.displayName = "LoadingButton";