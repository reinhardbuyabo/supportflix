export type Priority = "low" | "medium" | "high" | "critical";
export type Status = "open" | "in-progress" | "resolved" | "closed";

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  createdAt: Date;
}

export interface Note {
  id: string;
  content: string;
  createdAt: Date;
}

export interface Ticket {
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
