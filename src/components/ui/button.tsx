import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-offset-2 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#5236B4] text-white hover:bg-[#ADA6DD] hover:text-[#5236B4] hover:shadow-md hover:scale-105",
        destructive:
          "bg-[#DC8557] text-white hover:bg-[#515464] hover:shadow-md hover:scale-105",
        outline:
          "border border-[#ADA6DD] bg-[#FAFAFC] text-[#5236B4] hover:bg-[#ADA6DD] hover:text-[#5236B4] hover:shadow-sm focus-visible:ring-[#5236B4]",
        secondary:
          "bg-[#ADA6DD] text-[#5236B4] hover:bg-[#5236B4] hover:text-white hover:shadow-sm",
        ghost:
          "bg-transparent text-[#515464] hover:bg-[#ADA6DD] hover:text-[#5236B4]",
        link:
          "text-[#5236B4] underline-offset-4 hover:underline",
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