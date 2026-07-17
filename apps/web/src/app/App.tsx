import { useState, useMemo, useEffect } from "react";
import { motion } from "motion/react";
import {
  LayoutDashboard,
  Ticket as TicketIcon,
  Users,
  Sun,
  Moon,
  Plus,
  Search,
  X,
  ChevronLeft,
  ArrowRight,
  Clock,
  Calendar,
  Tag,
  User,
  Inbox,
} from "lucide-react";
import { clsx } from "clsx";

// ─── Types ───────────────────────────────────────────────────────────────────

type Priority = "low" | "medium" | "high" | "critical";
type Status = "open" | "in-progress" | "resolved" | "closed";
type Screen =
  | "dashboard"
  | "tickets"
  | "ticket-detail"
  | "create-ticket"
  | "customers"
  | "register-customer";

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  createdAt: Date;
}

interface Note {
  id: string;
  content: string;
  createdAt: Date;
}

interface Ticket {
  id: string;
  title: string;
  description: string;
  customerId: string;
  category: string;
  priority: Priority;
  status: Status;
  createdAt: Date;
  updatedAt: Date;
  notes: Note[];
}

// ─── Seed Data ────────────────────────────────────────────────────────────────

const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: "c1",
    name: "Aria Chen",
    email: "aria.chen@novavault.io",
    phone: "+1 415 220 3041",
    createdAt: new Date("2024-11-12"),
  },
  {
    id: "c2",
    name: "Marcus Webb",
    email: "m.webb@latticeworks.com",
    phone: "+1 212 874 5590",
    createdAt: new Date("2024-12-01"),
  },
  {
    id: "c3",
    name: "Selin Kaya",
    email: "selin@meridianfin.co",
    phone: "+44 20 7946 0234",
    createdAt: new Date("2025-01-08"),
  },
  {
    id: "c4",
    name: "James Okafor",
    email: "james.okafor@strata.ai",
    phone: "+1 617 390 8820",
    createdAt: new Date("2025-01-15"),
  },
  {
    id: "c5",
    name: "Priya Nair",
    email: "priya.nair@lumnio.com",
    phone: "+1 650 554 7823",
    createdAt: new Date("2025-02-03"),
  },
];

const CATEGORIES = [
  "Billing",
  "Technical",
  "Account",
  "Integration",
  "Feature Request",
  "Performance",
  "Security",
];

