# SupportFlix

Customer support ticket management system. Log, track, and resolve customer issues through a clean web interface backed by a RESTful API.

## Architecture

![Conceptual Framework](supportflix-conceptual-framework.svg)

```
┌─────────────────────────────────────────────────────────────┐
│                         Browser                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Vite Dev Server (:5173)  /  Production Build (dist) │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐ │   │
│  │  │Dashboard │ │ Tickets  │ │Customers │ │Ticket  │ │   │
│  │  │          │ │ List     │ │Screen    │ │Detail  │ │   │
│  │  └──────────┘ └──────────┘ └──────────┘ └────────┘ │   │
│  │        ┌──────────────────────────────────────┐      │   │
│  │        │  Shared Components (Btn, Select,     │      │   │
│  │        │  Badges, Sidebar, PageWrap, etc.)    │      │   │
│  │        └──────────────────────────────────────┘      │   │
│  │        ┌──────────────────────────────────────┐      │   │
│  │        │  API Client  ───  Transform Layer    │      │   │
│  │        │  (lib/api.ts)     (lib/transform.ts) │      │   │
│  │        └──────────────────────────────────────┘      │   │
│  └──────────────────────────────────────────────────────┘   │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTP /api/*
                         │ (Vite proxy in dev)
                         ▼
┌─────────────────────────────────────────────────────────────┐
│  Express API Server (:3000)                                  │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────────────┐ │
│  │Customers │ │ Tickets  │ │Comments  │ │ Categories     │ │
│  │ Routes   │ │ Routes   │ │ Routes   │ │ Routes         │ │
│  └──────────┘ └──────────┘ └──────────┘ └────────────────┘ │
│                    ┌──────────────────────┐                  │
│                    │  pg Pool (postgres)  │                  │
│                    └──────────────────────┘                  │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
              ┌────────────────────┐
              │   PostgreSQL DB    │
              │   (Supabase)       │
              └────────────────────┘
```

## Entity Relationship Diagram

```
┌───────────────────┐
│     customers     │
├───────────────────┤
│ id           UUID │──┐
│ name        TEXT  │  │
│ email       TEXT  │  │  One customer can have
│ phone      TEXT?  │  │  many tickets
│ created_at       │  │
│ updated_at       │  │
└───────────────────┘  │
                       │
  ┌────────────────────┘
  │
  │   ┌───────────────────┐       ┌──────────────────────┐
  │   │     tickets       │       │   ticket_comments    │
  ├───┤                   │       │                      │
  │   │ id           UUID │──┐    │ id             UUID  │
  │   │ title       TEXT  │  │    │ ticket_id    UUID    │──┘
  │   │ description TEXT? │  │    │ content      TEXT    │
  │   │ status      TEXT  │  │    │ created_at           │
  │   │ priority    TEXT  │  │    └──────────────────────┘
  │   │ customer_id UUID  │──┘
  │   │ category_id UUID? │──┐    One ticket can have
  │   │ created_at        │  │    many comments
  │   │ updated_at        │  │
  │   │ resolved_at      │  │
  │   │ closed_at        │  │
  └───────────────────┘  │
                         │
  ┌───────────────────┐  │
  │    categories     │  │
  ├───────────────────┤  │
  │ id           UUID │──┘
  │ name       TEXT   │    One category can have
  │ description TEXT? │    many tickets
  │ created_at       │
  │ updated_at       │
  └───────────────────┘
```

## Functional Requirements

### Customer Management
- **FR-1**: Register a new customer with name, email, and optional phone
- **FR-2**: View a searchable list of all registered customers with ticket counts
- **FR-3**: Prevent duplicate customer registrations (unique email constraint)

### Ticket Management
- **FR-4**: Create a support ticket with title, description, category, priority, and customer association
- **FR-5**: View a filterable/searchable list of all tickets
- **FR-6**: View detailed ticket information including description, status, priority, and timeline
- **FR-7**: Update ticket status (open → in-progress → resolved → closed)
- **FR-8**: Update ticket priority (low, medium, high, critical)

### Comments / Progress Notes
- **FR-9**: Add progress notes (comments) to a ticket
- **FR-10**: View a chronological timeline of all notes on a ticket

### Dashboard
- **FR-11**: View aggregate metrics: total tickets, open, in-progress, resolved counts
- **FR-12**: View distribution charts by status and priority
- **FR-13**: View a list of the 5 most recently updated tickets

### User Experience
- **FR-14**: Dark mode toggle
- **FR-15**: After registering a customer, auto-navigate to create a ticket for that customer
- **FR-16**: Responsive sidebar navigation with active state highlighting

## Non-Functional Requirements

### Performance
- **NFR-1**: Initial page load fetches all necessary data (customers, categories, tickets) in a single parallel request batch
- **NFR-2**: Ticket comments are loaded on-demand when viewing ticket detail, not pre-fetched

