"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  // callback with boolean checked value (used by some components)
  onCheckedChange?: (checked: boolean) => void;
}

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, onCheckedChange, onChange, ...props }, ref) => {
    // Map a custom `onCheckedChange` prop to the native `onChange` event
    const handleChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
      try {
        if (onCheckedChange) onCheckedChange(e.target.checked);
      } catch (err) {
        // ignore
      }
      if (onChange) onChange(e);
    };

    return (
      <input
        type="checkbox"
        className={cn(
          "h-4 w-4 rounded-sm border border-gray-300 accent-purple-600 cursor-pointer transition-all duration-200 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 hover:border-purple-400 checked:bg-purple-600 checked:border-purple-600",
          className
        )}
        ref={ref}
        onChange={handleChange}
        {...props}
      />
    );
  }
);
Checkbox.displayName = "Checkbox"

export { Checkbox }