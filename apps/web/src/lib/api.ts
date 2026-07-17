import type { Customer, Category, Ticket, Comment } from "./types";

const BASE = "/api";

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    headers: { "Content-Type": "application/json", ...init?.headers },
    ...init,
  });
  let body: Record<string, unknown>;
  try {
    body = await res.json();
  } catch {
    throw new Error(
      `API server unreachable (${res.status} ${res.statusText}) — is the backend running on port 3000?`
    );
  }
  if (!res.ok) throw new Error(body.error as string || `Request failed: ${res.status}`);
  return body.data as T;
}

export function getCategories(): Promise<Category[]> {
  return request("/categories");
}

export function getCustomers(): Promise<Customer[]> {
  return request("/customers");
}

export function createCustomer(data: { name: string; email: string; phone?: string }): Promise<Customer> {
  return request("/customers", { method: "POST", body: JSON.stringify(data) });
}

export function getTickets(): Promise<Ticket[]> {
  return request("/tickets");
}

export function getTicket(id: string): Promise<Ticket> {
  return request(`/tickets/${id}`);
}

export function createTicket(data: {
  customer_id: string;
  category_id: string;
  title: string;
  description?: string;
  priority?: string;
  status?: string;
}): Promise<Ticket> {
  return request("/tickets", { method: "POST", body: JSON.stringify(data) });
}

export function updateTicket(id: string, data: Partial<{ priority: string; status: string; description: string; title: string }>): Promise<Ticket> {
  return request(`/tickets/${id}`, { method: "PATCH", body: JSON.stringify(data) });
}

export function getComments(ticketId: string): Promise<Comment[]> {
  return request(`/tickets/${ticketId}/comments`);
}

export function createComment(ticketId: string, content: string): Promise<Comment> {
  return request(`/tickets/${ticketId}/comments`, { method: "POST", body: JSON.stringify({ content }) });
}
