import { forwardRef, ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "gold" | "outline" | "ghost" | "dark" | "destructive";
type Size = "sm" | "md" | "lg" | "xl" | "icon" | "icon-sm" | "icon-round";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  fullWidth?: boolean;
}

const variantMap: Record<Variant, string> = {
  primary:     "btn btn-primary",
  gold:        "btn btn-gold",
  outline:     "btn btn-outline",
  ghost:       "btn btn-ghost",
  dark:        "btn btn-dark",
  destructive: "btn bg-destructive text-destructive-foreground hover:opacity-90 active:scale-[0.98]",
};

const sizeMap: Record<Size, string> = {
  sm:         "btn-sm",
  md:         "btn-md",
  lg:         "btn-lg",
  xl:         "btn-xl",
  icon:       "btn-icon",
  "icon-sm":  "btn-icon-sm",
  "icon-round": "btn-icon-round",
};

const LuxeButton = forwardRef<HTMLButtonElement, Props>(
  ({ variant = "primary", size = "md", loading, fullWidth, className, children, disabled, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        variantMap[variant],
        sizeMap[size],
        fullWidth && "w-full",
        className
      )}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  )
);

LuxeButton.displayName = "LuxeButton";
export default LuxeButton;
