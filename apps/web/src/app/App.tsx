import { useState, useMemo, useEffect } from "react";
import { motion } from "motion/react";
import {
  Plus,
  ChevronLeft,
  ArrowRight,
  Clock,
  Calendar,
  Tag,
  User,
} from "lucide-react";
import { clsx } from "clsx";
import { formatDate, formatDateTime } from "../lib/utils";
import * as api from "../lib/api";
import { toLocalCustomer, toLocalTicket, toLocalComment } from "../lib/transform";
import type { Category } from "../lib/types";
import {
  PriorityBadge,
  StatusBadge,
  Btn,
  Input,
  Textarea,
  Select,
  Field,
  EmptyState,
  DetailRow,
  PageWrap,
  Sidebar,
} from "./components";
import type { Screen } from "./types";
import type { Priority, Status, Customer, Ticket, Note } from "../lib/local-types";
import { TicketsList } from "./screens/TicketsList";
import { CustomersScreen } from "./screens/CustomersScreen";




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

// ─── Create Ticket ────────────────────────────────────────────────────────────

function CreateTicket({
  customers,
  categories,
  onSubmit,
  onCancel,
  initialCustomerId,
}: {
  customers: Customer[];
  categories: Category[];
  onSubmit: (
    data: Omit<Ticket, "id" | "createdAt" | "updatedAt" | "notes"> & { category_id?: string }
  ) => void;
  onCancel: () => void;
  initialCustomerId?: string;
}) {
  const [customerId, setCustomerId] = useState(initialCustomerId || "");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");

  const selectedCustomer = customers.find((c) => c.id === customerId);
  const valid = customerId && title.trim() && categoryId;
  const selectedCategory = categories.find((c) => c.id === categoryId);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    onSubmit({
      customerId,
      title,
      description,
      category: selectedCategory?.name || "",
      category_id: categoryId,
      priority,
      status: "open" as const,
    });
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

        {selectedCustomer && (
          <div className="mb-5 flex items-center gap-2 bg-primary/5 border border-primary/20 rounded-lg px-4 py-3 text-sm">
            <span className="text-muted-foreground">Creating ticket as</span>
            <span className="font-medium text-foreground">{selectedCustomer.name}</span>
            <span className="text-muted-foreground text-xs">({selectedCustomer.email})</span>
          </div>
        )}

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
              disabled={!!initialCustomerId}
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
                value={categoryId}
                onChange={setCategoryId}
                placeholder="Select category..."
                options={categories.map((c) => ({ value: c.id, label: c.name }))}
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
  const [notes, setNotes] = useState<Note[]>(ticket.notes);
  const [noteText, setNoteText] = useState("");
  const customer = customers.find((c) => c.id === ticket.customerId);

  useEffect(() => {
    api.getComments(ticket.id).then((comments) => {
      setNotes(comments.map(toLocalComment));
    }).catch(() => {});
  }, [ticket.id]);

  async function addNote() {
    if (!noteText.trim()) return;
    try {
      const created = await api.createComment(ticket.id, noteText.trim());
      const newNote = toLocalComment(created);
      setNotes((prev) => [...prev, newNote]);
      setNoteText("");
    } catch (err) {
      console.error("Failed to add note:", err);
    }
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
                {notes.length === 0 && (
                  <p className="text-sm text-muted-foreground mb-4">
                    No notes yet — add the first update below.
                  </p>
                )}
                <div className="space-y-0 mb-4">
                  {notes.map((n, i) => (
                    <motion.div
                      key={n.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="flex gap-3"
                    >
                      <div className="flex flex-col items-center shrink-0">
                        <div className="w-2 h-2 rounded-full bg-primary mt-1.5" />
                        {i < notes.length - 1 && (
                          <div className="w-px flex-1 bg-border mt-1 min-h-4" />
                        )}
                      </div>
                      <div
                        className={clsx(
                          "flex-1",
                          i < notes.length - 1 ? "pb-5" : "pb-0"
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
                    notes.length > 0 && "border-t border-border pt-4"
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

// ─── Register Customer ────────────────────────────────────────────────────────

const PHONE_RE = /^\+254\d{7,12}$/;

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

  const phoneValid = !phone || PHONE_RE.test(phone);
  const valid = name.trim() && email.trim() && phoneValid;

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
              placeholder="e.g. +254712345678"
              type="tel"
            />
            {phone && !phoneValid && (
              <p className="text-xs text-destructive mt-1">
                Phone must start with +254 followed by 7–12 digits
              </p>
            )}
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

// ─── App root ─────────────────────────────────────────────────────────────────

export default function App() {
  const [dark, setDark] = useState(false);
  const [screen, setScreen] = useState<Screen>("dashboard");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeCustomerId, setActiveCustomerId] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    async function load() {
      try {
        const [cats, custs, ticks] = await Promise.all([
          api.getCategories(),
          api.getCustomers(),
          api.getTickets(),
        ]);
        setCategories(cats);
        setCustomers(custs.map(toLocalCustomer));
        setTickets(ticks.map(toLocalTicket));
      } catch (err) {
        setLoadError(String(err));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function nav(s: Screen, id?: string) {
    setScreen(s);
    if (id) setSelectedId(id);
  }

  async function handleCreateTicket(
    data: Omit<Ticket, "id" | "createdAt" | "updatedAt" | "notes"> & { category_id?: string }
  ) {
    try {
      const { category_id, ...rest } = data as any;
      const created = await api.createTicket({
        customer_id: rest.customerId,
        category_id: category_id || "",
        title: rest.title,
        description: rest.description,
        priority: rest.priority,
        status: "open",
      });
      setTickets((prev) => [toLocalTicket(created), ...prev]);
      setActiveCustomerId(null);
      nav("tickets");
    } catch (err) {
      console.error("Failed to create ticket:", err);
    }
  }

  async function handleRegisterCustomer(
    data: Omit<Customer, "id" | "createdAt">
  ) {
    try {
      const created = await api.createCustomer({
        name: data.name,
        email: data.email,
        phone: data.phone || undefined,
      });
      const local = toLocalCustomer(created);
      setCustomers((prev) => [...prev, local]);
      setActiveCustomerId(local.id);
      nav("create-ticket");
    } catch (err) {
      console.error("Failed to create customer:", err);
    }
  }

  async function handleUpdateTicket(updated: Ticket) {
    try {
      const patched = await api.updateTicket(updated.id, {
        status: updated.status,
        priority: updated.priority,
      });
      setTickets((prev) =>
        prev.map((t) => (t.id === patched.id ? toLocalTicket(patched) : t))
      );
    } catch (err) {
      console.error("Failed to update ticket:", err);
    }
  }

  function handleCancelCreateTicket() {
    setActiveCustomerId(null);
    nav("tickets");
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
        {loading && (
          <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
            Loading...
          </div>
        )}
        {loadError && !loading && (
          <div className="flex items-center justify-center h-full text-sm text-destructive">
            {loadError}
          </div>
        )}
        {!loading && !loadError && screen === "dashboard" && (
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
            key={"create-ticket" + (activeCustomerId || "")}
            customers={customers}
            categories={categories}
            initialCustomerId={activeCustomerId || undefined}
            onSubmit={handleCreateTicket}
            onCancel={handleCancelCreateTicket}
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
