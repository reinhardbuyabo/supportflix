# User Journey Maps

## Journey 1: Support Agent Creates a Ticket for a Customer

### Precondition
Agent is logged in and viewing the Dashboard.

```
Step 1: Agent sees Dashboard summary
├── Views 4 metric cards (Total / Open / In Progress / Resolved)
├── Views status and priority distribution charts
└── Sees 5 most recently updated tickets

Step 2: Agent navigates to Customers
├── Clicks "Customers" in sidebar
├── Searches for customer by name or email
└── Verifies customer exists in the system

Step 3: Agent registers a new customer (if needed)
├── Clicks "Register Customer"
├── Fills in name, email, optional phone
├── Submits form
├── System validates unique email
└── Auto-navigates to Create Ticket with customer pre-selected

Step 4: Agent creates support ticket
├── Customer is already selected (locked if from registration)
├── Selects category (Billing, Technical, Account, etc.)
├── Enters title and description
├── Sets priority (Low, Medium, High, Critical)
└── Clicks "Create Ticket"

Step 5: Agent verifies ticket appears
├── Navigated back to Tickets list
├── New ticket shows at the top
└── Can see assigned status badge and priority badge
```

### Success
The ticket is created and visible in the system. The customer has a record of their issue.

### Edge Cases
- **Duplicate email**: Registration fails with 409 — agent must find existing customer
- **Network failure**: API error displayed — agent can retry
- **Missing required fields**: Submit button disabled until valid

---

## Journey 2: Support Lead Tracks and Updates Ticket Progress

### Precondition
Agent has tickets assigned/is monitoring the queue.

```
Step 1: Agent opens Tickets list
├── Views all tickets sorted by most recent
├── Uses search to find specific ticket by title, ID, or customer name
├── Filters by customer, status, or priority
└── Identifies ticket that needs attention

Step 2: Agent views ticket detail
├── Clicks on ticket row
├── Sees full ticket information:
│   ├── Title and description
│   ├── Current status and priority
│   ├── Customer name and contact info
│   ├── Category assignment
│   └── Created and updated timestamps
└── Reviews existing progress notes

Step 3: Agent updates ticket status
├── Changes status from "In Progress" to "Resolved" via dropdown
├── System updates the ticket immediately
└── Status badge updates in real-time

Step 4: Agent adds progress note
├── Types update in the textarea
├── Clicks "Add Note"
├── Note appears in chronological timeline
└── All collaborators can see the update

Step 5: Agent navigates back to Tickets list
├── Clicks "Back to tickets"
├── Updated ticket reflects new status in the list
└── Dashboard metrics reflect the change
```

### Success
Ticket progress is documented and status is kept current. The team has visibility into what's happening.

### Edge Cases
- **Empty notes list**: Shows "No notes yet — add the first update below" placeholder
- **Rapid status changes**: Each change triggers a PATCH request; UI updates immediately
- **Viewing while another agent updates**: No real-time sync — refresh to see latest

---

## Journey 3: Support Lead Monitors Team Performance via Dashboard

### Precondition
Agent opens the app and lands on the Dashboard.

```
Step 1: Agent views high-level metrics
├── Total tickets: overall volume
├── Open tickets: unaddressed issues
├── In Progress: actively worked
└── Resolved: completed

Step 2: Agent analyzes distribution
├── Status chart: visual breakdown of ticket states
├── Priority chart: shows critical/high/medium/low distribution
└── Identifies if critical tickets are being addressed

Step 3: Agent reviews recent activity
├── Scans "Recent Tickets" list
├── Notes which customers have recent activity
├── Identifies any stale or stalled tickets
└── Clicks "View all" to see full list

Step 4: Agent drills into specific ticket
├── Clicks recent ticket row
├── Reviews latest notes and status changes
└── Takes action (adds note, changes assignee, updates priority)
```

### Success
Agent has situational awareness of all support activity and can make data-driven decisions.

### Edge Cases
- **No tickets yet**: Charts show zero values, "No tickets yet" empty state
- **Single ticket**: Charts show 100% distribution for the one status/priority
- **High volume**: Dashboard always shows top 5 recent; full list available via navigation

---

## Journey 4: New Team Member Gets Oriented

### Precondition
New support agent joins the team and opens the app for the first time.

```
Step 1: Agent opens app
├── Dashboard loads with data
├── Dark mode toggle available for preference
└── Sidebar shows three main sections: Dashboard, Tickets, Customers

Step 2: Agent explores Customers
├── Views complete customer list
├── Understands customer base
└── Sees how many tickets each customer has

Step 3: Agent explores Tickets
├── Filters by status to see open vs. resolved tickets
├── Understands priority levels via color-coded badges
└── Clicks into a ticket to see its full lifecycle

Step 4: Agent practices creating a ticket
├── Navigates to Customers
├── Finds a customer or registers a test customer
├── Creates a sample ticket
└── Adds a test progress note
```

### Success
New agent understands the system's structure and can perform all core tasks.

### Edge Cases
- **Empty system on first day**: Register first customer to seed data
- **Accidental duplicate customer**: Email uniqueness prevents duplicates with clear error
- **Accidental status change**: No confirmation dialog — status can be changed back
