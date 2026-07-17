# Migration Strategy

## Overview

Database schema changes follow a linear, sequential migration pattern. Each migration is a numbered `*.sql` file in `supabase/migrations/` that describes a single atomic schema change. Migrations are applied manually against the target database.

## File Convention

```
supabase/migrations/
├── 001_initial_schema.sql       # Initial schema (customers, categories, tickets, comments)
├── 002_apply_patch.sql          # Reconcile live schema with API requirements
└── <NNN>_<description>.sql      # Future migrations
```

Each file:
- Is prefixed with a zero-padded sequence number (`001`, `002`, …)
- Uses a short kebab-case description
- Contains only DDL (schema changes) — no application data except seed data
- Is idempotent where possible (`IF NOT EXISTS`, `DROP IF EXISTS`)

## Workflow

### Adding a new migration

1. Identify the schema change needed (new table, column, index, constraint, etc.)
2. Create the next numbered file: `supabase/migrations/003_<description>.sql`
3. Apply it locally first:
   ```bash
   psql "$DB_URL" -f supabase/migrations/003_<description>.sql
   ```
4. Update the route handlers in `apps/api/src/modules/*/` to use the new schema
5. Commit both the migration file and any code changes together

### Applying migrations to a fresh database

Run all `.sql` files in numeric order:

```bash
# One at a time
psql "$DB_URL" -f supabase/migrations/001_initial_schema.sql
psql "$DB_URL" -f supabase/migrations/002_apply_patch.sql
# ...

# Or in a loop
for f in supabase/migrations/*.sql; do
  echo "Applying $f..."
  psql "$DB_URL" -f "$f"
done
```

### Rolling back

Migrations are **additive only** (no rollback scripts). To revert:
1. Write a new migration that reverses the change (e.g., `DROP COLUMN`, `DROP TABLE`)
2. Apply it forward

## Schema Audit

### Current migration vs live schema

The live database differs from `001_initial_schema.sql` in several ways. Migration `002_apply_patch.sql` reconciles these differences.

| Entity | 001_initial_schema.sql | Live (what routes query) | 002_apply_patch.sql |
|---|---|---|---|
| `customers.phone` | Not present | `TEXT?` | `ADD COLUMN phone TEXT` |
| `customers.updated_at` | Not present | `TIMESTAMPTZ?` | `ADD COLUMN updated_at TIMESTAMPTZ` |
| `categories.description` | Not present | `TEXT?` | `ADD COLUMN description TEXT` |
| `categories.updated_at` | Not present | `TIMESTAMPTZ?` | `ADD COLUMN updated_at TIMESTAMPTZ` |
| `tickets.resolved_at` | Not present | `TIMESTAMPTZ?` | `ADD COLUMN resolved_at TIMESTAMPTZ` |
| `tickets.closed_at` | Not present | `TIMESTAMPTZ?` | `ADD COLUMN closed_at TIMESTAMPTZ` |
| `tickets.status` | `TEXT` | `ticket_status` enum | Cast to `ticket_status` enum |
| `tickets.priority` | `TEXT` | `ticket_priority` enum | Cast to `ticket_priority` enum |
| `comments` table | Named `comments` | Named `ticket_comments` | Drop `comments`, create `ticket_comments` |
| `comments.body` | `body TEXT` | `content TEXT` | Use `content` in new table |
| `comments.author_id` | `author_id UUID` | Not present | Omitted from new table |

## Rules

1. **Never edit a published migration.** If a migration has been applied to any environment, create a new migration to fix or extend it.
2. **Test locally first.** Always apply to a local database and verify route handler behaviour before committing.
3. **One concern per file.** Don't mix unrelated schema changes in a single migration.
4. **Document the why.** Each migration file should have a header comment explaining what it does and why.
5. **Seed data lives in migrations.** Reference data (categories, statuses, priorities) is inserted as part of the migration that creates the table.

## Connection

The API connects via a `DATABASE_URL` environment variable:

```
DB_URL=postgresql://<user>:<password>@<host>:<port>/<database>
```

To apply migrations:

```bash
psql "$DB_URL" -f supabase/migrations/001_initial_schema.sql
psql "$DB_URL" -f supabase/migrations/002_apply_patch.sql
```
