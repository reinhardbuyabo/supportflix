import type { Ticket as ApiTicket, Customer as ApiCustomer, Comment as ApiComment } from "./types";
import type { Customer, Ticket, Note } from "./local-types";

export function toLocalCustomer(api: ApiCustomer): Customer {
  return {
    id: api.id,
    name: api.name,
    email: api.email,
    phone: api.phone ?? "",
    createdAt: new Date(api.created_at),
  };
}

export function toLocalTicket(api: ApiTicket): Ticket {
  return {
    id: api.id,
    title: api.title,
    description: api.description ?? "",
    customerId: api.customer_id,
    category: api.category_name,
    priority: api.priority,
    status: api.status,
    createdAt: new Date(api.created_at),
    updatedAt: new Date(api.updated_at),
    notes: [],
  };
}

export function toLocalComment(api: ApiComment): Note {
  return {
    id: api.id,
    content: api.content,
    createdAt: new Date(api.created_at),
  };
}