const INITIAL_TICKETS: Ticket[] = [
  {
    id: "TKT-001",
    title: "Invoice total incorrect after plan upgrade",
    description:
      "After upgrading from the Starter to Pro plan mid-cycle, the next invoice showed the full Pro price without prorating the remaining days on the Starter plan. Expected a prorated amount based on the upgrade date.",
    customerId: "c1",
    category: "Billing",
    priority: "high",
    status: "open",
    createdAt: new Date("2025-03-01T09:14:00"),
    updatedAt: new Date("2025-03-01T09:14:00"),
    notes: [
      {
        id: "n1",
        content:
          "Confirmed the upgrade occurred on Feb 15. Checking billing engine logic for proration gaps.",
        createdAt: new Date("2025-03-01T10:22:00"),
      },
    ],
  },
  {
    id: "TKT-002",
    title: "API rate limit errors on batch webhook delivery",
    description:
      "When processing large batches of events via the webhook endpoint, we frequently receive 429 responses. Our volume is within the documented limit of 1000 req/min but the errors persist.",
    customerId: "c2",
    category: "Technical",
    priority: "critical",
    status: "in-progress",
    createdAt: new Date("2025-03-02T14:30:00"),
    updatedAt: new Date("2025-03-03T11:05:00"),
    notes: [
      {
        id: "n2",
        content:
          "Reproduced the issue in staging with a batch of 400 events. Investigating the rate limiter sliding window implementation.",
        createdAt: new Date("2025-03-03T09:15:00"),
      },
      {
        id: "n3",
        content:
          "Root cause identified — the global limit applies across all concurrent requests, not per customer. Fix is in review.",
        createdAt: new Date("2025-03-03T11:05:00"),
      },
    ],
  },
  {
    id: "TKT-003",
    title: "SSO login redirecting to wrong tenant",
    description:
      "After configuring SAML SSO, users are being redirected to the default workspace instead of the correct tenant. The entityID and ACS URL have been verified multiple times.",
    customerId: "c3",
    category: "Account",
    priority: "high",
    status: "in-progress",
    createdAt: new Date("2025-03-04T08:55:00"),
    updatedAt: new Date("2025-03-05T16:40:00"),
    notes: [],
  },
  {
    id: "TKT-004",
    title: "Slack integration not posting resolved ticket events",
    description:
      "The Slack integration correctly posts new ticket and status-change events, but resolved ticket events are not appearing in the configured channel despite the toggle being enabled.",
    customerId: "c4",
    category: "Integration",
    priority: "medium",
    status: "resolved",
    createdAt: new Date("2025-02-20T11:00:00"),
    updatedAt: new Date("2025-02-27T14:10:00"),
    notes: [
      {
        id: "n4",
        content:
          "Identified missing event handler for the resolved state in the Slack adapter. Deployed fix to production.",
        createdAt: new Date("2025-02-27T14:10:00"),
      },
    ],
  },
  {
    id: "TKT-005",
    title: "Dashboard reports loading slowly under heavy data",
    description:
      "Report dashboards with date ranges longer than 90 days take 15–20 seconds to load. Customers with large data volumes are reporting timeouts before results appear.",
    customerId: "c5",
    category: "Performance",
    priority: "high",
    status: "open",
    createdAt: new Date("2025-03-05T13:20:00"),
    updatedAt: new Date("2025-03-05T13:20:00"),
    notes: [],
  },
  {
    id: "TKT-006",
    title: "Request to add CSV export for filtered views",
    description:
      "We need to export the filtered ticket list as a CSV for weekly reporting. Currently we have to pull data manually through the API which is time-consuming.",
    customerId: "c1",
    category: "Feature Request",
    priority: "low",
    status: "open",
    createdAt: new Date("2025-03-06T10:00:00"),
    updatedAt: new Date("2025-03-06T10:00:00"),
    notes: [],
  },
  {
    id: "TKT-007",
    title: "Audit log missing entries for bulk operations",
    description:
      "Bulk status changes performed via the API do not appear in the audit log. Individual API calls are logged correctly. This creates a compliance gap.",
    customerId: "c2",
    category: "Security",
    priority: "medium",
    status: "closed",
    createdAt: new Date("2025-02-10T09:30:00"),
    updatedAt: new Date("2025-02-18T16:00:00"),
    notes: [
      {
        id: "n5",
        content:
          "Resolved. Bulk operations now emit individual audit events per record. Deployed 2025-02-18.",
        createdAt: new Date("2025-02-18T16:00:00"),
      },
    ],
  },
];

// ─── Utilities ────────────────────────────────────────────────────────────────

