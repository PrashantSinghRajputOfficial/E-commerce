import { forwardRef, InputHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  inputSize?: "sm" | "md" | "lg";
}

const sizeMap = { sm: "input-sm", md: "input", lg: "input-lg" };

const LuxeInput = forwardRef<HTMLInputElement, Props>(
  ({ label, error, hint, leftIcon, rightIcon, inputSize = "md", className, ...props }, ref) => (
    <div className="form-group">
      {label && <label className="label">{label}</label>}
      <div className="relative">
        {leftIcon && (
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          className={cn(
            sizeMap[inputSize],
            error && "input-error",
            leftIcon && "pl-10",
            rightIcon && "pr-10",
            className
          )}
          {...props}
        />
        {rightIcon && (
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground">
            {rightIcon}
          </span>
        )}
      </div>
      {error && <p className="text-[11px] text-destructive mt-1">{error}</p>}
      {hint && !error && <p className="text-[11px] text-muted-foreground mt-1">{hint}</p>}
    </div>
  )
);

LuxeInput.displayName = "LuxeInput";
export default LuxeInput;
