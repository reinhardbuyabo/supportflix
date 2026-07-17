Design and build a complete modern, minimalistic customer support issue management web application called **SupportFlix**.

The application is used by support teams to register customers, create and manage customer support tickets, track progress, and quickly understand the current state of support issues.

The design should feel **clean, modern, calm, professional, and highly usable**. Avoid a generic SaaS template look. Prioritize clarity, whitespace, hierarchy, and efficient workflows.

## PRODUCT CONTEXT

SupportFlix allows users to:

1. Register a customer
2. Create a support ticket
3. Assign a ticket category
4. Set ticket priority:

   * Low
   * Medium
   * High
   * Critical
5. Update ticket status:

   * Open
   * In Progress
   * Resolved
   * Closed
6. Add comments or progress notes to a ticket
7. View a list of tickets
8. Search and filter tickets by:

   * Customer
   * Status
   * Priority
   * Date
9. View a simple dashboard showing ticket totals by:

   * Customer
   * Status
   * Priority
   * Date

This is an MVP. Keep the experience focused and avoid unnecessary enterprise features.

## DESIGN DIRECTION

Create a **minimalistic modern desktop-first web application**.

Visual characteristics:

* Clean
* Spacious
* Minimal
* Professional
* Modern
* Highly legible
* Calm and focused
* Strong visual hierarchy
* Subtle visual details

Avoid:

* Excessive gradients
* Glassmorphism
* Heavy drop shadows
* Excessive rounded cards
* Overly colorful dashboards
* Decorative illustrations
* Unnecessary charts
* Cluttered layouts
* Generic admin panel styling

Use **subtle borders, spacing, typography, and restrained color accents** to create hierarchy.

The UI should feel similar to a thoughtfully designed modern productivity tool rather than a traditional CRM or enterprise dashboard.

## LIGHT AND DARK MODE

The application MUST support both **light mode and dark mode**.

Design both themes intentionally rather than simply inverting colors.

### Light mode

Use:

* Warm or neutral off-white page background
* White or slightly elevated surfaces
* Dark charcoal text
* Muted gray secondary text
* Very subtle borders
* One restrained primary accent color

### Dark mode

Use:

* Deep charcoal or near-black background
* Slightly lighter dark surfaces
* Soft off-white primary text
* Muted gray secondary text
* Subtle low-contrast borders
* The same primary accent color adapted for dark mode

The dark mode should feel premium and comfortable for long periods of use.

Do not use pure black and pure white everywhere.

Ensure:

* WCAG-conscious contrast
* Clear focus states
* Readable secondary text
* Status and priority badges remain understandable in both themes

Include a **theme toggle** in the application shell.

## APPLICATION STRUCTURE

Create a persistent application shell with:

### Left sidebar navigation

Include:

* SupportFlix logo/wordmark
* Dashboard
* Tickets
* Customers

At the bottom of the sidebar include:

* Theme toggle
* Small user/profile area

The sidebar should be visually quiet and minimal.

Use clear icons with labels.

The active navigation item should be visually obvious but subtle.

### Main content area

The main content area should:

* Have generous horizontal spacing
* Use a consistent max-width/content grid
* Support responsive behavior
* Maintain strong hierarchy between page title, actions, filters, and content

## SCREEN 1: DASHBOARD

Create a clean dashboard for support overview.

Header:

* Page title: "Dashboard"
* Short supporting text such as "Overview of your customer support activity"
* Primary action button: "Create Ticket"

Dashboard content:

### Ticket summary cards

Create four summary metrics:

* Total Tickets
* Open
* In Progress
* Resolved

Use compact, elegant metric cards.

Each card should include:

* Metric label
* Large total number
* Optional subtle trend or contextual text

Do not make the cards visually loud.

### Ticket overview section

Create a simple ticket overview visualization showing ticket totals by status.

Use a restrained visualization such as a horizontal bar breakdown or clean donut chart.

Prioritize readability over visual complexity.

### Priority breakdown

Show ticket distribution by:

* Low
* Medium
* High
* Critical

Use restrained visual indicators.

### Recent tickets

Create a compact recent tickets table/list.

Columns:

* Ticket
* Customer
* Priority
* Status
* Date

Each ticket should be clickable.

Include a "View all tickets" action.

The dashboard should feel useful at a glance.

## SCREEN 2: TICKETS LIST

Create the main ticket management screen.

Header:

* Page title: "Tickets"
* Supporting text: "Manage and track customer support issues"
* Primary button: "Create Ticket"

Below the header, create a search and filtering area.

### Search

Include a search input with placeholder:

"Search tickets..."

Search should visually support searching by ticket title, description, or customer.

### Filters

Create filter controls for:

* Customer
* Status
* Priority
* Date

Use clean dropdowns/popovers.

Include a "Clear filters" action when filters are active.

The filter area should feel compact and not dominate the screen.

### Ticket table

Create a clean, modern ticket table.

Columns:

* Ticket
* Customer
* Category
* Priority
* Status
* Updated

Each row should be clickable.

Use:

* Status badges
* Priority indicators
* Truncated text where appropriate
* Clear hover state

Include pagination or a simple load-more pattern.

