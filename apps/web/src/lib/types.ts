export type Priority = "low" | "medium" | "high" | "critical";
export type Status = "open" | "in-progress" | "resolved" | "closed";

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Ticket {
  id: string;
  title: string;
  description: string | null;
  customer_id: string;
  customer_name: string;
  customer_email?: string;
  customer_phone?: string;
  category_id: string;
  category_name: string;
  priority: Priority;
  status: Status;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
  closed_at: string | null;
}

export interface Comment {
  id: string;
  ticket_id: string;
  content: string;
  created_at: string;
}
