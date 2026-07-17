import {
  LayoutDashboard,
  Ticket as TicketIcon,
  Users,
  Sun,
  Moon,
  User,
  Inbox,
} from "lucide-react";
import { clsx } from "clsx";
import type { Screen } from "../types";

const NAV = [
  { id: "dashboard" as const, label: "Dashboard", Icon: LayoutDashboard },
  { id: "tickets" as const, label: "Tickets", Icon: TicketIcon },
  { id: "customers" as const, label: "Customers", Icon: Users },
];

export function Sidebar({
  active,
  onNav,
  dark,
  onToggleDark,
}: {
  active: string;
  onNav: (s: Screen) => void;
  dark: boolean;
  onToggleDark: () => void;
}) {
  return (
    <aside className="w-52 shrink-0 flex flex-col h-full bg-sidebar border-r border-sidebar-border">
      <div className="px-5 pt-5 pb-4 border-b border-sidebar-border">
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 bg-primary rounded flex items-center justify-center shrink-0">
            <Inbox size={12} className="text-white" />
          </div>
          <span className="text-sm font-semibold text-sidebar-foreground tracking-tight">
            SupportFlix
          </span>
        </div>
      </div>

      <nav className="flex-1 px-2.5 py-4 space-y-0.5">
        {NAV.map(({ id, label, Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              onClick={() => onNav(id)}
              className={clsx(
                "w-full flex items-center gap-2.5 px-3 py-2 rounded text-sm transition-all duration-150 cursor-pointer",
                isActive
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-sidebar-foreground/65 hover:text-sidebar-foreground hover:bg-sidebar-accent"
              )}
            >
              <Icon size={15} />
              {label}
            </button>
          );
        })}
      </nav>

      <div className="px-2.5 py-3 border-t border-sidebar-border space-y-0.5">
        <button
          onClick={onToggleDark}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded text-sm text-sidebar-foreground/65 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-all duration-150 cursor-pointer"
        >
          {dark ? <Sun size={15} /> : <Moon size={15} />}
          {dark ? "Light mode" : "Dark mode"}
        </button>
        <div className="flex items-center gap-2.5 px-3 py-2.5">
          <div className="w-6 h-6 rounded-full bg-primary/15 flex items-center justify-center shrink-0">
            <User size={12} className="text-primary" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium text-sidebar-foreground truncate">
              Alex Morgan
            </div>
            <div className="text-xs text-sidebar-foreground/50">
              Support Lead
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
