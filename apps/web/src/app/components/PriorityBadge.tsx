import { clsx } from "clsx";
import type { Priority } from "@/lib/types";
import { priorityConfig } from "@/lib/constants";

export function PriorityBadge({ priority }: { priority: Priority }) {
  const c = priorityConfig[priority];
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