function formatDate(date: Date) {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatDateTime(date: Date) {
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function generateId() {
  return Math.random().toString(36).substr(2, 8).toUpperCase();
}

// ─── Badge configs ────────────────────────────────────────────────────────────

const priorityConfig: Record<Priority, { label: string; cls: string }> = {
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

const statusConfig: Record<Status, { label: string; cls: string }> = {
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

// ─── Primitive components ─────────────────────────────────────────────────────

function PriorityBadge({ priority }: { priority: Priority }) {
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

function StatusBadge({ status }: { status: Status }) {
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

function Btn({
  children,
  variant = "primary",
  size = "md",
  onClick,
  disabled,
  className,
  type = "button",
}: {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md";
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  type?: "button" | "submit";
}) {
  const base =
    "inline-flex items-center gap-1.5 font-medium rounded transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer";
  const sizes = { sm: "px-3 py-1.5 text-xs", md: "px-4 py-2 text-sm" };
  const variants = {
    primary:
      "bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.98]",
    secondary:
      "bg-card text-foreground border border-border hover:bg-muted active:scale-[0.98]",
    ghost:
      "text-muted-foreground hover:text-foreground hover:bg-muted active:scale-[0.98]",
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

function Input({
  value,
  onChange,
  placeholder,
  className,
  type = "text",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
  type?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={clsx(
        "w-full bg-card border border-border rounded px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus:border-primary/40 transition-all duration-150",
        className
      )}
    />
  );
}

function Textarea({
  value,
  onChange,
  placeholder,
  rows = 4,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className="w-full bg-card border border-border rounded px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus:border-primary/40 transition-all duration-150 resize-none"
    />
  );
}

function Select({
  value,
  onChange,
  options,
  placeholder,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  className?: string;
}) {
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

function PageWrap({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

const NAV = [
  { id: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { id: "tickets", label: "Tickets", Icon: TicketIcon },
  { id: "customers", label: "Customers", Icon: Users },
];

function Sidebar({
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
      {/* Wordmark */}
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

      {/* Navigation */}
      <nav className="flex-1 px-2.5 py-4 space-y-0.5">
        {NAV.map(({ id, label, Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              onClick={() => onNav(id as Screen)}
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

      {/* Bottom */}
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

// ─── Dashboard ────────────────────────────────────────────────────────────────

function Dashboard({
  tickets,
  customers,
  onNav,
  onCreateTicket,
}: {
  tickets: Ticket[];
  customers: Customer[];
  onNav: (s: Screen, id?: string) => void;
  onCreateTicket: () => void;
}) {
  const counts = {
    total: tickets.length,
    open: tickets.filter((t) => t.status === "open").length,
    inProgress: tickets.filter((t) => t.status === "in-progress").length,
    resolved: tickets.filter((t) => t.status === "resolved").length,
    closed: tickets.filter((t) => t.status === "closed").length,
  };

  const metrics = [
    { label: "Total", value: counts.total, sub: "All tickets" },
    { label: "Open", value: counts.open, sub: "Need attention" },
    { label: "In Progress", value: counts.inProgress, sub: "Being worked on" },
    { label: "Resolved", value: counts.resolved, sub: "Issues closed out" },
  ];

  const statusBars = [
    { label: "Open", count: counts.open, color: "bg-sky-500" },
    { label: "In Progress", count: counts.inProgress, color: "bg-amber-500" },
    { label: "Resolved", count: counts.resolved, color: "bg-emerald-500" },
    { label: "Closed", count: counts.closed, color: "bg-stone-400" },
  ];

  const priorityBars = [
    {
      label: "Critical",
      count: tickets.filter((t) => t.priority === "critical").length,
      color: "bg-red-500",
    },
    {
      label: "High",
      count: tickets.filter((t) => t.priority === "high").length,
      color: "bg-amber-500",
    },
    {
      label: "Medium",
      count: tickets.filter((t) => t.priority === "medium").length,
      color: "bg-blue-500",
    },
    {
      label: "Low",
      count: tickets.filter((t) => t.priority === "low").length,
      color: "bg-stone-400",
    },
  ];

  const maxStatus = Math.max(...statusBars.map((s) => s.count), 1);
  const maxPriority = Math.max(...priorityBars.map((p) => p.count), 1);

  const recent = [...tickets]
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
    .slice(0, 5);

  return (
    <PageWrap>
      <div className="px-8 py-8 max-w-5xl mx-auto space-y-7">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-lg font-semibold text-foreground">
              Dashboard
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Overview of your customer support activity
            </p>
          </div>
          <Btn onClick={onCreateTicket}>
            <Plus size={14} /> Create Ticket
          </Btn>
        </div>

        {/* Metric cards */}
        <div className="grid grid-cols-4 gap-3">
          {metrics.map((m, i) => (
            <motion.div
              key={m.label}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.22, ease: "easeOut" }}
              className="bg-card border border-border rounded-lg px-5 py-4"
            >
              <div className="text-xs text-muted-foreground font-medium">
                {m.label}
              </div>
              <div className="text-3xl font-semibold text-foreground mt-1.5 font-mono tracking-tight">
                {m.value}
              </div>
              <div className="text-xs text-muted-foreground mt-1">{m.sub}</div>
            </motion.div>
          ))}
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-card border border-border rounded-lg p-5">
            <h3 className="text-sm font-medium text-foreground mb-4">
              By Status
            </h3>
            <div className="space-y-3">
              {statusBars.map((s) => (
                <div key={s.label}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-muted-foreground">{s.label}</span>
                    <span className="text-foreground font-mono font-medium">
                      {s.count}
                    </span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${(s.count / maxStatus) * 100}%`,
                      }}
                      transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
                      className={clsx("h-full rounded-full", s.color)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border rounded-lg p-5">
            <h3 className="text-sm font-medium text-foreground mb-4">
              By Priority
            </h3>
            <div className="space-y-3">
              {priorityBars.map((p) => (
                <div key={p.label}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-muted-foreground">{p.label}</span>
                    <span className="text-foreground font-mono font-medium">
                      {p.count}
                    </span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${(p.count / maxPriority) * 100}%`,
                      }}
                      transition={{ duration: 0.5, ease: "easeOut", delay: 0.15 }}
                      className={clsx("h-full rounded-full", p.color)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent tickets */}
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="flex items-center justify-between px-6 py-3.5 border-b border-border">
            <h3 className="text-sm font-medium text-foreground">
              Recent Tickets
            </h3>
            <button
              onClick={() => onNav("tickets")}
              className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors cursor-pointer"
            >
              View all <ArrowRight size={11} />
            </button>
          </div>
          {recent.map((ticket, i) => {
            const customer = customers.find((c) => c.id === ticket.customerId);
            return (
              <div
                key={ticket.id}
                onClick={() => onNav("ticket-detail", ticket.id)}
                className={clsx(
                  "flex items-center gap-4 px-6 py-3 cursor-pointer transition-colors hover:bg-muted/50",
                  i < recent.length - 1 && "border-b border-border"
                )}
              >
                <span className="text-xs font-mono text-muted-foreground w-16 shrink-0">
                  {ticket.id}
                </span>
                <span className="flex-1 text-sm text-foreground truncate">
                  {ticket.title}
                </span>
                <span className="text-xs text-muted-foreground w-28 shrink-0 truncate hidden lg:block">
                  {customer?.name}
                </span>
                <PriorityBadge priority={ticket.priority} />
                <StatusBadge status={ticket.status} />
                <span className="text-xs font-mono text-muted-foreground w-24 shrink-0 text-right hidden xl:block">
                  {formatDate(ticket.updatedAt)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </PageWrap>
  );
}

// ─── Tickets List ─────────────────────────────────────────────────────────────

function TicketsList({
  tickets,
  customers,
  onNav,
  onCreateTicket,
}: {
  tickets: Ticket[];
  customers: Customer[];
  onNav: (s: Screen, id?: string) => void;
  onCreateTicket: () => void;
}) {
  const [search, setSearch] = useState("");
  const [fCustomer, setFCustomer] = useState("");
  const [fStatus, setFStatus] = useState("");
  const [fPriority, setFPriority] = useState("");

  const filtered = useMemo(() => {
    return tickets.filter((t) => {
      const customer = customers.find((c) => c.id === t.customerId);
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        customer?.name.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q);
      return (
        matchSearch &&
        (!fCustomer || t.customerId === fCustomer) &&
        (!fStatus || t.status === fStatus) &&
        (!fPriority || t.priority === fPriority)
      );
    });
  }, [tickets, customers, search, fCustomer, fStatus, fPriority]);

  const hasFilters = fCustomer || fStatus || fPriority;
  const noResults = filtered.length === 0;

  return (
    <PageWrap>
      <div className="px-8 py-8 max-w-5xl mx-auto space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-lg font-semibold text-foreground">Tickets</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Manage and track customer support issues
            </p>
          </div>
          <Btn onClick={onCreateTicket}>
            <Plus size={14} /> Create Ticket
          </Btn>
        </div>

        {/* Search + filters */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative flex-1 min-w-48 max-w-xs">
            <Search
              size={13}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tickets..."
              className="w-full bg-card border border-border rounded pl-8 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus:border-primary/40 transition-all"
            />
          </div>
          <Select
            value={fCustomer}
            onChange={setFCustomer}
            placeholder="Customer"
            options={customers.map((c) => ({ value: c.id, label: c.name }))}
            className="w-38"
          />
          <Select
            value={fStatus}
            onChange={setFStatus}
            placeholder="Status"
            options={[
              { value: "open", label: "Open" },
              { value: "in-progress", label: "In Progress" },
              { value: "resolved", label: "Resolved" },
              { value: "closed", label: "Closed" },
            ]}
            className="w-34"
          />
          <Select
            value={fPriority}
            onChange={setFPriority}
            placeholder="Priority"
            options={[
              { value: "low", label: "Low" },
              { value: "medium", label: "Medium" },
              { value: "high", label: "High" },
              { value: "critical", label: "Critical" },
            ]}
            className="w-30"
          />
          {hasFilters && (
            <button
              onClick={() => {
                setFCustomer("");
                setFStatus("");
                setFPriority("");
              }}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              <X size={12} /> Clear
            </button>
          )}
        </div>

        {/* Table or empty state */}
        {noResults ? (
          <EmptyState
            icon={<TicketIcon size={20} className="text-muted-foreground" />}
            title={
              hasFilters || search
                ? "No tickets match your filters"
                : "No tickets yet"
            }
            description={
              hasFilters || search
                ? "Try adjusting or clearing your current filters."
                : "Create your first support ticket to get started."
            }
            action={
              !hasFilters && !search ? (
                <Btn onClick={onCreateTicket} size="sm">
                  <Plus size={13} /> Create Ticket
                </Btn>
              ) : undefined
            }
          />
        ) : (
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <div className="grid grid-cols-[minmax(0,2.5fr)_minmax(0,1.4fr)_minmax(0,1fr)_90px_110px_100px] px-5 py-2.5 border-b border-border bg-muted/30">
              {[
                "Ticket",
                "Customer",
                "Category",
                "Priority",
                "Status",
                "Updated",
              ].map((h) => (
                <span
                  key={h}
                  className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
                >
                  {h}
                </span>
              ))}
            </div>
            {filtered.map((ticket, i) => {
              const customer = customers.find(
                (c) => c.id === ticket.customerId
              );
              return (
                <motion.div
                  key={ticket.id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.15 }}
                  onClick={() => onNav("ticket-detail", ticket.id)}
                  className={clsx(
                    "grid grid-cols-[minmax(0,2.5fr)_minmax(0,1.4fr)_minmax(0,1fr)_90px_110px_100px] items-center px-5 py-3 cursor-pointer transition-colors hover:bg-muted/40",
                    i < filtered.length - 1 && "border-b border-border"
                  )}
                >
                  <div className="min-w-0 pr-3">
                    <div className="text-sm text-foreground truncate">
                      {ticket.title}
                    </div>
                    <div className="text-xs font-mono text-muted-foreground mt-0.5">
                      {ticket.id}
                    </div>
                  </div>
                  <span className="text-sm text-muted-foreground truncate pr-2">
                    {customer?.name}
                  </span>
                  <span className="text-sm text-muted-foreground truncate pr-2">
                    {ticket.category}
                  </span>
                  <PriorityBadge priority={ticket.priority} />
                  <StatusBadge status={ticket.status} />
                  <span className="text-xs font-mono text-muted-foreground">
                    {formatDate(ticket.updatedAt)}
                  </span>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </PageWrap>
  );
}

// ─── Create Ticket ────────────────────────────────────────────────────────────

function CreateTicket({
  customers,
  onSubmit,
  onCancel,
}: {
  customers: Customer[];
  onSubmit: (
    data: Omit<Ticket, "id" | "createdAt" | "updatedAt" | "notes">
  ) => void;
  onCancel: () => void;
}) {
  const [customerId, setCustomerId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");

  const valid = customerId && title.trim() && category;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    onSubmit({ customerId, title, description, category, priority, status: "open" });
  }

  return (
    <PageWrap>
      <div className="px-8 py-8 max-w-2xl mx-auto">
        <div className="mb-6">
          <button
            onClick={onCancel}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4 cursor-pointer"
          >
            <ChevronLeft size={14} /> Back
          </button>
          <h1 className="text-lg font-semibold text-foreground">
            Create Ticket
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Open a new support ticket for a customer
          </p>
        </div>
        <form
          onSubmit={handleSubmit}
          className="bg-card border border-border rounded-lg p-6 space-y-5"
        >
          <Field label="Customer" required>
            <Select
              value={customerId}
              onChange={setCustomerId}
              placeholder="Select customer..."
              options={customers.map((c) => ({ value: c.id, label: c.name }))}
              className="w-full"
            />
          </Field>
          <Field label="Title" required>
            <Input
              value={title}
              onChange={setTitle}
              placeholder="Brief summary of the issue"
            />
          </Field>
          <Field label="Description">
            <Textarea
              value={description}
              onChange={setDescription}
              placeholder="Describe the issue in detail..."
              rows={5}
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Category" required>
              <Select
                value={category}
                onChange={setCategory}
                placeholder="Select category..."
                options={CATEGORIES.map((c) => ({ value: c, label: c }))}
                className="w-full"
              />
            </Field>
            <Field label="Priority">
              <Select
                value={priority}
                onChange={(v) => setPriority(v as Priority)}
                options={[
                  { value: "low", label: "Low" },
                  { value: "medium", label: "Medium" },
                  { value: "high", label: "High" },
                  { value: "critical", label: "Critical" },
                ]}
                className="w-full"
              />
            </Field>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-border">
            <span className="text-xs text-muted-foreground">
              Status defaults to{" "}
              <span className="text-foreground font-medium">Open</span>
            </span>
            <div className="flex items-center gap-2.5">
              <Btn variant="secondary" onClick={onCancel}>
                Cancel
              </Btn>
              <Btn type="submit" disabled={!valid}>
                Create Ticket
              </Btn>
            </div>
          </div>
        </form>
      </div>
    </PageWrap>
  );
}

// ─── Ticket Detail ────────────────────────────────────────────────────────────

function TicketDetail({
  ticket,
  customers,
  onBack,
  onUpdate,
}: {
  ticket: Ticket;
  customers: Customer[];
  onBack: () => void;
  onUpdate: (t: Ticket) => void;
}) {
  const [noteText, setNoteText] = useState("");
  const customer = customers.find((c) => c.id === ticket.customerId);

  function addNote() {
    if (!noteText.trim()) return;
    const newNote: Note = {
      id: generateId(),
      content: noteText.trim(),
      createdAt: new Date(),
    };
    onUpdate({
      ...ticket,
      notes: [...ticket.notes, newNote],
      updatedAt: new Date(),
    });
    setNoteText("");
  }

  return (
    <PageWrap>
      <div className="px-8 py-8 max-w-4xl mx-auto space-y-6">
        {/* Back */}
        <button
          onClick={onBack}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        >
          <ChevronLeft size={14} /> Back to tickets
        </button>

        {/* Header */}
        <div className="flex items-start gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-mono text-muted-foreground">
                {ticket.id}
              </span>
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
            </div>
            <h1 className="text-lg font-semibold text-foreground">
              {ticket.title}
            </h1>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Select
              value={ticket.status}
              onChange={(v) =>
                onUpdate({ ...ticket, status: v as Status, updatedAt: new Date() })
              }
              options={[
                { value: "open", label: "Open" },
                { value: "in-progress", label: "In Progress" },
                { value: "resolved", label: "Resolved" },
                { value: "closed", label: "Closed" },
              ]}
              className="text-xs"
            />
            <Select
              value={ticket.priority}
              onChange={(v) =>
                onUpdate({ ...ticket, priority: v as Priority, updatedAt: new Date() })
              }
              options={[
                { value: "low", label: "Low" },
                { value: "medium", label: "Medium" },
                { value: "high", label: "High" },
                { value: "critical", label: "Critical" },
              ]}
              className="text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-[1fr_240px] gap-5">
          {/* Main column */}
          <div className="space-y-5">
            {/* Description */}
            <div className="bg-card border border-border rounded-lg p-5">
              <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
                Description
              </h3>
              {ticket.description ? (
                <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
                  {ticket.description}
                </p>
              ) : (
                <p className="text-sm text-muted-foreground italic">
                  No description provided.
                </p>
              )}
            </div>

            {/* Progress notes */}
            <div className="bg-card border border-border rounded-lg overflow-hidden">
              <div className="px-5 py-3.5 border-b border-border">
                <h3 className="text-sm font-medium text-foreground">
                  Progress Notes
                </h3>
              </div>
              <div className="p-5">
                {ticket.notes.length === 0 && (
                  <p className="text-sm text-muted-foreground mb-4">
                    No notes yet — add the first update below.
                  </p>
                )}
                <div className="space-y-0 mb-4">
                  {ticket.notes.map((n, i) => (
                    <motion.div
                      key={n.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="flex gap-3"
                    >
                      <div className="flex flex-col items-center shrink-0">
                        <div className="w-2 h-2 rounded-full bg-primary mt-1.5" />
                        {i < ticket.notes.length - 1 && (
                          <div className="w-px flex-1 bg-border mt-1 min-h-4" />
                        )}
                      </div>
                      <div
                        className={clsx(
                          "flex-1",
                          i < ticket.notes.length - 1 ? "pb-5" : "pb-0"
                        )}
                      >
                        <p className="text-sm text-foreground leading-relaxed">
                          {n.content}
                        </p>
                        <span className="text-xs font-mono text-muted-foreground mt-1 block">
                          {formatDateTime(n.createdAt)}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </div>
                <div
                  className={clsx(
                    "space-y-2",
                    ticket.notes.length > 0 && "border-t border-border pt-4"
                  )}
                >
                  <Textarea
                    value={noteText}
                    onChange={setNoteText}
                    placeholder="Add a progress note..."
                    rows={3}
                  />
                  <div className="flex justify-end">
                    <Btn
                      size="sm"
                      onClick={addNote}
                      disabled={!noteText.trim()}
                    >
                      Add Note
                    </Btn>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Info sidebar */}
          <div className="space-y-3">
            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
                Details
              </h3>
              <div className="space-y-3">
                <DetailRow
                  icon={<User size={13} />}
                  label="Customer"
                  value={customer?.name ?? "—"}
                />
                <DetailRow
                  icon={<Tag size={13} />}
                  label="Category"
                  value={ticket.category}
                />
                <DetailRow
                  icon={<Calendar size={13} />}
                  label="Created"
                  value={formatDate(ticket.createdAt)}
                  mono
                />
                <DetailRow
                  icon={<Clock size={13} />}
                  label="Updated"
                  value={formatDate(ticket.updatedAt)}
                  mono
                />
              </div>
            </div>

            {customer && (
              <div className="bg-card border border-border rounded-lg p-4">
                <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                  Contact
                </h3>
                <div className="text-sm font-medium text-foreground">
                  {customer.name}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {customer.email}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {customer.phone}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </PageWrap>
  );
}

function DetailRow({
  icon,
  label,
  value,
  mono,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="text-muted-foreground mt-0.5 shrink-0">{icon}</span>
      <div>
        <div className="text-xs text-muted-foreground">{label}</div>
        <div
          className={clsx(
            "text-sm text-foreground",
            mono && "font-mono"
          )}
        >
          {value}
        </div>
      </div>
    </div>
  );
}

// ─── Customers ────────────────────────────────────────────────────────────────

function CustomersScreen({
  customers,
  tickets,
  onRegister,
}: {
  customers: Customer[];
  tickets: Ticket[];
  onRegister: () => void;
}) {
  const [search, setSearch] = useState("");

  const filtered = customers.filter(
    (c) =>
      !search ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PageWrap>
      <div className="px-8 py-8 max-w-4xl mx-auto space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-lg font-semibold text-foreground">
              Customers
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Manage your registered customers
            </p>
          </div>
          <Btn onClick={onRegister}>
            <Plus size={14} /> Register Customer
          </Btn>
        </div>

        <div className="relative max-w-xs">
          <Search
            size={13}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers..."
            className="w-full bg-card border border-border rounded pl-8 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus:border-primary/40 transition-all"
          />
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<Users size={20} className="text-muted-foreground" />}
            title="No customers found"
            description="Register your first customer to start creating tickets."
            action={
              <Btn onClick={onRegister} size="sm">
                <Plus size={13} /> Register Customer
              </Btn>
            }
          />
        ) : (
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,2fr)_minmax(0,1.4fr)_80px_80px] px-5 py-2.5 border-b border-border bg-muted/30">
              {["Name", "Email", "Phone", "Tickets", "Open"].map((h) => (
                <span
                  key={h}
                  className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
                >
                  {h}
                </span>
              ))}
            </div>
            {filtered.map((customer, i) => {
              const total = tickets.filter(
                (t) => t.customerId === customer.id
              ).length;
              const open = tickets.filter(
                (t) =>
                  t.customerId === customer.id && t.status === "open"
              ).length;
              return (
                <div
                  key={customer.id}
                  className={clsx(
                    "grid grid-cols-[minmax(0,2fr)_minmax(0,2fr)_minmax(0,1.4fr)_80px_80px] items-center px-5 py-3.5 transition-colors hover:bg-muted/40",
                    i < filtered.length - 1 && "border-b border-border"
                  )}
                >
                  <span className="text-sm font-medium text-foreground truncate pr-2">
                    {customer.name}
                  </span>
                  <span className="text-sm text-muted-foreground truncate pr-2">
                    {customer.email}
                  </span>
                  <span className="text-sm text-muted-foreground truncate pr-2">
                    {customer.phone}
                  </span>
                  <span className="text-sm font-mono text-foreground">
                    {total}
                  </span>
                  <span
                    className={clsx(
                      "text-sm font-mono",
                      open > 0
                        ? "text-sky-600 dark:text-sky-400"
                        : "text-muted-foreground"
                    )}
                  >
                    {open}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </PageWrap>
  );
}

// ─── Register Customer ────────────────────────────────────────────────────────

function RegisterCustomer({
  onSubmit,
  onCancel,
}: {
  onSubmit: (data: Omit<Customer, "id" | "createdAt">) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const valid = name.trim() && email.trim();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    onSubmit({ name: name.trim(), email: email.trim(), phone: phone.trim() });
  }

  return (
    <PageWrap>
      <div className="px-8 py-8 max-w-lg mx-auto">
        <div className="mb-6">
          <button
            onClick={onCancel}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4 cursor-pointer"
          >
            <ChevronLeft size={14} /> Back
          </button>
          <h1 className="text-lg font-semibold text-foreground">
            Register Customer
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Add a new customer to your support workspace
          </p>
        </div>
        <form
          onSubmit={handleSubmit}
          className="bg-card border border-border rounded-lg p-6 space-y-4"
        >
          <Field label="Full name" required>
            <Input
              value={name}
              onChange={setName}
              placeholder="e.g. Sarah Okonkwo"
            />
          </Field>
          <Field label="Email" required>
            <Input
              value={email}
              onChange={setEmail}
              placeholder="e.g. sarah@company.com"
              type="email"
            />
          </Field>
          <Field label="Phone">
            <Input
              value={phone}
              onChange={setPhone}
              placeholder="e.g. +1 555 000 1234"
              type="tel"
            />
          </Field>
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border">
            <Btn variant="secondary" onClick={onCancel}>
              Cancel
            </Btn>
            <Btn type="submit" disabled={!valid}>
              Register Customer
            </Btn>
          </div>
        </form>
      </div>
    </PageWrap>
  );
}

// ─── Shared helpers ───────────────────────────────────────────────────────────

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-foreground">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}

function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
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

// ─── App root ─────────────────────────────────────────────────────────────────

export default function App() {
  const [dark, setDark] = useState(false);
  const [screen, setScreen] = useState<Screen>("dashboard");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>(INITIAL_TICKETS);
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  function nav(s: Screen, id?: string) {
    setScreen(s);
    if (id) setSelectedId(id);
  }

  function handleCreateTicket(
    data: Omit<Ticket, "id" | "createdAt" | "updatedAt" | "notes">
  ) {
    const now = new Date();
    const next = tickets.length + 1;
    const newTicket: Ticket = {
      ...data,
      id: `TKT-${String(next).padStart(3, "0")}`,
      createdAt: now,
      updatedAt: now,
      notes: [],
    };
    setTickets((prev) => [newTicket, ...prev]);
    nav("tickets");
  }

  function handleRegisterCustomer(
    data: Omit<Customer, "id" | "createdAt">
  ) {
    const newCustomer: Customer = {
      ...data,
      id: `C-${generateId()}`,
      createdAt: new Date(),
    };
    setCustomers((prev) => [...prev, newCustomer]);
    nav("customers");
  }

  function handleUpdateTicket(updated: Ticket) {
    setTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  }

  const selectedTicket = tickets.find((t) => t.id === selectedId);

  const activeNav =
    screen === "ticket-detail" || screen === "create-ticket"
      ? "tickets"
      : screen === "register-customer"
      ? "customers"
      : screen;

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar
        active={activeNav}
        onNav={nav}
        dark={dark}
        onToggleDark={() => setDark((d) => !d)}
      />
      <main className="flex-1 overflow-y-auto">
        {screen === "dashboard" && (
          <Dashboard
            key="dashboard"
            tickets={tickets}
            customers={customers}
            onNav={nav}
            onCreateTicket={() => nav("create-ticket")}
          />
        )}
        {screen === "tickets" && (
          <TicketsList
            key="tickets"
            tickets={tickets}
            customers={customers}
            onNav={nav}
            onCreateTicket={() => nav("create-ticket")}
          />
        )}
        {screen === "create-ticket" && (
          <CreateTicket
            key="create-ticket"
            customers={customers}
            onSubmit={handleCreateTicket}
            onCancel={() => nav("tickets")}
          />
        )}
        {screen === "ticket-detail" && selectedTicket && (
          <TicketDetail
            key={selectedTicket.id}
            ticket={selectedTicket}
            customers={customers}
            onBack={() => nav("tickets")}
            onUpdate={handleUpdateTicket}
          />
        )}
        {screen === "customers" && (
          <CustomersScreen
            key="customers"
            customers={customers}
            tickets={tickets}
            onRegister={() => nav("register-customer")}
          />
        )}
        {screen === "register-customer" && (
          <RegisterCustomer
            key="register-customer"
            onSubmit={handleRegisterCustomer}
            onCancel={() => nav("customers")}
          />
        )}
      </main>
    </div>
  );
}
