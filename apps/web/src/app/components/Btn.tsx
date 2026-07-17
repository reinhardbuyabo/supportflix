import { clsx } from "clsx";
import type { ReactNode } from "react";

interface BtnProps {
  children: ReactNode;
  variant?: "primary" | "secondary";
  size?: "sm" | "md";
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  type?: "button" | "submit";
}

export function Btn({
  children,
  variant = "primary",
  size = "md",
  onClick,
  disabled,
  className,
  type = "button",
}: BtnProps) {
  const base =
    "inline-flex items-center gap-1.5 font-medium rounded transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer";
  const sizes: Record<string, string> = { sm: "px-3 py-1.5 text-xs", md: "px-4 py-2 text-sm" };
  const variants: Record<string, string> = {
    primary:
      "bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.98]",
    secondary:
      "bg-card text-foreground border border-border hover:bg-muted active:scale-[0.98]",
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={clsx(base, sizes[size], variants[variant], className)}
    >
      {children}
    </button>
  );
}
