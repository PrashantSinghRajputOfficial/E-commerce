import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
}

const paddingMap = { none: "", sm: "p-4", md: "p-5", lg: "p-7" };

export function LuxeCard({ children, className, hover, padding = "md" }: CardProps) {
  return (
    <div className={cn("card", paddingMap[padding], hover && "card-hover", className)}>
      {children}
    </div>
  );
}

interface SectionProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center" | "right";
  className?: string;
}

export function SectionHeader({ eyebrow, title, subtitle, align = "center", className }: SectionProps) {
  const alignClass = { left: "text-left", center: "text-center", right: "text-right" }[align];
  return (
    <div className={cn("section-header", alignClass, className)}>
      {eyebrow && <span className="section-eyebrow">{eyebrow}</span>}
      <h2 className="section-title">{title}</h2>
      {subtitle && <p className="section-subtitle">{subtitle}</p>}
    </div>
  );
}

interface BadgeProps {
  children: ReactNode;
  variant?: "gold" | "rose" | "success" | "warning" | "error" | "muted" | "dark";
  className?: string;
}

export function LuxeBadge({ children, variant = "muted", className }: BadgeProps) {
  return (
    <span className={cn("badge", `badge-${variant}`, className)}>
      {children}
    </span>
  );
}

interface SkeletonProps { className?: string; }
export function Skeleton({ className }: SkeletonProps) {
  return <div className={cn("skeleton animate-shimmer", className)} />;
}

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}
export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <h3 className="empty-state-title">{title}</h3>
      {description && <p className="empty-state-text">{description}</p>}
      {action}
    </div>
  );
}
