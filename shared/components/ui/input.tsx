"use client";

import { 
  Input as HeroInput,
  InputProps as HeroInputProps
} from "@heroui/input";
import {
  Textarea as HeroTextarea,
  TextAreaProps as HeroTextareaProps
} from "@heroui/input";
import { forwardRef } from "react";
import { cn } from "@/shared/utils/cn";

// ========================================
// TYPES
// ========================================

export interface InputProps extends Omit<HeroInputProps, "size" | "color" | "variant"> {
  size?: "sm" | "md" | "lg";
  error?: string;
  helperText?: string;
}

export interface TextareaProps extends Omit<HeroTextareaProps, "size" | "color" | "variant"> {
  size?: "sm" | "md" | "lg";
  error?: string;
  helperText?: string;
  rows?: number;
}

// ========================================
// STYLE VARIANTS
// ========================================

const inputSizes = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg",
};

const getInputClassNames = (error?: string, size: string = "md") => ({
  base: cn("w-full"),
  mainWrapper: cn("w-full"),
  inputWrapper: cn(
    "border-2 bg-white dark:bg-black transition-colors duration-200",
    error
      ? "border-red-500 hover:border-red-600 focus-within:border-red-500"
      : "border-black dark:border-white hover:border-gray-600 dark:hover:border-gray-400 focus-within:border-black dark:focus-within:border-white"
  ),
  input: cn(
    "text-black dark:text-white placeholder:text-gray-500 dark:placeholder:text-gray-400",
    inputSizes[size as keyof typeof inputSizes]
  ),
  label: cn("text-gray-700 dark:text-gray-300 font-medium"),
  description: cn("text-gray-600 dark:text-gray-400 text-sm"),
  errorMessage: cn("text-red-600 dark:text-red-400 text-sm font-medium"),
});

// ========================================
// COMPOSANT INPUT
// ========================================

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ size = "md", error, helperText, className, ...props }, ref) => {
    const classNames = getInputClassNames(error, size);

    return (
      <HeroInput
        ref={ref}
        {...props}
        classNames={classNames}
        description={!error ? helperText : undefined}
        errorMessage={error}
        isInvalid={!!error}
        variant="bordered"
        className={cn(classNames.base, className)}
      />
    );
  }
);

Input.displayName = "Input";

// ========================================
// COMPOSANT TEXTAREA
// ========================================

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ size = "md", error, helperText, rows = 4, className, ...props }, ref) => {
    const classNames = getInputClassNames(error, size);

    return (
      <HeroTextarea
        ref={ref}
        {...props}
        minRows={rows}
        classNames={{
          ...classNames,
          input: cn(classNames.input, "resize-none"),
        }}
        description={!error ? helperText : undefined}
        errorMessage={error}
        isInvalid={!!error}
        variant="bordered"
        className={cn(classNames.base, className)}
      />
    );
  }
);

Textarea.displayName = "Textarea";

// ========================================
// COMPOSANTS SPÉCIALISÉS
// ========================================

export const PasswordInput = forwardRef<HTMLInputElement, InputProps>(
  ({ ...props }, ref) => (
    <Input
      ref={ref}
      type="password"
      {...props}
    />
  )
);

PasswordInput.displayName = "PasswordInput";

export const EmailInput = forwardRef<HTMLInputElement, Omit<InputProps, "type">>(
  ({ ...props }, ref) => (
    <Input
      ref={ref}
      type="email"
      {...props}
    />
  )
);

EmailInput.displayName = "EmailInput";

export const SearchInput = forwardRef<
  HTMLInputElement,
  InputProps & {
    onSearch?: (value: string) => void;
    searchIcon?: React.ReactNode;
  }
>(({ onSearch, searchIcon, ...props }, ref) => {
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && onSearch) {
      onSearch(e.currentTarget.value);
    }
    props.onKeyPress?.(e);
  };

  return (
    <Input
      ref={ref}
      {...props}
      onKeyPress={handleKeyPress}
      startContent={
        searchIcon || (
          <svg
            className="w-4 h-4 text-gray-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        )
      }
    />
  );
});

SearchInput.displayName = "SearchInput";

// ========================================
// FORM GROUP COMPONENT
// ========================================

export const FormGroup = forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    label?: string;
    required?: boolean;
    error?: string;
    helperText?: string;
  }
>(({ label, required, error, helperText, children, className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("space-y-2", className)}
    {...props}
  >
    {label && (
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
    )}
    {children}
    {(error || helperText) && (
      <p
        className={cn(
          "text-sm",
          error 
            ? "text-red-600 dark:text-red-400" 
            : "text-gray-600 dark:text-gray-400"
        )}
      >
        {error || helperText}
      </p>
    )}
  </div>
));

FormGroup.displayName = "FormGroup";