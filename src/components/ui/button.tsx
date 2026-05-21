import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors duration-200 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-offset-2 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#6C3EF4] text-white hover:bg-[#5A32D6] hover:shadow-md active:bg-[#4A1FA0] disabled:bg-[#D1C4F9]",
        destructive:
          "bg-[#DC2626] text-white hover:bg-[#B91C1C] hover:shadow-md active:bg-[#7F1D1D]",
        outline:
          "border border-[#E5E7EB] bg-[#FFFFFF] text-[#1F2937] hover:bg-[#F5F6FA] hover:border-[#6C3EF4] hover:shadow-sm focus-visible:ring-[#6C3EF4]",
        secondary:
          "bg-[#F5F6FA] text-[#6C3EF4] hover:bg-[#E0E7FF] hover:shadow-sm border border-[#E5E7EB] active:bg-[#DDD6FE]",
        ghost:
          "bg-transparent text-[#1F2937] hover:bg-[#F5F6FA] hover:text-[#6C3EF4]",
        link:
          "text-[#6C3EF4] underline-offset-4 hover:underline hover:text-[#5A32D6]",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 px-3 text-xs",
        lg: "h-10 px-6",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}

export { Button, buttonVariants }