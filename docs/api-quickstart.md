# API Quickstart

> **Postman**: Import `docs/openapi.yaml` (OpenAPI 3.0) to generate the full collection.
> **Base URL**: `http://localhost:3000/api`

## Prerequisites

```bash
# Start the API server
cd apps/api && npx tsx src/server.ts
```

All examples below assume `:3000` is running.

---

## 1. Health

```bash
curl http://localhost:3000/api/health
# {"status":"ok","service":"supportflix-api"}

curl http://localhost:3000/api/health/db
# {"status":"ok","time":"2026-07-17T08:40:59.475Z"}
```

---

## 2. Categories

```bash
# List categories
curl http://localhost:3000/api/categories
# {"data":[{"id":"...","name":"Account",...}]}
```

Sample response:
```json
{
  "data": [
    {
      "id": "15bace67-0253-4f5d-88f7-0e19615de3bf",
      "name": "Account",
      "description": null,
      "created_at": "2026-07-17T08:40:59.394Z",
      "updated_at": "2026-07-17T08:40:59.394Z"
    }
  ]
}
```

---

## 3. Customers

### List customers
```bash
curl http://localhost:3000/api/customers
```

### Create customer
```bash
curl -X POST http://localhost:3000/api/customers \
  -H "Content-Type: application/json" \
  -d '{"name":"Sarah Okonkwo","email":"sarah@company.com","phone":"+1 555 000 1234"}'
```

**Errors:**
```bash
# 400 — missing name or email
curl -X POST http://localhost:3000/api/customers \
  -H "Content-Type: application/json" \
  -d '{"name":"Sarah"}'
# {"error":"name and email are required"}

# 409 — duplicate email
curl -X POST http://localhost:3000/api/customers \
  -H "Content-Type: application/json" \
  -d '{"name":"Another","email":"sarah@company.com"}'
# {"error":"A customer with this email already exists"}
```

---

## 4. Tickets

### List tickets
```bash
curl http://localhost:3000/api/tickets
```

### Create ticket
```bash
curl -X POST http://localhost:3000/api/tickets \
  -H "Content-Type: application/json" \
  -d '{
    "customer_id": "<uuid-from-customers>",
    "category_id": "<uuid-from-categories>",
    "title": "Login button not responding on Safari",
    "description": "Users on Safari 17 cannot click the login button.",
    "priority": "high"
  }'
```

### Get ticket details
```bash
curl http://localhost:3000/api/tickets/<ticket-uuid>
```

### Update ticket (status, priority, etc.)
```bash
curl -X PATCH http://localhost:3000/api/tickets/<ticket-uuid> \
  -H "Content-Type: application/json" \
  -d '{"status":"in-progress","priority":"critical"}'
```

**Errors:**
```bash
# 400 — missing required fields on create
curl -X POST http://localhost:3000/api/tickets \
  -H "Content-Type: application/json" \
  -d '{"title":"Missing IDs"}'
# {"error":"customer_id, category_id, and title are required"}

# 400 — empty PATCH
curl -X PATCH http://localhost:3000/api/tickets/<uuid> \
  -H "Content-Type: application/json" \
  -d '{}'
# {"error":"No fields to update"}

# 404 — wrong ID
curl http://localhost:3000/api/tickets/00000000-0000-0000-0000-000000000000
# {"error":"Ticket not found"}
```

---

## 5. Comments

### List comments for a ticket
```bash
curl http://localhost:3000/api/tickets/<ticket-uuid>/comments
```

### Add a comment
```bash
curl -X POST http://localhost:3000/api/tickets/<ticket-uuid>/comments \
  -H "Content-Type: application/json" \
  -d '{"content":"Investigated the login flow — root cause identified."}'
```

**Error:**
```bash
# 400 — blank content
curl -X POST http://localhost:3000/api/tickets/<uuid>/comments \
  -H "Content-Type: application/json" \
  -d '{"content":""}'
# {"error":"content is required"}
```

---

## Postman Setup

1. Open Postman → **Import** → select `docs/openapi.yaml`
2. All endpoints are grouped by tag: Health, Categories, Customers, Tickets, Comments
3. Set `baseUrl` variable to `http://localhost:3000/api`
4. Replace `<uuid>` placeholders with actual IDs from GET responses

### Suggested test order

| Step | Action | Endpoint |
|------|--------|----------|
| 1 | Verify server is up | `GET /health` |
| 2 | Fetch category IDs | `GET /categories` |
| 3 | Create a customer | `POST /customers` |
| 4 | Create a ticket | `POST /tickets` |
| 5 | View ticket details | `GET /tickets/:id` |
| 6 | Update ticket status | `PATCH /tickets/:id` |
| 7 | Add a comment | `POST /tickets/:id/comments` |
| 8 | List comments | `GET /tickets/:id/comments` |

## Enums Reference

| Field | Values |
|---|---|
| `priority` | `low`, `medium`, `high`, `critical` |
| `status` | `open`, `in-progress`, `resolved`, `closed` |
