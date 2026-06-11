import { ReactNode } from "react";

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-6 border-b border-border/40">
      <div>
        <h1 className="font-display text-3xl lg:text-4xl font-bold tracking-tight text-foreground">
          {title}
        </h1>
        {subtitle && (
          <p className="text-muted-foreground mt-2 text-[13px] font-medium tracking-wide max-w-lg leading-relaxed italic">
            {subtitle}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex gap-3 flex-wrap items-center animate-fade-in">
          {actions}
        </div>
      )}
    </div>
  );
}
