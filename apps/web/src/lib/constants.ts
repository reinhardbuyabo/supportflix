import type { Priority, Status } from "./types";

export const priorityConfig: Record<Priority, { label: string; cls: string }> = {
  low: {
    label: "Low",
    cls: "bg-stone-100 text-stone-600 dark:bg-stone-800/60 dark:text-stone-400",
  },
  medium: {
    label: "Medium",
    cls: "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400",
  },
  high: {
    label: "High",
    cls: "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400",
  },
  critical: {
    label: "Critical",
    cls: "bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-400",
  },
};

export const statusConfig: Record<Status, { label: string; cls: string }> = {
  open: {
    label: "Open",
    cls: "bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-400",
  },
  "in-progress": {
    label: "In Progress",
    cls: "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400",
  },
  resolved: {
    label: "Resolved",
    cls: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400",
  },
  closed: {
    label: "Closed",
    cls: "bg-stone-100 text-stone-500 dark:bg-stone-800/60 dark:text-stone-500",
  },
};
