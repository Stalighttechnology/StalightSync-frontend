import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-md border px-2 py-1 text-xs font-medium transition-all duration-200",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-purple-100 text-purple-700 hover:bg-purple-200",
        secondary:
          "border-transparent bg-gray-100 text-gray-700 hover:bg-gray-200",
        destructive:
          "border-transparent bg-red-100 text-red-700 hover:bg-red-200",
        success:
          "border-transparent bg-green-100 text-green-700 hover:bg-green-200",
        warning:
          "border-transparent bg-amber-100 text-amber-700 hover:bg-amber-200",
        outline: "border-gray-300 bg-white text-gray-700 hover:bg-gray-50",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  // Check if custom bg or text color is provided in className
  const hasCustomColor = className && (
    className.includes("bg-") || 
    className.includes("text-") ||
    className.includes("!bg-") ||
    className.includes("!text-")
  )
  
  // If custom colors are provided, use variant="outline" as base to prevent color override
  const effectiveVariant = hasCustomColor ? "outline" : variant

  return (
    <div className={cn(badgeVariants({ variant: effectiveVariant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }