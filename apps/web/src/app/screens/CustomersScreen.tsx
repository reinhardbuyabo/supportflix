import { useState } from "react";
import { Plus, Search, Users } from "lucide-react";
import { clsx } from "clsx";
import type { Ticket, Customer } from "../../lib/local-types";
import { Btn, EmptyState, PageWrap } from "../components";

export function CustomersScreen({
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