### Reliability
- **NFR-3**: All API endpoints return appropriate HTTP status codes (200, 201, 400, 404, 409, 500)
- **NFR-4**: API errors return structured JSON with descriptive error messages
- **NFR-5**: Frontend gracefully handles API failure with user-visible error messages
- **NFR-6**: Database-level constraints enforce data integrity (foreign keys, unique emails, non-null fields)

### Maintainability
- **NFR-7**: Type-safe API client with separate server and client type definitions
- **NFR-8**: Transform layer decouples API response shape from React component expectations
- **NFR-9**: Reusable UI components in a shared component library
- **NFR-10**: Screens extracted into standalone modules under `app/screens/`

### Security
- **NFR-11**: Input validation on all API write endpoints (required fields, trimmed strings)
- **NFR-12**: CORS enabled on the API server
- **NFR-13**: Parameterized SQL queries prevent injection

## Specs

| | |
|---|---|
| **Language** | TypeScript 7 (strict mode) across frontend and backend |
| **Frontend framework** | React 18 with hooks (useState, useEffect, useMemo) |
| **Backend framework** | Express 5 (Node.js) with async route handlers |
| **Database** | PostgreSQL with custom enums (`ticket_priority`, `ticket_status`) |
| **Database driver** | `pg` (node-postgres) with connection pooling |
| **Build tool** | Vite 6 with React and Tailwind plugins |
| **Styling** | Tailwind CSS 4 + CSS modules |
| **Animations** | Motion (framer-motion v12) |
| **Icons** | Lucide React |
| **UI primitives** | Radix UI primitives (via shadcn/ui) |
| **Testing (API)** | Vitest + Supertest (HTTP integration tests) |
| **Testing (FE)** | Vitest + Testing Library (component tests) |

## Project Structure

```
supportflix/
├── apps/
│   ├── api/                     # Express backend
│   │   └── src/
│   │       ├── server.ts        # Entry point (port 3000)
│   │       ├── app.ts           # Express app + middleware
│   │       ├── db.ts            # pg Pool connection
│   │       └── modules/
│   │           ├── customers/   # GET/POST /api/customers
│   │           ├── tickets/     # GET/POST/PATCH /api/tickets
│   │           ├── comments/    # GET/POST /api/tickets/:id/comments
│   │           └── categories/  # GET /api/categories
│   └── web/                     # Vite + React frontend
│       └── src/
│           ├── app/
│           │   ├── App.tsx      # Root component + screen routing
│           │   ├── components/  # Shared UI components
│           │   ├── screens/     # Page-level screen components
│           │   └── types.ts     # Screen navigation types
│           ├── lib/
│           │   ├── api.ts       # API client
│           │   ├── types.ts     # API response types
│           │   ├── local-types.ts # Client-side types
│           │   ├── transform.ts # API → client transformers
│           │   ├── constants.ts # Status/priority config
│           │   └── utils.ts     # Date formatters
│           └── main.tsx         # React entry point
├── supabase/
│   └── migrations/              # Database DDL
└── docs/                        # Documentation
    ├── architecture.md
    └── journey-maps.md
```

## Getting Started

### Prerequisites
- Node.js 22+
- PostgreSQL database (Supabase or local)
- pnpm (recommended) or npm

### Setup

```bash
# 1. Install dependencies
pnpm install

# 2. Configure environment
cp apps/api/.env.example apps/api/.env
# Edit .env with your DATABASE_URL (PostgreSQL connection string)

# 3. Run database migrations
# Apply supabase/migrations/001_initial_schema.sql to your database

# 4. Start the API server
cd apps/api && npx tsx src/server.ts

# 5. In another terminal, start the frontend
cd apps/web && npx vite

# 6. Open http://localhost:5173
```

### Development

| Command | Description |
|---|---|
| `cd apps/api && npx tsx src/server.ts` | Start backend on :3000 |
| `cd apps/api && npx vitest run` | Run API tests |
| `cd apps/web && npx vite` | Start frontend on :5173 |
| `cd apps/web && npx vitest run` | Run frontend tests |
| `cd apps/web && npx vite build` | Production build |

## Future Works

### Short-term
- **Customer detail page**: View customer profile with full ticket history, contact info, and activity log
- **Ticket assignment**: Assign tickets to support agents with ownership tracking
- **Email notifications**: Send notifications to customers on ticket status changes
- **Pagination**: Server-side pagination for tickets and customers lists

### Medium-term
- **Authentication & authorization**: Role-based access (admin, agent, customer)
- **File attachments**: Upload screenshots and files to tickets
- **SLA tracking**: Automatic escalation based on priority and elapsed time
- **Webhook integrations**: Outgoing webhooks for third-party tool integration
- **Audit log**: Track all changes to tickets and customer data
- **Multi-workspace**: Support multiple tenants/workspaces

### Long-term
- **Real-time updates**: WebSocket-based live updates when tickets are modified
- **AI-powered suggestions**: Auto-classify tickets, suggest resolutions based on history
- **Mobile app**: React Native companion app for agents on the go
- **Public knowledge base**: Self-service portal with searchable FAQ
- **Analytics & reporting**: Advanced dashboards with custom date ranges and exports
