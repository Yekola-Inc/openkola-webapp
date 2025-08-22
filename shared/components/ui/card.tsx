"use client";

import { 
  Card as HeroCard, 
  CardBody as HeroCardBody,
  CardHeader as HeroCardHeader,
  CardFooter as HeroCardFooter,
  CardProps as HeroCardProps
} from "@heroui/card";
import { forwardRef } from "react";
import { cn } from "@/shared/utils/cn";
import { Icons } from "@/shared/components/icons";

// ========================================
// TYPES
// ========================================

export interface CardProps extends HeroCardProps {
  variant?: "default" | "elevated" | "flat" | "bordered";
  hover?: boolean;
}

export interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {}
export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}
export interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {}

// ========================================
// VARIANTES DE STYLE
// ========================================

const cardVariants = {
  default: "bg-white dark:bg-black border-2 border-black dark:border-white",
  elevated: "bg-white dark:bg-black border-2 border-black dark:border-white",
  flat: "bg-white dark:bg-black border-0",
  bordered: "bg-white dark:bg-black border-2 border-black dark:border-white",
};

// ========================================
// COMPOSANT CARD PRINCIPAL
// ========================================

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ variant = "default", hover = false, className, children, ...props }, ref) => {
    return (
      <HeroCard
        ref={ref}
        {...props}
        className={cn(
          // Base styles
          "transition-colors duration-200",
          
          // Variant styles
          cardVariants[variant],
          
          // Hover effect
          hover && "hover:bg-gray-50 dark:hover:bg-gray-950 cursor-pointer",
          
          className
        )}
      >
        {children}
      </HeroCard>
    );
  }
);

Card.displayName = "Card";

// ========================================
// COMPOSANTS CARD SECTIONS
// ========================================

export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ className, ...props }, ref) => (
    <HeroCardHeader
      ref={ref}
      className={cn("flex flex-col space-y-1.5 p-6", className)}
      {...props}
    />
  )
);

CardHeader.displayName = "CardHeader";

export const CardContent = forwardRef<HTMLDivElement, CardContentProps>(
  ({ className, ...props }, ref) => (
    <HeroCardBody
      ref={ref}
      className={cn("p-6 pt-0", className)}
      {...props}
    />
  )
);

CardContent.displayName = "CardContent";

export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(
  ({ className, ...props }, ref) => (
    <HeroCardFooter
      ref={ref}
      className={cn("flex items-center p-6 pt-0", className)}
      {...props}
    />
  )
);

CardFooter.displayName = "CardFooter";

// ========================================
// COMPOSANTS SPÉCIALISÉS
// ========================================

export const CourseCard = forwardRef<
  HTMLDivElement,
  CardProps & {
    image?: string;
    title: string;
    description?: string;
    author?: string;
    level?: string;
    rating?: number;
    price?: string;
    onClick?: () => void;
  }
>(({ image, title, description, author, level, rating, price, onClick, className, ...props }, ref) => (
  <Card
    ref={ref}
    variant="default"
    hover={!!onClick}
    className={cn("overflow-hidden group", className)}
    onClick={onClick}
    {...props}
  >
    {image && (
      <div className="aspect-video relative overflow-hidden">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>
    )}
    
    <CardContent className="space-y-3">
      <div>
        <h3 className="font-semibold text-lg text-black dark:text-white line-clamp-2">
          {title}
        </h3>
        {description && (
          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mt-1">
            {description}
          </p>
        )}
      </div>
      
      <div className="flex items-center justify-between text-sm">
        {author && (
          <span className="text-gray-600 dark:text-gray-400">{author}</span>
        )}
        {level && (
          <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs font-medium">
            {level}
          </span>
        )}
      </div>
      
      {(rating || price) && (
        <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-gray-700">
          {rating && (
            <div className="flex items-center space-x-1">
              <Icons.star className="h-4 w-4 text-yellow-500" />
              <span className="text-sm font-medium">{rating}</span>
            </div>
          )}
          {price && (
            <span className="font-semibold text-black dark:text-white">{price}</span>
          )}
        </div>
      )}
    </CardContent>
  </Card>
));

CourseCard.displayName = "CourseCard";

export const StatCard = forwardRef<
  HTMLDivElement,
  CardProps & {
    title: string;
    value: string | number;
    description?: string;
    icon?: React.ReactNode;
    trend?: "up" | "down" | "neutral";
    trendValue?: string;
  }
>(({ title, value, description, icon, trend, trendValue, className, ...props }, ref) => (
  <Card
    ref={ref}
    variant="default"
    className={cn("p-6", className)}
    {...props}
  >
    <div className="flex items-center justify-between">
      <div className="space-y-1">
        <p className="text-sm text-gray-600 dark:text-gray-400">{title}</p>
        <p className="text-2xl font-bold text-black dark:text-white">{value}</p>
        {description && (
          <p className="text-xs text-gray-500 dark:text-gray-500">{description}</p>
        )}
      </div>
      
      {icon && (
        <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
          {icon}
        </div>
      )}
    </div>
    
    {trend && trendValue && (
      <div className="flex items-center mt-4 text-sm">
        <span
          className={cn(
            "inline-flex items-center px-2 py-1 rounded text-xs font-medium",
            trend === "up" && "text-green-700 bg-green-100",
            trend === "down" && "text-red-700 bg-red-100",
            trend === "neutral" && "text-gray-700 bg-gray-100"
          )}
        >
          {trend === "up" && <Icons.trendingUp className="h-3 w-3 mr-1" />}
          {trend === "down" && <Icons.trendingDown className="h-3 w-3 mr-1" />}
          {trend === "neutral" && <Icons.chevronRight className="h-3 w-3 mr-1" />}
          {trendValue}
        </span>
        <span className="ml-2 text-gray-600 dark:text-gray-400">vs last period</span>
      </div>
    )}
  </Card>
));

StatCard.displayName = "StatCard";