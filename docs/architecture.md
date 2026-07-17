# Architecture

## System Overview

SupportFlix follows a two-tier architecture: a React single-page application communicates with an Express REST API over HTTP. The API connects to a PostgreSQL database (hosted on Supabase). In development, Vite's built-in proxy forwards `/api/*` requests to the backend.

## Decision Records

### Why Express over Next.js/NestJS?
The project scope is a focused REST API with under 15 endpoints. Express provides the necessary routing and middleware capabilities without the overhead of a full framework. Express 5 offers native async error handling and improved router performance.

### Why state-based routing instead of react-router?
The app has exactly 6 screens with no deeply nested routes. A simple `screen` state variable with conditional rendering avoids the complexity of a routing library while keeping navigation explicit and testable.

### Why a transform layer between API and client?
The API returns snake_case JSON with ISO date strings. React components prefer camelCase properties and `Date` objects. A dedicated transform layer (`lib/transform.ts`) decouples API schema changes from component code and keeps data normalization in one place.

### Why raw pg Pool instead of an ORM?
For a schema with 4 tables and straightforward queries, raw SQL with parameterized queries is simpler, more transparent, and easier to optimize than an ORM. The route handlers are thin — they parse input, run a query, and return JSON.

## Component Architecture

```
┌──────────────────────────────────────────────┐
│                  App.tsx                      │
│  ┌──────────┐  ┌───────────────────────────┐ │
│  │  State    │  │  Screen Router            │ │
│  │  ─────── │  │  ────────────              │ │
│  │  screen   │  │  screen === "dashboard"   │ │
│  │  tickets  │  │    → <Dashboard />        │ │
│  │  customers│  │  screen === "tickets"     │ │
│  │  dark     │  │    → <TicketsList />      │ │
│  │  loading  │  │  screen === "create-ticket"│ │
│  │  error    │  │    → <CreateTicket />     │ │
│  └──────────┘  │  screen === "ticket-detail"│ │
│                │    → <TicketDetail />      │ │
│                │  screen === "customers"    │ │
│                │    → <CustomersScreen />   │ │
│                │  screen === "register"     │ │
│                │    → <RegisterCustomer />  │ │
│                └───────────────────────────┘ │
│  ┌──────────────────────────────────────────┐ │
│  │  Data Flow                               │ │
│  │  ┌─────────┐  ┌───────────┐  ┌────────┐ │ │
│  │  │ API     │→ │ Transform │→ │ React  │ │ │
│  │  │ Client  │  │ Layer     │  │ State  │ │ │
│  │  └─────────┘  └───────────┘  └────────┘ │ │
│  └──────────────────────────────────────────┘ │
└──────────────────────────────────────────────┘
         │                               ▲
         │ HTTP fetch                    │ props + callbacks
         ▼                               │
┌──────────────────────────────────────────────┐
│              Express API (:3000)              │
│  ┌──────────┐ ┌──────────┐ ┌───────────────┐ │
│  │  Routes  │→│  Query   │→│   Response    │ │
│  │  Layer   │  │  Builder │  │  Formatting  │ │
│  └──────────┘ └──────────┘ └───────────────┘ │
│                    │                          │
│                    ▼                          │
│          ┌──────────────────┐                │
│          │   pg Pool        │                │
│          │   (connection)   │                │
│          └──────────────────┘                │
└──────────────────────────────────────────────┘
```

## Data Flow

### Initial Page Load
```
1. Browser loads index.html → React mounts
2. useEffect fires three parallel requests:
   ├── GET /api/categories  →  setCategories(raw)
   ├── GET /api/customers   →  toLocalCustomer → setCustomers
   └── GET /api/tickets     →  toLocalTicket   → setTickets
3. loading = false → screen renders
```

### Ticket Creation
```
1. User fills CreateTicket form → clicks submit
2. POST /api/tickets with { customer_id, category_id, title, ... }
3. API validates, inserts into DB, returns full ticket object
4. Frontend transforms via toLocalTicket, prepends to state
5. Active customer context cleared, navigated to /tickets
```

### Comment Addition
```
1. User types note in TicketDetail → clicks "Add Note"
2. POST /api/tickets/:id/comments with { content }
3. API inserts into ticket_comments, returns comment
4. Frontend transforms via toLocalComment, appends to local notes[]
5. Textarea cleared, note appears in timeline
```

### Customer Registration + Quick Ticket
```
1. User fills RegisterCustomer form → clicks submit
2. POST /api/customers with { name, email, phone }
3. API validates unique email, inserts, returns customer
4. Frontend sets activeCustomerId = new customer's id
5. Navigated to CreateTicket with customer pre-selected & locked
```

## Database Schema

See [ERD in README](../README.md#entity-relationship-diagram).

### Effective Schema Notes

The live database differs from the initial migration in several ways:

| Table | Migration | Effective (Live) |
|---|---|---|
| `customers` | No `phone`, `updated_at` | Has `phone TEXT?`, `updated_at TIMESTAMPTZ` |
| `categories` | No `description`, `updated_at` | Has `description TEXT?`, `updated_at TIMESTAMPTZ` |
| `tickets` | No `resolved_at`, `closed_at` | Has `resolved_at TIMESTAMPTZ?`, `closed_at TIMESTAMPTZ?` |
| `comments` | Table named `comments`, column `body` | Table named `ticket_comments`, column `content`, no `author_id` |

The migration file should be updated to reflect the live schema.

## API Conventions

- **Base path**: `/api`
- **Request body**: JSON with `Content-Type: application/json`
- **Response format**: `{ data: ... }` for success, `{ error: "..." }` for failure
- **Status codes**: 200 (success), 201 (created), 400 (bad request), 404 (not found), 409 (conflict), 500 (server error)
- **Case**: snake_case in API responses, camelCase in frontend
- **Timestamps**: ISO 8601 strings in API, `Date` objects in frontend

## Frontend Conventions

- **State routing**: Single `screen` state variable drives which component renders
- **Nested screen highlighting**: Sidebar highlights the parent tab for detail/create screens
- **Component tree**: Shared primitives in `app/components/`, screens in `app/screens/`, inline screens stay in `App.tsx`
- **Styling**: Tailwind utility classes with CSS modules for custom styles
- **Animations**: `motion` (framer-motion) for page transitions and list animations
