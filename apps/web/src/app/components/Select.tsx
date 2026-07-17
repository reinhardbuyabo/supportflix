import { clsx } from "clsx";

interface SelectProps {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  className?: string;
}

export function Select({
  value,
  onChange,
  options,
  placeholder,
  className,
}: SelectProps) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={clsx(
        "bg-card border border-border rounded px-3 py-2 text-sm text-foreground",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus:border-primary/40 transition-all duration-150",
        "appearance-none cursor-pointer",
        className
      )}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
