import type { ReactNode } from "react";

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="bg-card border border-border rounded-lg py-16 flex flex-col items-center gap-3">
      <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center">
        {icon}
      </div>
      <div className="text-sm font-medium text-foreground">{title}</div>
      <div className="text-xs text-muted-foreground max-w-xs text-center">
        {description}
      </div>
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}
