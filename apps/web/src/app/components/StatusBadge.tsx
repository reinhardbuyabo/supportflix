import { clsx } from "clsx";
import type { Status } from "@/lib/types";
import { statusConfig } from "@/lib/constants";

export function StatusBadge({ status }: { status: Status }) {
  const c = statusConfig[status];
  return (
    <span
      className={clsx(
        "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium tracking-wide",
        c.cls
      )}
    >
      {c.label}
    </span>
  );
}
