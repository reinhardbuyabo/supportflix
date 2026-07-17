import { useState, useMemo } from "react";
import { motion } from "motion/react";
import { Ticket as TicketIcon, Plus, Search, X, ArrowRight } from "lucide-react";
import { clsx } from "clsx";
import type { Ticket, Customer } from "../../lib/local-types";
import type { Screen } from "../types";
import { formatDate } from "../../lib/utils";
import { PriorityBadge, StatusBadge, Btn, Select, EmptyState, PageWrap } from "../components";

export function TicketsList({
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
