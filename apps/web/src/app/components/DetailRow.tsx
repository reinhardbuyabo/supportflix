import { clsx } from "clsx";
import type { ReactNode } from "react";

export function DetailRow({
  icon,
  label,
  value,
  mono,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="text-muted-foreground mt-0.5 shrink-0">{icon}</span>
      <div>
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className={clsx("text-sm text-foreground", mono && "font-mono")}>
          {value}
        </div>
      </div>
    </div>
  );
}