### Empty state

Design an empty state for when there are no tickets.

Include:

* Simple icon or abstract visual
* "No tickets found"
* Helpful supporting text
* Action to create a ticket

Also design a filtered empty state where no tickets match the current filters.

## SCREEN 3: CREATE TICKET

Create a focused ticket creation form.

The form should not feel like a long enterprise form.

Fields:

* Customer
* Ticket title
* Description
* Category
* Priority

Status should default to "Open".

Use clear field labels and helpful placeholders.

Layout:

* Main form content
* Optional subtle contextual panel or summary area

Primary action:

"Create Ticket"

Secondary action:

"Cancel"

The form should feel calm, simple, and fast to complete.

## SCREEN 4: TICKET DETAILS

Create a detailed ticket view.

Header should include:

* Back navigation
* Ticket title
* Ticket identifier
* Status badge
* Priority badge

Include clear actions to:

* Change status
* Change priority
* Edit ticket

### Ticket information section

Show:

* Customer
* Category
* Created date
* Last updated date

### Description

Display the ticket description in a clean readable format.

### Progress notes / comments

Create a ticket activity area.

Use a clean vertical timeline or chronological comment layout.

Each progress note should include:

* Note content
* Timestamp

Create an input area for:

"Add a progress note..."

Include an "Add note" action.

The ticket details screen should feel like the primary workspace for resolving a support issue.

## SCREEN 5: CUSTOMERS

Create a customer management screen.

Header:

* Page title: "Customers"
* Supporting text: "Manage your registered customers"
* Primary action: "Register Customer"

Create a search input.

Create a clean customer list/table with:

* Customer name
* Email
* Phone
* Total tickets
* Open tickets

Each customer should be clickable.

Include a clean empty state.

## SCREEN 6: REGISTER CUSTOMER

Create a simple customer registration form.

Fields:

* Customer name
* Email
* Phone

Primary action:

"Register Customer"

Secondary action:

"Cancel"

Keep this form minimal and focused.

## COMPONENT SYSTEM

Create a consistent reusable UI system.

Define reusable components for:

* Buttons
* Icon buttons
* Inputs
* Select/dropdowns
* Search input
* Status badges
* Priority badges
* Metric cards
* Tables
* Table rows
* Cards
* Modal/dialog
* Toast notifications
* Empty states
* Sidebar navigation
* Theme toggle

Use a consistent spacing system.

Use consistent border radius throughout the product.

Do not make every component excessively rounded.

## TYPOGRAPHY

Use a modern, highly readable sans-serif typeface.

Typography should have:

* Strong page titles
* Clear section headings
* Comfortable body text
* Muted supporting text

Avoid oversized marketing-style headings.

This is a productivity application.

## COLOR SYSTEM

Create a restrained semantic color system.

Status colors should communicate meaning:

* Open: neutral or blue
* In Progress: accent/amber
* Resolved: green
* Closed: muted gray

Priority colors should communicate urgency:

* Low: neutral
* Medium: blue or muted accent
* High: amber/orange
* Critical: red

Do not make the entire UI colorful.

Use semantic colors primarily for badges and small indicators.

The same semantic system must work in light and dark mode.

## FRAMER MOTION / INTERACTION DESIGN

Design the UI with **Framer Motion implementation in mind**.

Animations should be subtle, intentional, and fast.

Avoid excessive animations.

Use motion for:

### Page transitions

Use subtle fade and slight vertical movement when navigating between screens.

### Dashboard cards

Cards should gently fade and move upward on initial load with staggered timing.

### Sidebar

Navigation items should have a subtle active-state transition.

### Theme switching

The theme toggle should transition smoothly between light and dark mode.

The interface should not flash or feel jarring.

### Ticket filtering

When filters change, animate ticket list changes with subtle layout transitions.

Use smooth opacity and layout animations.

### Ticket details

Progress notes should animate into the timeline when added.

### Modals and dialogs

Use subtle scale and opacity transitions.

### Hover states

Use quick, subtle transitions for:

* Buttons
* Table rows
* Navigation items
* Cards

### Motion principles

* Prefer 150–300ms transitions
* Use ease-out for entrances
* Use smooth layout transitions
* Avoid bouncing animations
* Avoid excessive spring physics
* Respect `prefers-reduced-motion`

Motion should reinforce interaction and hierarchy, not distract from the user's work.

## RESPONSIVE DESIGN

Design desktop-first but ensure the UI can adapt to smaller screens.

At smaller widths:

* Collapse the sidebar into a mobile navigation
* Stack dashboard cards
* Make tables horizontally scrollable or convert rows into compact cards
* Keep forms easy to use
* Preserve the visual hierarchy

## FINAL DESIGN REQUIREMENT

Create a cohesive, production-quality UI system for SupportFlix.

The final design should feel like a **minimal, modern, polished customer support workspace**.

Prioritize:

1. Usability
2. Visual hierarchy
3. Consistency
4. Light and dark mode quality
5. Clear ticket workflows
6. Subtle, purposeful motion

Before finalizing the design, ensure all screens share the same visual language and reusable component system.

Do not create unrelated screens or features outside the described MVP.
