# Projects: Product Requirements Document

## 1. Document Information

| Item | Detail |
|---|---|
| PRD title | Projects PRD |
| Module name | Projects (project list, project drawer, Add project, Program workspace) |
| Document ID | PRD-PRJ |
| Version | 1.2 |
| Documentation status | Draft (derived from the current build) |
| Module implementation status | Partially Implemented (the list, drawer, Archive, Add project and the Program workspace's Overview and all 16 setup steps work, including a full-screen certificate designer; "Add a program" is coming soon; replies from facilitators, client contacts and Logistics are recorded by hand, no certificate file is produced, and several workspace values are demo assumptions or sample data, see section 15) |
| Last updated | 2026-12-10 (v1.2: Agreement and approval keeps earlier PO versions ("Earlier versions" list with View), **Upload new version** is always offered once a file exists and asks first when the agreement is already approved, file sizes show in MB from 1 MB (5.13, BR-PRJ-044); the Welcome email message can be edited with merge fields (5.23, 7.16, BR-PRJ-045); "Feedback and certificate" is split into two steps, **Feedback** and **Certificate**, so Communication has 3 steps, the workspace 16 and Setup done counts 14 (5.24, 5.25); the Certificate step has 8 built-in templates, your own uploaded designs and a full-screen **certificate designer** (5.25, 5.26, 7.17, BR-PRJ-046 to BR-PRJ-048); the chapter steps panel stays pinned while the step scrolls, flat as part of the left column (5.10); Readiness check and Attendance and debrief are now 5.27 and 5.28). 2026-11-30 (v1.1: the ten steps that were "on its way" are built — Assessments and check-ins, Facilitators, Participants, Venue and room, Trainer travel and stay, Workbooks, Invites and reminders, Feedback and certificate, Readiness check, Attendance and debrief (5.16–5.26); new step states "Not needed" and "Waiting on …"; Program basics always counts as done; the list's setup ticks follow the workspace; addresses sit under the `/training-partner` prefix). 2026-11-19 (v1.0: first version — the Projects page replaces the "Nothing here yet" placeholder described in PRD-SHELL) |
| Related modules/pages | [client-detail-prd.md](client-detail-prd.md), [clients-prd.md](clients-prd.md), [manage-content-prd.md](manage-content-prd.md), [facilitators-prd.md](facilitators-prd.md), [settings-program-content-masters-prd.md](settings-program-content-masters-prd.md), [settings-finance-masters-prd.md](settings-finance-masters-prd.md), [settings-industry-job-masters-prd.md](settings-industry-job-masters-prd.md), [app-shell-navigation-prd.md](app-shell-navigation-prd.md), [dashboard-prd.md](dashboard-prd.md), [Shared requirements](../shared-requirements.md) |

## 2. Purpose and Objective

A **project** groups the training **programs** (batches) that the Training Partner runs for one client, for example "Sales Leadership Academy" for BYLD Consulting India Pvt Ltd with a "Building Trust · Cohort A" program. Each program has its own dates, delivery organisation ("Delivered by"), CRM opportunity number (OPP-…), facilitator and setup work.

The Projects module lets Training Partner users:

- See every project across all clients, how far each is set up or delivered, and which ones need attention now ("Need action": a program starts within 14 days and is not set up).
- Open a project to see its programs on a timeline and jump to a program.
- Create a project, either from a won CRM opportunity (details fill themselves in) or from scratch.
- Work through a program's setup in its **Program workspace**: an overview of what is next and when, then chapters of setup steps (Foundation, Learning journey, People, Logistics, Communication, Go live, After delivery) — from contacts and the agreement, through facilitators, participants, venue, travel and workbooks, to launching the program and closing it with attendance and the facilitator's debrief.
- Archive a project that should leave the list.

## 3. Module and Page Overview

The sidebar item **Projects** opens the list. The header breadcrumb is the page name (SH-009): "Projects", "Projects › Add project" and "Projects › Program". The search palette (⌘K / Ctrl+K) also finds projects by name, code, client or program name and offers "Add project" ([app-shell-navigation-prd.md](app-shell-navigation-prd.md)).

**Addresses:** the paths in this PRD are written without the portal prefix. In the build every Training Partner page sits under `/training-partner/…` (for example `/training-partner/projects` and `/training-partner/projects/<project>/programs/<program>?tab=…&step=…`); an address without the prefix, or with another portal's prefix, is corrected on load (see the role-based URL convention in [app-shell-navigation-prd.md](app-shell-navigation-prd.md)).

| Page/Feature Name | Purpose | Primary User | Key Actions | Related Pages |
|---|---|---|---|---|
| Projects list (`/projects`) | All projects with programs, progress, status, owner and last update | Training Partner user | Pills, search, Filters, sort, paginate, open a project, row menu (Add a program, Open client, Copy link, Archive), Add project | Project drawer, Add project |
| Project link (`/projects?q=<PRJ code>`) | Open the list on one project | Training Partner user | Follow a copied link, search result, "Back to project", or arrive after Create | Projects list, project drawer |
| Filter projects (drawer) | Narrow the list by status, run dates, client, owner, program type, delivered by | Training Partner user | Choose, Reset, Show N projects | Projects list |
| Project drawer | One project: status, dates, owner and its programs on a timeline | Training Partner user | Add program (coming soon), Open client, open a program | Program workspace, Client details |
| Archive confirmation | Take a project off the list | Training Partner user | Archive, Cancel | Projects list |
| Add project (`/projects/new`) | 4-step wizard: Opportunity → Project → How to start → Dates and name | Training Partner user | Fetch from CRM or enter details, Continue, Back, Cancel, Create project | Projects list |
| Program workspace (`/projects/<project>/programs/<program>`) | One program's hero, Overview and setup chapters; `?tab=<chapter>&step=<step>` opens a chapter and step | Training Partner user | Back to project, Continue setup, switch tabs, open steps | Projects list, Manage Content |
| Workspace › Overview | Setup %, participants, journey steps, days to go, what's next, program details, key dates, setup by chapter | Training Partner user | Open a section, Open step, copy the opportunity ID | Chapter tabs |
| Workspace › chapter tabs | The steps of one chapter and the open step's screen | Training Partner user | Open a step, Back / Next across chapters, step actions | — |
| Foundation and Learning journey steps | Program basics, Client contacts, Agreement and approval, Sessions and schedule, Content and kits, Assessments and check-ins | Training Partner user | See 5.11–5.15 and 5.17 | Manage Content, Settings › Modules |
| People steps | Facilitators (who delivers, requests, confirm, brief), Participants (add, client list, CSV import, archive) | Training Partner user | See 5.18–5.19 | Facilitators, Client details › Participants |
| Logistics steps | Venue and room, Trainer travel and stay, Workbooks (locked until the agreement is approved) | Training Partner user | See 5.20–5.22 | — |
| Communication steps | Invites and reminders, Feedback, Certificate (with the full-screen certificate designer) | Training Partner user | See 5.23–5.26 | — |
| Go live and After delivery | Readiness check (Launch program), Attendance and debrief (Mark program completed) | Training Partner user | See 5.27–5.28 | — |

## 4. User Roles and Access

| User Role | Page Access | Allowed Actions | Restrictions |
|---|---|---|---|
| Training Partner user (signed in and continuing as Training Partner) | All Projects pages (SH-002, SH-003) | Every action in this PRD | Roles & Access lists view, add, edit and export rights for Projects, but they are not enforced (SH-002, OQ-GEN-002). There is no export. |
| Super Admin | None | None | Any Projects address opens Manage Clients (BR-SA-002). |
| Signed-out visitor | None | None | Redirected to Sign in (SH-003). |

The signed-in user's own name is shown as **You** wherever an owner or creator is shown.

## 5. Page Functionality and Behavior

### 5.1 Statuses and computed values (used across the module)

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| Program status | Say where a program is | — | **Upcoming** before its start date, **running** from its start to its end date, **delivered** after its end date (BR-PRJ-001). Shown as "In setup" / "Running" / "Delivered" in the workspace and drawer | Worked out from today's date every time a page loads | — |
| Project status (Status column, filter) | Say where a project is | — | **In setup**, **Live** or **Completed**, worked out from the project's first start and last end date across its programs (BR-PRJ-002). Shown with a status dot and word | — | — |
| Program set-up % | How ready a program is | — | Four list-level setup items — "Facilitator assigned", "Content mapped", "Participants enrolled", "Venue / joining link"; set-up % = items done ÷ 4 (0, 25, 50, 75 or 100) (BR-PRJ-004) | Not the same measure as the workspace's "Setup done" (BR-PRJ-020, OQ-PRJ-010) | — |
| Need action | Flag programs at risk | — | A program needs action when it is upcoming, starts within 14 days and fewer than 4 setup items are done. A project needs action when at least one of its programs does (BR-PRJ-003) | — | Amber marks on the list and drawer |
| Project progress | One number per project | — | In setup: the average set-up % of its programs. Live: day of the project ÷ its total days. Completed: 100% (BR-PRJ-005) | — | Progress column, drawer header |
| Relative days | Friendly dates | — | "today", "tomorrow", "in N days"; in the workspace also "yesterday" and "N days ago". Dates are short ("3 Dec", "3 Dec – 23 Jan", "3 Dec 2026") (SH-012) | A start date already past reads "today" in "Starts …" texts | — |

### 5.2 Projects list

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| List card | Hold the toolbar and the table | Open Projects | One card in the All Clients list pattern (SH-008); no page title block; on phones the outer frame is dropped (SH-013) | — | — |
| Summary pills | Quick filters with totals | Click | "All projects" (tooltip "Show all projects"), "Live" (tooltip "Running now"), "Need action" (amber; tooltip "A program starts within 14 days and isn’t set up yet"), each with its count. Single choice | Counts are of all projects, ignoring search and filters. The pills stay visible on phones (scrolling sideways) | Filtered list |
| Search | Find a project | Type in "Search project, client, program or OPP…" | Contains match, ignoring case, after a short pause (about 0.15 s). Matches project name, project code (PRJ-…), client name, client code, owner, and any program's name, "OPP-<number>", delivered-by name or facilitator name | — | Matching projects |
| **Filters** | Open "Filter projects" | Click | Opens the drawer (5.3). The button shows the number of applied filter chips | — | — |
| **Add project** | Create a project | Click | Opens Add project (5.6) | — | Wizard opens |
| Result line and chips | Show what is applied | Search / filter | "N of Total projects" with one removable chip per filter section and **Clear all** (resets pill, search and filters) | Shown when a pill other than All, a search or a filter is active | — |
| Order of filtering | — | — | Pill first, then search, then drawer filters | — | — |
| **Project** column | Identify | — | Client logo (or initials tile), project name, client name below | Always shown; sortable | — |
| **Programs** column | Programs at a glance | Hover a dot | A dot per program in date order joined by short lines (green after a delivered program): delivered = solid green, running = solid blue with a halo, upcoming = hollow ring, needs action = solid amber with a slow pulse. Hover / focus: "<program> · <status text>" — "Starts in 14 days · only 75% set up", "Starts 11 Dec · 25% set up", "Running · ends 22 Nov", "Delivered · 22 Nov". Beside the dots: "N program(s)" and "Running now", "Next · 3 Dec" or "All delivered" | Sortable by number of programs. With more than 4 programs only 3 dots are shown (starting one before the first program not yet delivered) plus a "+N" chip whose hover lists the others. Demo projects have 1–3 programs | — |
| **Progress** column | How far along | Hover | "N%" (5.1); hover shows "<text> · <sub>": "Starts in 14 days · 75% set up", "Day 10 of 13 · ends 22 Nov", "Completed · 22 Nov" | From large width; sortable | — |
| **Status** column | Project status | — | Dot and word: "In setup", "Live", "Completed" | Sortable in that order | — |
| **Owner** column | Who owns it | — | Avatar and name, or "You" | From extra-large width; sortable | — |
| **Last updated** column | Recency | Hover | Relative time ("1h ago", "3d ago"; older than a week shows the date); hover shows date and time, for example "18 Nov 2026, 14:05" | From extra-large width; sortable; **default sort: newest first** | — |
| Row "…" menu | Row actions | Click "…" ("Actions for <project>") | **Add a program**, **Open client**, **Copy link**, then (separated, in red) **Archive** (5.5). Opening the menu does not open the row | — | — |
| Row click | Open the project | Click a row / card | Opens the project drawer (5.4) | — | Drawer opens |
| Phone layout | Small screens | — | Cards: the Project column as title; other visible columns as rows (SH-013) | Progress hidden below large; Owner and Last updated below extra-large | — |
| Pagination, loading, error | — | — | 10 rows per page; 10, 20, 50 rows or All rows. Skeleton rows while loading; error state with **Try again** (SH-007, SH-008) | — | — |

### 5.3 Filter projects drawer

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| Drawer | Combine filters | Click **Filters** | Title "Filter projects", description "By status, client, owner, programs or dates". Opens with the applied filters | Changes are a draft until applied | — |
| Status | By project status | Toggle chips | "In setup", "Live", "Completed"; several can be on | — | — |
| Runs | By dates | Choose one chip | "Any time" (default), "Next 30 days" (today to today + 29), "This month" (1st to last day), "Last 90 days" (today − 89 to today), "Custom". Custom shows a date range picker (placeholder "From – To", no presets) | A project matches when its dates overlap the range (BR-PRJ-007). Custom with no dates chosen applies nothing | — |
| Client | By client | Multi-select | Placeholder "Any client", search "Search clients…"; clients that have projects, A–Z | — | — |
| Owner | By owner | Multi-select | Placeholder "Anyone", search "Search people…"; the owners in the list, A–Z | — | — |
| Program type | By program type | Toggle chips | "Standard Program", "Coaching", "ICF Program", "Assessment Center" | A project matches if any of its programs has a chosen type | — |
| Delivered by | By delivery organisation | Toggle chips | The delivery organisations in the list (Blanchard, BYLD Learning, Crucial Learning) | A project matches if any of its programs is delivered by a chosen one | — |
| Section clear | Clear one section | Click the section's clear control | Resets that section only | Shown when the section has a value | — |
| **Reset** | Clear the draft | Click | All sections return to defaults | Not applied until the apply button | — |
| Apply button | Apply | Click | "Show N projects" / "Show 1 project"; N counts live over the list as the pill and search already narrow it; the drawer closes | No match: "No matching projects", disabled | Filtered list |
| Chips | Show applied filters | Click × on a chip | One chip per section: "Status: In setup +1", "Runs: Next 30 days" or "Runs: <from> – <to>" ("…" when there is no end), "Client: <name> +N", "Owner: <name> +N", "Type: <type> +N", "Delivered by: <name> +N". Removing a chip clears that whole section | — | — |
| Closing without applying | Abandon | ×, Esc, backdrop (SH-006) | Draft discarded | — | — |

### 5.4 Project drawer

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| Header | Identify the project | — | Client logo, project name, client name, softly tinted by status. A round × button stays at the top right while the drawer scrolls | Large drawer; closes with ×, Esc or the backdrop (SH-006) | — |
| **Add program** | Add a batch | Click | Info toast "Adding a program is coming soon" / "This part of Projects isn’t built yet." **[Not Implemented]** | OQ-PRJ-006 | Nothing is added |
| **Open client** | Go to the client | Click | Opens the client's details page ([client-detail-prd.md](client-detail-prd.md)) | — | Client details |
| Facts row | Key facts | — | **STATUS** (dot and word), **RUNS** (**RAN** when completed) with "3 Dec – 23 Jan" (hover shows full dates with years), **OWNER** (avatar and name / "You") | — | — |
| Programs section | The project's programs | — | Heading "Programs N" and, on the right, the project's progress text ("Starts in 14 days", "Day 10 of 13", "Completed"). A vertical timeline in date order. Node: delivered = green check, running = blue dot with a pulse, upcoming = hollow ring, needs action = hollow amber ring | — | — |
| Program card | One program | Click | Start date and a pill — "Delivered", "Running", "N/4 ready" (grey), or "Starts in 14 days · 3/4 ready" (amber, needs action); program name; "<Cohort> · <program type> · <facilitator>" or *No facilitator yet* | — | Opens the Program workspace |
| Footer | Identity and origin | — | "PRJ-3494 · Created 18 Nov 2026 by <name / You>" | — | — |

### 5.5 Row menu actions and Archive

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| **Add a program** [Not Implemented] | Add a batch | Choose | Info toast "Adding a program is coming soon" / "This part of Projects isn’t built yet." | OQ-PRJ-006 | — |
| **Open client** | Go to the client | Choose | Opens the client's details page | — | — |
| **Copy link** | Share the project | Choose | Copies "<site address>/training-partner/projects?q=<PRJ code>" (with the portal prefix). Success toast "Link copied" / "<project> · <code>". If copying fails: error toast "Couldn’t copy the link" with the link as its text | — | Link on the clipboard |
| **Archive** | Take the project off the list | Choose | Confirmation (SH-006): title "Archive this project?", text "<project> (<code>) and its N program(s) will leave the list.", buttons **Cancel** and **Archive** (danger, shows loading) | BR-PRJ-008 | On **Archive**: the row disappears (and the drawer closes if it showed this project), success toast "Project archived" / "<project>". On failure: error toast "Couldn’t archive it" with the reason |
| Project link (`?q=`) | Open one project from a link | Open the address | The list shows all projects (pill All, filters cleared), puts the code in the search box and opens the drawer of the project whose code matches (ignoring case); the `q` part is then removed from the address | Used by Copy link, the search palette, "Back to project" and after Create | Drawer open |

### 5.6 Add project wizard: frame

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| Steps rail (extra-large screens) | Show progress | Click a reached step | Title "New project", subtitle "Four quick steps." (after a CRM fetch: "Pre-filled from OPP-<id> — just review."). Steps: **Opportunity** ("Opportunity ID or from scratch"), **Project** ("Name and type"), **How to start** ("Copy a batch or start empty"), **Dates and name** ("First day and batch name"). Reached steps show a check and can be opened again. After a CRM fetch, Project and Dates and name carry a small CRM mark ("Pre-filled from CRM portal"). Note at the bottom: "Fields marked * are required. You can go back to any finished step." | Steps not yet reached cannot be opened | — |
| Compact progress (below extra-large) | Same on smaller screens | — | A card with the step name, "Step N of 4" and a 4-part bar | — | — |
| Footer | Move through the wizard | Click | **Back** (from step 2), **Cancel**, and **Continue** — on the last step **Create project** | **Continue** is disabled while an opportunity look-up runs; **Create project** shows loading while saving | — |
| Validation timing | Calm forms | Click **Continue** | A step's errors appear only after **Continue** has been pressed on it once; from then on they follow the values live, and focus moves to the first invalid control (BR-PRJ-010) | — | — |
| Leaving with changes | Protect typed work | Click **Cancel**, or a breadcrumb, sidebar or search link | When anything has been entered: confirmation "Discard this project?" / "The details you’ve entered won’t be saved." with **Keep editing** and **Discard** (danger). With nothing entered, Cancel goes straight back to Projects | Browser Back and reload are not covered (OQ-GEN-006) | — |

### 5.7 Add project wizard: steps

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| Step 1 header | Explain | — | "Do you have an opportunity ID?" / "With a won opportunity from the CRM portal, the details fill themselves in." | — | — |
| Step 1 choice | Pick the route | Choose a tile | **Yes, I have one** (tag "Fastest", "Fetch it from the CRM portal") or **No, start from scratch** ("Enter the details yourself") | Required: "Choose one to continue" | — |
| Opportunity ID + **Fetch** | Look up the CRM | Type and click **Fetch** (or press Enter) | Field "Opportunity ID" (placeholder "e.g. OPP-3664", helper "Demo: any 4 digits — ones ending in 0 aren’t found."). The look-up takes about a second; **Fetch** shows a spinner | BR-PRJ-011, BR-PRJ-012 | — |
| Fetched opportunity card | Confirm the result | Read; click **Change** | Client logo and name, a green "✓ OPP-<id>" tag, the program, and "<program type> · <delivered by> · from <date> · <N> people". **Change** forgets the opportunity and everything it filled in and returns to an empty ID box | — | Later steps pre-filled (BR-PRJ-012) |
| From scratch fields | Enter the basics | Choose | **Client** (active clients A–Z, each with its code; "Choose a client" / "Search clients…"), **Program** (the program catalogue, each with its type; "Choose a program" / "Search programs…"; choosing one also sets the program type), **Delivered by** (chips Blanchard, Crucial Learning, BYLD Learning; hover shows the legal entity) | 7.2 | — |
| CRM banner (steps 2 and 4) | Show where values came from | — | After a fetch: "Project pre-filled from CRM portal · OPP-<id> · <client> · review and edit anything that’s changed." (step 4: "Dates and name pre-filled …") with a green "Synced" tag | — | — |
| Step 2 Project | Name the project | Type / choose | Header "Name the project" / "It groups the programs you run for <client>." Fields **Project name** and **Project type** (helper "Coaching, ICF and Assessment Center setups are coming soon.") | 7.3; OQ-PRJ-008 | — |
| Step 3 How to start | Copy or start empty | Choose | Header "How do you want to start?" / "Copy a batch you already ran for <client>, or start from scratch." Tiles **Copy an earlier program** ("Reuse a batch — fastest"; disabled with "No earlier batches yet" when the client has none) and **Start empty** ("Add each session yourself") | BR-PRJ-013; 7.4 | — |
| Copy which program? | Pick the batch | Choose a row | Up to 6 programs this client has already started, newest first: "<program> · <cohort>", the project name and the start date. Helper: "Sessions, content, assessments, facilitator and venue come across — participants and the agreement don’t." | **[Requires Confirmation]** nothing is actually copied (BR-PRJ-014, OQ-PRJ-003) | — |
| Step 4 Dates and name | Schedule the batch | Choose / type | Header "When does it start?" / "And what do you call this batch?" Fields **First day** (helper "When pre-work opens") and **Batch name** (helper "Shown next to the program name"). Note: "After you create it, the program opens with every setup step listed — nothing is locked." | 7.5; OQ-PRJ-013 | — |
| **Create project** | Save | Click | Re-checks every step; if an earlier step has a gap (for example the client was changed and the batch to copy cleared), that step opens with its errors. Otherwise the project is created (BR-PRJ-015), the list opens on it with its drawer open, and the toast "Project created" / "<project> · <code>" shows. On failure: error toast "Couldn’t create the project" with the reason (for example "That client isn’t on file any more.") | — | New project at the top of the list |

### 5.8 Program workspace: hero and tabs

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| Hero | Identify the program | — | Client logo, program name, and one line: cohort chip ("Cohort A"), program type (hidden on phones), client name, project name and status ("In setup", "Running", "Delivered" with a coloured dot). Tinted with the client logo's colour | — | — |
| **Back to project** | Return | Click | Opens the Projects list with this project's drawer open (project link, 5.5) | — | — |
| **Continue setup** | Go to the next job | Click | Opens the tab and step of the next open step: the first overdue step, else the first due, else the first not started (After delivery is not counted). Steps that are "Waiting on …" someone else are skipped (BR-PRJ-030) | Shown only when such a step exists. On phones both buttons sit in a ⋮ menu ("Actions") | Step opens |
| Section tabs | Move between areas | Click | **Overview**, **Foundation**, **Learning journey**, **People**, **Logistics**, **Communication**, **Go live**, **After delivery**. A tab with a due or overdue step shows a small dot ("Something here is due"). Tabs stay pinned under the header while scrolling | The address keeps the tab and step (`?tab=journey&step=sessions`), so reloads and links reopen them. An unknown tab opens Overview; an unknown step opens the chapter's first open step (BR-PRJ-019) | — |
| Loading / errors | — | — | Skeleton while loading. Failure: "Couldn’t load this program" with the error and **Try again**. Unknown or archived program: "Program not found" / "It may have been removed, or the link is out of date." with **All projects** | — | — |

### 5.9 Program workspace: Overview tab

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| Key numbers | Four headline figures | Click a figure | "<N>% Setup done" → the first chapter with open work; "<N> Participants" → People; "<N> Journey steps" → Learning journey; fourth → Go live: "<N> Days to go" (upcoming), "Day <N> Running now" (running) or "✓ Delivered" | Setup done = done steps ÷ the 14 steps of Foundation, Learning journey, People, Logistics and Communication; "Not needed" steps count as done (BR-PRJ-020, BR-PRJ-029). Participants shows the program's participant count, which follows the Participants step's list | Tab opens |
| **UP NEXT** | What to do now | Click **Open step** | The next open step (as Continue setup, so "Waiting on …" steps are skipped) with its chapter icon in a tile (blue; amber when due, red when overdue), label and chapter; for a due or overdue step, its note in amber or red ("Due tomorrow", "3 days overdue"). When nothing is open: "Every setup step is done — this program is ready." | — | Step opens |
| **PROGRAM DETAILS** | Reference facts | Hover; copy | Program type · Delivered by (hover: legal entity) · Facilitator · Opportunity ("OPP-3664" with a copy button: "Copy" / "Copied") · Starts (hover: relative day) · Ends · Cohort · Project. Empty values show "—" | — | — |
| **KEY DATES** | The program's calendar | — | Rows: "Welcome emails go out" (start − 5 days), "Pre-work opens" (start − 3), **Day 1** (start; highlighted), "Practice lab" (start + 40% of the program's length), "Reflection and action plan" (start + 75%), "Certificates and debrief" (end + 1). Each shows the date and "in N days" / "today" / "N days ago", or "Done" (faded, grey check) once past. A **TODAY** marker sits above the first future row when some rows are past | **[Requires Confirmation]** the offsets are demo assumptions (OQ-PRJ-001) | — |
| **SETUP BY CHAPTER** | Progress per chapter | Click a row | One row per chapter except After delivery: icon, name, a dot per step (done = blue, overdue = red, due = amber, locked = faint, not started = hollow) and "done/total" (green when complete). Hover: the first due item's "<step> · <note>", or "Unlocks later" | — | Chapter opens on its first open step |

### 5.10 Program workspace: chapter tabs

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| Steps panel | The chapter's steps | Click a step | Progress ring around the chapter icon, chapter name, "N of M done", then numbered steps: done = green check, locked = lock, overdue = red, due = amber, open step highlighted. Each step shows its state line (next row; amber / red when due / overdue). Locked steps can still be opened | On medium screens and up the panel stays pinned (sticky) under the header while the step scrolls. It stays flat, as part of the left column — it does not lift into a floating card | Step opens |
| State line and pill | Step and state | — | The step's line in the panel and the pill beside its name read: "Done" — or, for a done step, "Not needed", "Launched" or "Program closed"; "Not started" for a step with nothing to report; otherwise its note: "Due 28 Nov", "Due tomorrow", "3 days overdue", "Waiting for approval", "PO not uploaded", "Sent back by Audit", "Unlocks after agreement approval", "Waiting on <name>", "<N> of <seats> added", "Starts when a facilitator confirms", "<N> items left" / "Ready to launch", "Opens after launch", "After the last session" (BR-PRJ-016, BR-PRJ-018, BR-PRJ-029, BR-PRJ-030) | — | — |
| Step header | Step and state | — | Step name and the state pill. Some steps add a button at the right (Add contact, Upload new version, Manage Content) | — | — |
| Step screen | Do the work | — | Every step has its screen: 5.11–5.28 (shared patterns in 5.16). A step that does not apply shows a calm "not needed" view, and a locked Logistics step shows "Locked" with **Go to the agreement** (5.16) | — | — |
| Back / Next | Move along | Click | Left: "← <previous step>" ("Back" on phones). Right: "<next step> →", or "Next: <chapter>" when the next step is in another chapter. Moves across chapters | — | — |
| Chapters and steps | The setup plan | — | **Foundation**: Program basics, Client contacts, Agreement and approval. **Learning journey**: Sessions and schedule, Content and kits, Assessments and check-ins. **People**: Facilitators, Participants. **Logistics**: Venue and room, Trainer travel and stay, Workbooks. **Communication**: Invites and reminders, Feedback, Certificate. **Go live**: Readiness check. **After delivery**: Attendance and debrief | Step states: BR-PRJ-016 to BR-PRJ-018 | — |

### 5.11 Foundation › Program basics

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| **From the CRM** panel | What was sold | Read | "OPP-<id>" and a green "Verified" tag. "<Client> bought <N seats> of <program>, delivered by <sub-entity> and sold by <business developer>." and "Part of <project> · <program type>" | Read only | — |
| **Check for changes** | Refresh from the CRM | Click | Spins for about a second, then success toast "Up to date with the CRM" / "Nothing has changed on OPP-<id>." | **[Requires Confirmation]** simulated; nothing is fetched (OQ-PRJ-009) | — |
| Step state | — | — | Program basics always counts as **Done** for an upcoming program: its values come from the CRM, so there is nothing to finish (BR-PRJ-018) | — | — |
| **Yours to set** panel | Local choices | Edit | **Batch name** (text, 40 max; red edge when empty); **Program dates** (read only, "3 Dec – 24 Dec 2026"); **Client signs off the learning journey** (Yes / No; help "Sent to <main contact> before launch; we track the reply", or "Sent to the client’s contact before launch" when there is no contact); **Learner access after the program** (3 months, 6 months, 12 months) | — | — |
| Save bar | Save or undo | Click | Appears when anything changed: "You have unsaved changes" with **Discard** and **Save** (disabled while Batch name is empty). Save shows toast "Program basics saved" / "<program> · <batch name>" | **[Requires Confirmation]** saved on this screen only: the hero, drawer and list keep the old batch name and the values reset when the step is reopened (BR-PRJ-021, OQ-PRJ-004) | — |

### 5.12 Foundation › Client contacts

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| Contacts table | People at the client for this program | Read | **Contact** (avatar, name, a "Main contact" tag, email), **Mobile** ("+91 98765 43210", from large width), **Role** ("<designation> · <department>" or "—", from medium width), edit pencil. No paging; cards on phones | The step is done once there is at least one contact | — |
| **Add contact** | Add a person | Click (header button) | Opens "Add contact" / "Someone at the client you’ll work with on this program." | — | — |
| Edit (pencil) | Change a person | Click | Opens "Edit contact" with the contact's name as description | — | — |
| Contact form | Capture | Fill in, **Add contact** / **Save changes**, **Cancel** | Fields in 7.6. Errors appear after the first save attempt. A click on the backdrop does not close it; Cancel closes without asking | BR-PRJ-022 | Toast "Contact added" / "Contact updated" with the name. Failure: "Couldn’t save the contact" |
| Empty | No contacts | — | "No contacts yet" / "Add who you’ll work with at the client." with **Add contact** | — | — |

### 5.13 Foundation › Agreement and approval

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| **Purchase order** panel | The client's PO | View / upload | PO number and version ("PO-BYL004-3664 · v1"). With a file: file name, "<size> · Valid 2 Nov – 3 Jan 2027" and **View** (file preview). Without: "No PO uploaded yet" and **Upload PDF** | Only PDF files are accepted (BR-PRJ-023). Sizes read in MB from 1 MB ("4.9 MB", one decimal) and in KB below ("820 KB", at least "1 KB") (BR-PRJ-044) | — |
| **Earlier versions** | Keep and see replaced POs | Click **View** on a row | Under the current file, after a dividing line: heading "Earlier versions" and one quieter row per replaced file, newest first: "v<n>", the file name, "<size> · uploaded <date>" (the date is left out when not known) and **View** (opens the same file preview) | Shown once a file has been replaced. Versions cannot be removed (BR-PRJ-044) | — |
| **Upload new version** | Replace the PO | Click (header button) | Shown whenever a file exists — also after both approvals are in. Not fully approved: the file picker opens straight away. Fully approved: a confirmation opens first — title "Upload a new agreement?", text "It replaces v<n> and goes to Finance and Audit for approval again. Until they approve it, this step isn’t done.", buttons **Cancel** and **Choose PDF**; **Choose PDF** closes it and opens the file picker | Shows loading while uploading (BR-PRJ-044) | — |
| Upload | Send for approval | Choose a PDF | The current file moves to Earlier versions with its upload date, the new file becomes current (with today as its upload date) and the version goes up by one (the very first upload stays v1). Both approvals return to Waiting and any sent-back comment is cleared; toast "Sent for approval" / "Finance and Audit will review it." A non-PDF gives error toast "Upload a PDF" with the file name; a failed upload "Couldn’t upload it" | BR-PRJ-023, BR-PRJ-044 | Step shows "Waiting for approval" — also when it was Done before |
| **Approvals** panel | Who approves | Read | Two rows: Neeraj Gupta (Finance) and Kavita Rao (Audit), each with "<role> · <date>" and a tag "Approved", "Waiting" or "Sent back". A sent-back row shows the comment underneath (for example "The PO is valid till 28 Dec, but the last session is on 3 Jan. Upload an extended PO or a validity extension letter.") | No approve or send-back action exists in the application (OQ-PRJ-011) | — |
| **What it locks** panel | What approval fixes | Read | Client · Program · Seats · Journey steps · Dates · Business developer | — | — |

### 5.14 Learning journey › Sessions and schedule

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| Module panels | The journey by phase | Read | One panel per **enabled module of Settings › Modules** (demo: Pre, During, Post) with its step count, or "No steps yet" | OQ-PRJ-015 | — |
| **Add step** | Add to a module | Click, choose a type | Menu: Self-learning module, Virtual session, In-person session, Assessment, 360 feedback. Opens the step form for that module | — | — |
| Step rows | The journey's steps | Click | Sorted by date, then time: date and weekday; name; type line ("Self-learning · 1h", "In-person session · 9:30 am · 6h", "Virtual session · 10:00 am · 2h · Google Meet", "Assessment · 30 min", "360 feedback · Open 7 days"); the first open issue in amber — "Venue pending", "Needs a start time", "Needs a link" — with "+N" for more (from small screens up) | — | Opens Edit step |
| Step form | Add / edit a step | Fill in | Title "Add <type>" (for example "Add virtual session") or "Edit step", type as description. Fields in 7.7. Footer: **Remove** (red, Edit only, no confirmation), **Cancel**, **Add step** / **Save changes**. A click on the backdrop does not close it | BR-PRJ-024, BR-PRJ-025 | Toasts "Step added", "Step updated", "Step removed" with the name; failures "Couldn’t save the step" / "Couldn’t remove the step" |
| **Where** (in-person) | Venue | Click | Link "Set on the Venue step" (or "Venue is set") closes the form and opens Logistics › Venue and room (5.20) | Saving the venue there does not clear "Venue pending" on the journey's in-person steps (OQ-PRJ-018) | — |

### 5.15 Learning journey › Content and kits

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| **Manage Content** | Go to the content library | Click (header button) | Opens the program's page in Manage Content, or the Manage Content list when the program has no content entry | — | — |
| Learning steps list | Steps that carry material | Click a row | Self-learning, virtual and in-person steps in date order: type tile, name, "<module> · <date>", "N material(s)" or amber "No material", and for live sessions "N e-kit" or amber "No e-kit" (from small screens up) | Empty: "No learning steps yet" / "Add self-learning modules or sessions in Sessions and schedule first." | Opens the content form |
| Content form | Pick materials | Toggle, **Save** | Title "Content and kits", description "<step> · <type> · <module>". Line "From <content program> in Manage Content" with **Open in Manage Content**. One card per element of the matching Manage Content stage (Pre → pre, During → during, Post → post): name, description, file counts ("2 docs", "1 video", "1 link"), a **Files** toggle that lists the files (documents and videos preview; links open in a new tab), and switches **Give to participants** and, for live sessions, **Add to trainer e-kit**. Chosen cards are tinted. Footer "N element(s) for participants · N in the trainer e-kit", **Cancel**, **Save** | BR-PRJ-026 | Toast "Content saved" / "<step>"; failure "Couldn’t save the content" |
| Nothing to pick | Empty stage | — | "Nothing in <module> yet" / "Add elements to the program in Manage Content, then pick them here." | Also shown when the program has no Manage Content entry or the module is not Pre, During or Post | — |

### 5.16 Later steps: shared patterns

The steps from Assessments and check-ins to Attendance and debrief read the same way. Every change on them is saved straight away (there is no Save bar unless a step says so).

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| Question card | A decision the step depends on | Choose a tile | A title, an optional help line and 2–3 option tiles (radio). The step's other parts appear once a tile is chosen | — | Saved at once |
| Setting rows | Program options | Change a control | Label on the left, control (select, switch, segmented choice or chips) on the right; on phones the control drops below the label | — | Saved at once |
| "Waiting on" note | Someone else holds the next move | **Nudge**; record their reply | Avatar, "Waiting on <name>", a line saying since when / what for, then **Nudge** (some read **Nudge Logistics**) and a button that records the reply when it arrives another way (for example **Enter details**, **Preferences received**, **Bookings received**, **Mark dispatched**). **Nudge** shows the toast "Reminder sent to <name>" / "By WhatsApp and email" | **[Requires Confirmation]** nothing is sent and no other portal exists yet to answer, so every reply is recorded here by hand (BR-PRJ-042, OQ-PRJ-016) | Step state "Waiting on <name>" (BR-PRJ-030) |
| Done bar | Finish a step that has no natural end | Click the button; **Reopen** | Bottom bar "All set here?" with the step's button (for example "Assessments are set"). Once marked: "Marked done" with **Reopen**, which returns the step to its date-based state | Assessments and check-ins, Invites and reminders, Feedback, Certificate (BR-PRJ-031) | Step Done |
| Not needed view | A step that does not apply | — / click the view's button | A centred icon, title and line (for example "No venue to arrange" / "Every session is virtual or self-paced."), sometimes with a button to change the answer | BR-PRJ-029 | Step "Not needed" (counts as done) |
| Locked view (Logistics) | Logistics waits for the agreement | Click **Go to the agreement** | "Locked" / "<Booking the venue / Booking travel and stay / Printing> unlocks once Finance and Audit approve the agreement." with **Go to the agreement** (opens Foundation › Agreement and approval) | Upcoming programs whose agreement is not approved by both (BR-PRJ-018) | — |
| Save failure | — | — | Error toast "Couldn’t save that" with the reason | — | Nothing changes |

### 5.17 Learning journey › Assessments and check-ins

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| Question | Decide first | Choose | "Will participants take any assessments or check-ins?" — **No** ("Not for this program") or **Yes** ("Tests, 360s or surveys") | Shown while unanswered | **No**: toast "Assessments marked not needed"; step "Not needed" |
| Not needed view | — | Click **Add some** | "No assessments" / "Not needed for this program." **Add some** answers Yes | — | List shows |
| **On the path** panel | The journey's tests and 360s | Click a row | Count beside the title. Rows (assessments and 360 feedback steps of the journey): type tile, name, "<module> · <date> · <meta>" — assessments "30 min · pass at 70% · 2 attempts", 360 feedback "Raters get 7 days to respond". A row opens the same step form as Sessions and schedule (7.7) | Empty: "No assessments yet" | Edit step |
| **Add** menu | Add one | Choose | "Assessment before the program" (first enabled module), "Assessment after the program" (last enabled module), "360 feedback after the program" (last enabled module). Opens the step form | — | Toast "Step added" |
| Remove (bin) | Take one off | Click, confirm | "Remove <name>?" / "It comes off the participants’ path." with **Remove** | — | Toast "Assessment removed" / <name>; failure "Couldn’t remove it" |
| **Not needed** (panel button) | Change the answer | Click | Answer becomes No; toast "Assessments marked not needed" | — | Not needed view |
| Done bar | Finish | **Assessments are set** / **Reopen** | Toast "Assessments marked done" | BR-PRJ-031 | Step Done |

### 5.18 People › Facilitators

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| Question | Who delivers | Choose | "Who delivers this program?" — **A BYLD facilitator** ("From the BYLD pool"), **The client’s own trainer** ("No travel or fees"), **No facilitator** ("Self-paced") | Shown while unanswered | Client's trainer / No facilitator: toast "Saved"; step "Not needed" |
| Not needed view | — | Click **Change who delivers it** | "Nothing to arrange" / "The client’s trainer delivers it." or "Self-paced program." The button clears the answer | — | Question shows again |
| **Who’s free for your dates** (finder) | Pick people to ask | Tick facilitators; **Ask N by WhatsApp and email** | Shown when more facilitators are needed and no request is open, or after **Find another** / **Find a co-facilitator** / **Ask someone else**. Header line "Live days" with a chip per live-session date (or "Add live sessions on the Learning journey first.") and "N free · N partly free · N unknown · N busy". Rows: active facilitators sorted likely free → partly free → no info → busy, then by rating: checkbox, photo, name, "Certified", availability word ("Likely free", "Partly free", "Busy", "No info yet", or "Asked"), "<industry> · <N> yrs · rated <x> of 5 · based in <city>", the source of the availability (for example "From their Google Calendar, synced 3 hours ago", "Hasn’t shared availability yet") and a chip per live day ("<date> · Free / Busy / Maybe / No info"). Switch **Show busy** (off: busy people are hidden). Footer "N selected" / "Pick facilitators to ask", **Close** (when opened by a button) | Busy and already-asked people cannot be ticked; **Certified only** hides uncertified people. **[Requires Confirmation]** availability is sample data (OQ-PRJ-017) | Toast "Asked <A>, <B> and <C>" / "The first yes gets a 48-hour hold."; the finder closes |
| **Requests** panel | Track who was asked | See rows | "N open" or "All answered". Asked: "Waiting for a reply · asked <date>" with **Nudge** and **Mark reply** (menu: Said yes, Can do some days — only when there is more than one live day —, Not available). Said yes: "Said yes · dates held for 48 hours" with **Release** and **Confirm**. Partly: "Can do N of M days · not free <date>" with **Ask someone else** (releases and opens the finder) and **Confirm anyway**. "Show / Hide answered and released (N)" lists "Not available" and "Released" people | **[Requires Confirmation]** replies are recorded by hand (OQ-PRJ-016) | Toasts "<First> said yes", "<First> can do some days", "<First> isn’t available", "<First> released" |
| Confirm | Book the facilitator | **Confirm** / **Confirm anyway** | The person becomes Confirmed. When this fills the number needed, every other open request is released. Toast "<Name> confirmed" with "N other(s) was/were told the slot is filled." and, when they travel, "Travel and stay is ready to set up." | BR-PRJ-032 | Step Done when enough are confirmed; the list's "Facilitator assigned" tick and facilitator follow (BR-PRJ-041) |
| **Facilitator(s) for this program** panel | Who is confirmed | **Change**; **Go to travel** | Photo, name ("Co-facilitator" after the number needed), the meta line, "Confirmed" and **Change** (releases: toast "<First> released and thanked" / "Choose someone else below."). A facilitator based outside the venue city with an in-person session shows "Based in <city>, so travel is set up in Logistics." with **Go to travel**. While more are needed: **Find another** / **Find a co-facilitator** | — | — |
| **What you need** panel | Requirements | Change | **Facilitators needed** (1 facilitator / 2 facilitators), **Co-facilitator** (switch), **Certified only** (switch), **Profile shown to the client** (chips: Personal details, Score, Reviews, Industry, Experience; default Personal details, Score, Experience), **Who delivers it** (select; choosing someone other than BYLD clears requests, toast "Saved") | Needed = facilitators needed + 1 with a co-facilitator | — |
| **Brief for the facilitator** | What the client wants | Type; **Save brief** / **Discard** | Text area "What the client wants from this program"; "Recommended" in amber while empty. Buttons appear when the text changed | — | Toast "Brief saved and shared with the facilitator" (someone confirmed) or "Brief saved. It’s shared when someone accepts." |

### 5.19 People › Participants

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| Seats card | How full the batch is | — | "N of <seats> seats filled" with a progress bar, **Add from client list** and **Import CSV** | Seats = the program's participant count, else the CRM's expected number, else a demo value | — |
| **Settings** panel | How people are added and invited | Change | **Invitation goes to** (Participants / Client contact), **Email required** (on by default), **Mobile required** (off by default) | The required switches drive the Add participant form and the CSV checks | Saved at once |
| **Participants** list | Who is enrolled | Read; search; archive | Count beside the title; **Add participant** at the right once someone is listed. Search "Search participants" appears with more than 6 people (name, email, department, employee code). Rows: avatar, name, designation (or "No designation"); from small screens up email / mobile ("No email", "No mobile") and department ("No department") with "Invite <day before the first learning step>" or, after launch, "Invited". Shows 8 rows, then "Show all N" / "Show fewer" | Empty: "No participants yet" with **Add participant**. No match: "No one matches “<text>”." | — |
| Archive / Restore | Take someone off / back | Click the archive icon; **Restore** | Archiving moves the person to "Archived (N)" (expandable) and reopens the list (not complete). Toasts "<Name> archived" / "Restore them from the Archived list." and "<Name> restored" | No edit and no permanent delete | — |
| **Add participant** | Add one person | Fill in, **Add participant** | Modal "Add participant"; fields in 7.9. Errors appear after the first attempt and then follow the values | BR-PRJ-033 | Toast "<Name> added" |
| **Add from client list** | Reuse people the client already has | Tick, **Add N** | Modal "Add from <client>’s list" / "From the client’s earlier programs": the client's participants not already in this program (or archived from it), each with designation, department and email. Button "Add selected" (disabled) / "Add N" | Empty: "Everyone is already in this program" | Toast "N added from the client list" |
| **Import CSV** | Add many at once | Choose a file; **Import N people** | Modal "Import participants" / "A CSV file with one person per row" with **Choose CSV file** and **Download template** (participants-template.csv: Name, Email, Mobile, Department, Designation, Employee code and one sample row). After choosing: description "<file> · N rows", each row with name (or "No name"), email (or "No email") and its check ("Ready" in green, or a problem in amber), **Choose another file**, and **Import N person / people** (only Ready rows; disabled when none) | Rules in BR-PRJ-034; file errors in 7.10 | Toast "N participants imported" plus ". N row(s) skipped." when some were not ready |
| List complete | Close the list | **That’s everyone** / **Reopen** | Bottom bar "List complete?" with **That’s everyone** (disabled while the list is empty); toast "Participant list marked complete". Once complete: "Marked done" with **Reopen** | Also complete automatically when the list reaches the seats (BR-PRJ-033) | Step Done; list tick "Participants enrolled" follows (BR-PRJ-041) |
| Step note | Progress | — | While not complete and someone is listed: "<N> of <seats> added" (or the due note) | — | — |

### 5.20 Logistics › Venue and room

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| Locked / Not needed | — | — | Locked view while the agreement is not approved (5.16). With no in-person session: "No venue to arrange" / "Every session is virtual or self-paced." | BR-PRJ-018, BR-PRJ-029 | Step "Unlocks after agreement approval" / "Not needed" |
| Question | Who arranges it | Choose | "Who arranges the venue for <first in-person session>, <date>?" — **The client** ("Their office or training room") or **BYLD** ("Logistics books it") | — | Saved at once |
| Ask the client | Get the details from the client | Click **Ask <first name> for details** | With The client and no details: "<main contact> fills in a short venue form." and the button; without a main contact "Add a client contact first." and the button is disabled | **[Requires Confirmation]** nothing is sent (OQ-PRJ-016) | Toast "Request sent to <name>"; step "Waiting on <first name>" |
| Waiting note | The client has been asked | **Nudge**; **Enter details** | "Waiting on <name>" / "Asked <date> · reminded daily". **Enter details** opens the venue form so the details can be typed in | — | — |
| **Venue details** form | Where it happens | Fill in, **Save venue** | Shown when details exist, BYLD arranges it, or after **Enter details**. Fields in 7.11. After saving: note "Shared with the facilitator and Logistics" | Venue name required (BR-PRJ-035) | Toast "Venue saved and shared" (first save) or "Saved and shared with the facilitator and Logistics"; step Done; list tick "Venue / joining link" follows (BR-PRJ-041) |
| **Room setup** | What the room needs | Switch | Projector with HDMI, Sound system or speakers, 8 to 10 ft screen, Lapel microphone, Round tables for 5 to 6 people, Two flip charts with markers (all on except the screen by default) | — | Saved at once |

### 5.21 Logistics › Trainer travel and stay

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| Locked / Not needed | — | Click **Go to Facilitators** | Locked view while the agreement is not approved. "Nothing to book" with the reason: "Every session is virtual or self-paced, so no one needs to travel.", "There’s no BYLD facilitator for this program." or "The facilitator is local to the venue, so there’s no travel or hotel to book." Before anyone confirms: "Starts when a facilitator confirms" / "Confirm a facilitator first." with **Go to Facilitators** | BR-PRJ-036 | "Not needed" / "Starts when a facilitator confirms" |
| Trip card | One travelling facilitator | — | Photo, name, "Travelling from <their city> to <venue city>", status word ("Brief to send", "Waiting on the facilitator", "With Logistics", "Ready for your review", "Shared") and a five-stage line: Brief, Preferences, Booking, Your review, Shared | One card per confirmed BYLD facilitator based outside the venue city | — |
| Stage 1 Brief | Set the trip's terms | Change fields; **Send brief to <first name>** | Fields in 7.12, saved as they change | — | Toast "Brief sent to <first name>"; step "Waiting on <first name>" |
| Stage 2 Preferences | The facilitator's reply | **Nudge**; **Preferences received** | "Waiting on <name>" / "For travel preferences · asked <date>", then a summary: Arrive, Return, Hotel (budget or "Not needed") | **[Requires Confirmation]** recorded by hand (OQ-PRJ-016) | Toast "<First>’s preferences are in" / "Logistics has been asked to book."; step "Waiting on Priya Nair (Logistics)" |
| Stage 3 Booking | Logistics books | **Nudge Logistics**; **Bookings received** | The preferences (Flight "Morning, IndiGo or Vistara", Seat "Aisle", Meal "Vegetarian", Return "Evening flight", Hotel "Close to the venue" / "Not needed", Ground travel "Cab from the airport") and "Waiting on Priya Nair (Logistics)" / "Booking within one working day" | **[Requires Confirmation]** preferences are sample values (OQ-PRJ-017) | Toast "Bookings received" / "Review and share them." |
| Stage 4 Your review | Check the itinerary | **Request changes**; **Approve and share** | Itinerary: "Flight to <venue city>" (<arrive date> · 07:10, E-ticket), "Airport cab to the hotel" (on arrival, Voucher), "Hotel near <venue>" (check-in / check-out, Voucher; only with a hotel), "Return to <home city>" (<return date> · 19:40, E-ticket) | **[Requires Confirmation]** times and tickets are sample values (OQ-PRJ-017) | **Request changes**: back to Booking, toast "Sent back to Logistics". **Approve and share**: toast "Itinerary shared" |
| Stage 5 Shared | Done | — | The itinerary and "Shared with <first name>, Logistics and the client" | Step Done when every traveller's trip is shared (BR-PRJ-037) | — |

### 5.22 Logistics › Workbooks

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| Locked / Not needed | — | Click **Change answer** | Locked view while the agreement is not approved ("Printing unlocks once …"). Answer No: "No printed workbooks" / "Digital only" with **Change answer** | — | Toast "Workbooks marked not needed"; step "Not needed" |
| Question | Printed or not | Choose | "Does this program need printed workbooks?" — **Yes, print them** ("Logistics prints and ships") or **No** ("Digital only") | — | — |
| **Dispatch** panel | Where and how many | Change | **Deliver to** (Venue / Facilitator), **Spare copies** (number, 7.13), **Total workbooks** (participants listed + spares, read only), then "Needed by <day before the first in-person session> · <venue name / '<first name>’s address on file'>" | BR-PRJ-038 | — |
| Request dispatch | Ask Logistics | **Request dispatch from Logistics** | Toast "Request sent to Logistics"; then "Waiting on Priya Nair (Logistics)" / "Dispatch requested" with **Nudge Logistics** and **Mark dispatched** | **[Requires Confirmation]** recorded by hand (OQ-PRJ-016) | **Mark dispatched**: toast "Workbooks dispatched"; note "Dispatched · tracking BD 7712 3409 88 · expected <date>"; step Done |
| **Leftover copies** panel | After the program | Change | **Send leftovers to** (BYLD office / Keep with client); with BYLD office also **Who handles the return** (Facilitator carries / Logistics collects) | — | Saved at once |

### 5.23 Communication › Invites and reminders

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| **Pause all emails** | Hold every message | Switch | Toasts "All emails paused" / "Emails resumed". While paused: note "Scheduled messages wait until you resume" and the message list is faded | **[Requires Confirmation]** no email is actually sent in the demo | — |
| **Messages** panel | The automatic messages | Switch one on / off | Rows with a date, name and audience: "Welcome and login details" (day before the first learning step; Participants, or Client contact when invitations go to the client contact), "Pre-work reminder" (2 days after the first learning step; "Participants who haven’t started"), "Reminder with venue and timing for <in-person session>" (day before it; only with an in-person session), "Joining link for <virtual session>" (day before it; only with a virtual session), "Feedback request" ("Auto", "After each live session"), "Certificate" (7 days after the last learning step; "Participants who complete") | Dates follow the journey (assessments and 360s excluded) | Saved at once |
| **Welcome email** | What participants get | Edit **Subject** | Subject (default "Welcome to <program>"; saved when leaving the box if not empty and changed, toast "Subject saved"). Below it the message as it will read: paragraphs and line breaks as written, merge fields shown as small blue chips (Participant name, Start date, Username, Activation link) and {Program} replaced by the program's own name in bold. Default text in 7.16, signed "The BYLD team" | — | — |
| **Edit** (ghost button in the Welcome email panel header) | Change the message | Click | The preview is replaced by a **Message** text box (10 lines) holding the current text, merge fields written {Participant name}, {Program}, {Start date}, {Username}, {Activation link}. Under it "Insert" with a chip per field: a chip puts the field where the cursor is (replacing any selected text) and keeps the cursor after it. Buttons **Save message**, **Cancel** and, only while the text differs from the default, **Reset to default** (puts the default text back in the box; nothing is saved until **Save message**) | **Edit** is hidden while editing. An empty message on **Save message** shows "Write the message" under the box (7.16, BR-PRJ-045) | **Save message**: text trimmed and saved, toast "Welcome email saved" (no toast when nothing changed), preview returns. **Cancel**: changes dropped, preview returns |
| **Alerts** panel | Who hears about what | Toggle chips | Eight events — Program created, Participants added or removed, Learning journey ready, Facilitator assigned or changed, Travel, stay or venue updated, Workbooks dispatched, Feedback submitted, Program finished — each with chips You, Facilitator, Client, Logistics, Brand head (defaults per event) | — | Saved at once |
| Done bar | Finish | **Messages and alerts look right** / **Reopen** | Toast "Invites and reminders marked done" | BR-PRJ-031 | Step Done |

### 5.24 Communication › Feedback

Until v1.1 this step was "Feedback and certificate"; the certificate is now its own step (5.25). Due 5 days before the start (BR-PRJ-017).

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| **After each live session** panel | The feedback form | Change | **Feedback form** (BYLD standard / Client’s own; default BYLD standard), **Facilitators rated** (a chip with the first name of each confirmed facilitator, or "None confirmed yet"), **Written comments** (switch, on), **Client feedback** (switch, off); with Client feedback on, **Client rating scale** (1 to 5, 1 to 7, 1 to 10; default 1 to 5) | The former "Printed on it" chips are gone (the certificate's content is set in the designer, 5.26) | Saved at once |
| Done bar | Finish | **The feedback form is set** / **Reopen** | Toast "Feedback marked done" | BR-PRJ-031 | Step Done |

### 5.25 Communication › Certificate

Due 3 days before the start (BR-PRJ-017). Demo programs start with Certificate done exactly when their Feedback step starts done.

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| **Design** panel | The certificate's look | — | Header button **Open designer** (opens 5.26). Then the template grid, the hint "Open the designer to move anything, restyle text, add signatures or upload your own design.", and two rows: **Only after all sessions are complete** and **Preview** | — | — |
| Template grid | Choose a starting design | Click a tile | Tiles drawn as small certificates with the sample participant (two per row on phones, three on small screens, four on wide screens): the 8 built-in templates **Heritage** (default), **Royal emerald**, **Modern**, **Minimal**, **Gold ribbon**, **Ocean waves**, **Burgundy**, **Midnight gold**, then the designs the user uploaded in the designer (named after the file). The chosen tile is tinted and shows the actual saved design (with any changes); its name reads "<name> · customised" once a design has been saved from the designer. Clicking another tile applies it at once (toast "<name> template applied") | Clicking the chosen tile does nothing. After customising, a confirmation asks first: title "Switch to <name>?", text "Your customised <current template> layout is replaced by the new template’s.", buttons **Cancel** and **Switch template** (BR-PRJ-046) | The new template's starting layout replaces the design; "customised" goes away |
| **Only after all sessions are complete** | When it is issued | Switch | On by default | — | Saved at once |
| **Preview certificate** | See it full size | Click (button in the Preview row) | Dialog "Certificate preview" / "Shown with a sample participant" showing the current design filled with the sample participant: "Aditi Sharma", Designation "Area Manager", the program, its end date as the completion date, Certificate ID "LN-2026-004812", the first confirmed facilitator (else "Facilitator") and the client's name. The certificate fills the dialog and is sized so that it fits the screen height without scrolling; there is no footer (× or Esc closes it) | — | — |
| Done bar | Finish | **The certificate is ready** / **Reopen** | Toast "Certificate marked done" | BR-PRJ-031 | Step Done |

### 5.26 Communication › Certificate designer

A full-screen editor opened with **Open designer** on the Certificate step. The certificate is an A4 landscape page (1123 × 794) with a background (a built-in template or an uploaded design) and elements on top (text, signatures, images, seals, lines). Nothing is saved until **Save design** (BR-PRJ-047). Fonts are loaded from Google Fonts the first time a certificate is drawn.

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| Window | Room to design | Click **Open designer** | Opens over the page, filling the screen (rounded on larger screens). Large screens: three columns — left panel, the page in the middle, right panel. Smaller screens: the page first, then the left panel, then the right panel, scrolling as one. Each opening starts from the saved design | A click outside or Esc does not close it directly (see Esc below) | — |
| Top bar | Name and main actions | — | "Design certificate" with the program name under it; **Undo** ("Undo (Ctrl + Z)") and **Redo** ("Redo (Ctrl + Y)") icons, disabled when there is nothing to undo / redo; switch **Sample data** (on); **Cancel**; **Save design** | Sample data off shows merge fields as written ("{Participant name}") | — |
| **Save design** | Keep the design | Click | Shows loading, saves the design and the uploaded designs to the program, closes the designer, toast "Certificate design saved". The step's chosen tile then reads "· customised" | Saved even when nothing changed (BR-PRJ-046) | Design saved |
| **Cancel** | Leave without saving | Click | With unsaved changes: confirmation "Discard your changes?" / "The certificate goes back to how it was when you opened the designer." with **Keep editing** and **Discard** (red). Without changes it closes at once | Undoing every change counts as no changes | — |
| Left panel › **Templates** tab | Start from a design | Click a tile | Two-column grid of the 8 built-in templates (current one tinted). Clicking one replaces the page with that template's starting layout — no confirmation — with toast "Template applied" / "Ctrl + Z brings your previous layout back." Below: "YOUR DESIGNS" with the uploaded designs (each with a small × "Remove <name>") and an **Upload design** tile; hint "PNG, JPG or WebP, landscape A4 (e.g. 3508 × 2480). It becomes the background." | Upload rules 7.17. Removing an uploaded design takes it off the list only; a page already using it as background keeps it | Upload: the image becomes the background, the elements stay, toast "Design uploaded" / "It’s the background now — your text and signatures stay on top." |
| Left panel › **Add** tab | Add elements | Click | **TEXT**: Heading ("Your heading"), Paragraph ("Write something here"), Small caption ("Caption"). **MERGE FIELDS** ("Filled in for each participant"): a chip per field — Participant name, Designation, Program, Completion date, Certificate ID, Facilitator, Client — each adds a text element holding that field. **SIGNATURES**: Facilitator (name {Facilitator}), Program author ("Author name"), CHO ("Rohit Malhotra"), Other ("Name" / "Role"). **GRAPHICS**: Logo / image (choose an image file), Seal ("Certified", gold), Divider line | New elements appear near the middle of the page and are selected | Element added |
| The page (middle) | Place things | Drag; click; double-click | Clicking an element selects it (blue outline; others show a dashed outline on hover); clicking empty space deselects. Drag moves it; the blue dot at its bottom-right corner drags its width. While moving, the element's centre snaps to the page's vertical and horizontal centre lines (a pink guide line shows); holding Alt places it freely. Double-clicking a text element puts the cursor in its Text box. On large screens a hint under the page reads "Drag to move · corner dot resizes · arrows nudge (Shift = 10) · Delete removes · Ctrl + D duplicates · Alt = no snapping" | Width at least 24 | — |
| Keyboard | Work fast | Press keys | Arrows nudge the selected element 1 px (with Shift 10 px); Delete or Backspace removes it; Ctrl + D duplicates it (the copy sits 18 px lower right and is selected); Ctrl + Z undoes, Ctrl + Y or Ctrl + Shift + Z redoes; Esc deselects, or with nothing selected asks to close (as **Cancel**) | Ignored while typing in a box (undo / redo too). Up to 100 undo steps; quick repeated changes to one setting (slider drags, typing) count as one step (BR-PRJ-047) | — |
| Right panel, nothing selected | Overview | Click a layer | "PAGE": "Background: built-in template." or "Background: your uploaded design." and "Click anything on the certificate to move and style it." "LAYERS · N": every element, top-most first, with its text (merge fields filled in), signature name, seal label or type, and its type (Text, Signature, Image, Seal, Line) | — | Element selected |
| Right panel, element selected | Style it | Change controls | Header with the type and icon buttons **Bring to front**, **Forward**, **Backward**, **Send to back**, **Duplicate (Ctrl + D)**, **Delete**. Then the controls for its type and, for every type, **POSITION**: X / Y, Width (with **Centre**, which centres it across the page), Rotate (−180° to 180°) and Opacity (0–100%). Controls per type in 7.17 | Every change shows on the page at once | — |
| Signature image | Real signatures | **Upload** / **Replace**, **Remove** | Choosing a photo or scan fades out the near-white paper so only the ink stays and trims it to the ink; toast "Signature added" / "The paper background was faded out." Hint: "A photo or scan of the signature on white paper — the paper is faded out automatically." Before an upload the box reads "No signature yet" | SVG files are used as they are | — |
| Image errors | Explain a refused file | Choose a file | Error toast "Couldn’t use that image" with the reason: "Use a PNG, JPG, WebP or SVG image", "That image is over 5 MB — pick a smaller one", "Couldn’t read that file" or "That image couldn’t be opened" | Applies to Upload design, Logo / image, Replace image and signatures (7.17) | Nothing changes |

### 5.27 Go live › Readiness check

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| Launch list | What still stands in the way | Click **Go** | Title "<N> thing(s) before you can launch" or "Everything is ready". One row per Foundation, Learning journey, People, Logistics and Communication step that is not done: coloured dot, name, its state ("Not started", "Waiting on …" with an hourglass, "Unlocks …" with a lock, due / overdue notes) and **Go** (opens it). With nothing open: "All steps are done" | BR-PRJ-039 | — |
| Client sign-off row | The client approves the journey | **Send for sign-off**; **Mark signed off** | Shown when Program basics says the client signs off: "Client sign-off on the learning journey" with "Not sent yet" and **Send for sign-off** (toast "Sent for sign-off"), then "Waiting on <main contact>" and **Mark signed off** (toast "Client signed off the learning journey"), then "Signed off by <main contact>" | Counts as one item until signed off. **[Requires Confirmation]** recorded by hand (OQ-PRJ-016) | — |
| **Recommended** panel | Nice to have, not blocking | Click **Go** | "Write a brief for the facilitator" (BYLD facilitator, no brief), "Decide on assessments" (unanswered) | Does not block launch | — |
| **Launch program** | Go live | Click | Bottom bar "Finish the items above to launch" (button disabled) or "Ready to go live" | Enabled only with 0 items left | Toast "<program> is live" / "Invitations go out on schedule. Nicely done."; step "Launched"; Attendance and debrief opens |
| After launch | — | — | Note "Live · invitations and reminders run on schedule" | There is no way to undo a launch (OQ-PRJ-019) | — |

### 5.28 After delivery › Attendance and debrief

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| Before launch | — | — | "Opens once the program is live" / "Attendance and the debrief appear here." | Step "Opens after launch" (locked) | — |
| **Sessions** panel | Attendance | Read | One row per self-learning, virtual and in-person step: dot, name, "<date> · <type>", and "<N> of <M> attended" once past (else "Upcoming") | **[Requires Confirmation]** attendance figures are sample values and cannot be entered (OQ-PRJ-017) | — |
| **<First name>’s debrief** | The facilitator's notes for Sales | **Nudge**; **Add answers** / **Edit** | Shown when a facilitator is confirmed. "Waiting" (with **Nudge**) or "Done". Three questions: "What challenge is the client facing that came up in the room?", "Did anyone show interest in other BYLD programs or services?", "Who should Sales follow up with, and why?", each answer or "Not answered yet". Switch "Send to CRM as leads (<business developer>)" (on) | **[Requires Confirmation]** answers are typed in here (OQ-PRJ-016) | — |
| Debrief form | Enter the answers | Fill in, **Save debrief** | Modal "<First name>’s debrief" with the three questions as text areas; **Cancel**, **Save debrief** | At least one answer (7.14) | Toast "Debrief saved and sent to <business developer> in CRM" (switch on) or "Debrief saved" |
| **Testimonials** | Photos and videos | **Add photos or videos** | Choose image or video files (several allowed); other files are ignored. Shows "N photos or videos" or "None yet" | **[Requires Confirmation]** only the count is kept; the files cannot be viewed (OQ-PRJ-021) | Toast "N file(s) added to testimonials" |
| **Mark program completed** | Close the program | Click | Bottom bar "Closes after the last session" (button disabled), "Debrief still pending" or "Ready to close" | Enabled once the last session's date has passed; a missing debrief does not block (BR-PRJ-040) | Toast "Program completed" / "Reports stay open for N months."; note "Program closed · reports open for N months"; step "Program closed" |

## 6. User Workflow

### 6.1 Find the projects that need action

| Step | User Action | System Behavior | Validation/Condition | Expected Outcome |
|---|---|---|---|---|
| 1 | Open **Projects** | List loads, newest update first | Signed in | All projects |
| 2 | Click **Need action** | Only projects with a program starting within 14 days and not fully set up | BR-PRJ-003 | Amber dots visible |
| 3 | Click a row | Drawer opens; the program shows "Starts in N days · N/4 ready" | — | — |
| 4 | Click the program | Program workspace opens on Overview | — | UP NEXT shows the next step |

### 6.2 Create a project from a CRM opportunity

| Step | User Action | System Behavior | Validation/Condition | Expected Outcome |
|---|---|---|---|---|
| 1 | Click **Add project** | Wizard opens on Opportunity | — | — |
| 2 | Choose **Yes, I have one**, type "3664", click **Fetch** | About a second later the opportunity card shows Maruti Suzuki India Ltd · Customer Service Excellence · Standard Program · Crucial Learning · 36 people | 4 digits, not ending in 0 | Steps 2 and 4 pre-filled |
| 3 | **Continue** | Project step with the CRM banner and the pre-filled name and type | Name 3+ characters | — |
| 4 | **Continue**, choose **Start empty**, **Continue** | Dates and name with the first day pre-filled | — | — |
| 5 | Type "Cohort A", click **Create project** | Project saved; the list opens with its drawer; toast "Project created" / "<name> · PRJ-…" | All steps valid | New project at the top, In setup |

### 6.3 Create a project from scratch

| Step | User Action | System Behavior | Validation/Condition | Expected Outcome |
|---|---|---|---|---|
| 1 | Choose **No, start from scratch** | Client, Program and Delivered by appear | — | — |
| 2 | Click **Continue** with nothing chosen | "Choose the client", "Choose the program", "Choose who delivers it" | BR-PRJ-010 | Focus on the first invalid control |
| 3 | Choose all three, **Continue** | Project step: "It groups the programs you run for <client>." | — | — |
| 4 | Type "AB", **Continue** | "Give the project a name (3+ characters)" | — | — |
| 5 | Fix the name, choose a start option, pick the first day, name the batch, **Create project** | As 6.2 step 5 | — | — |

### 6.4 Set up a program

| Step | User Action | System Behavior | Validation/Condition | Expected Outcome |
|---|---|---|---|---|
| 1 | In the workspace click **Continue setup** | Opens the next open step | — | — |
| 2 | Foundation › Client contacts: **Add contact**, fill in, save | Toast "Contact added"; step Done | 7.6 | Contact listed; first contact is the main contact |
| 3 | Agreement and approval: upload a PDF | Toast "Sent for approval"; approvals Waiting; step "Waiting for approval" | PDF only | — |
| 4 | Learning journey › Sessions and schedule: **Add step › Virtual session**, set time and **Create link**, **Add step** | Toast "Step added"; row without issues | 7.7 | — |
| 5 | Content and kits: open the session, switch on elements, **Save** | Toast "Content saved"; row shows materials and e-kit | — | — |

### 6.5 Archive a project

| Step | User Action | System Behavior | Validation/Condition | Expected Outcome |
|---|---|---|---|---|
| 1 | Row "…" › **Archive** | "Archive this project?" with the name, code and program count | — | — |
| 2 | Click **Archive** | Row removed; toast "Project archived" | — | The project and its programs leave the list and search (OQ-PRJ-007) |

### 6.6 Staff a program with a BYLD facilitator

| Step | User Action | System Behavior | Validation/Condition | Expected Outcome |
|---|---|---|---|---|
| 1 | People › Facilitators: choose **A BYLD facilitator** | The finder "Who’s free for your dates" opens with the live days and availability | — | — |
| 2 | Tick two likely-free facilitators, click **Ask 2 by WhatsApp and email** | Toast "Asked <A> and <B>" / "The first yes gets a 48-hour hold."; Requests panel "2 open"; step "Waiting on <A>" | Busy / already asked cannot be ticked | Continue setup skips this step |
| 3 | On A's row: **Mark reply › Said yes**, then **Confirm** | Toast "<A> confirmed" with "1 other was told the slot is filled."; B is released | Needed = 1 | Step Done; the list shows A as facilitator and "Facilitator assigned" ticked |
| 4 | Write the brief, **Save brief** | Toast "Brief saved and shared with the facilitator" | — | Readiness no longer recommends a brief |
| 5 | If A is based outside the venue city and there is an in-person session: **Go to travel** | Logistics › Trainer travel and stay opens on A's trip (locked until the agreement is approved) | — | — |

### 6.7 Add participants from a CSV file

| Step | User Action | System Behavior | Validation/Condition | Expected Outcome |
|---|---|---|---|---|
| 1 | People › Participants: **Import CSV**, **Download template** | participants-template.csv downloads | — | — |
| 2 | Fill in rows, **Choose CSV file** | Each row is checked; description "<file> · N rows" | BR-PRJ-034 | Rows show "Ready" or a problem |
| 3 | Click **Import N people** | Ready rows join the list; toast "N participants imported. N rows skipped." | At least one Ready row | Seats bar moves; Overview Participants and the list's participant count follow |
| 4 | Click **That’s everyone** (or fill every seat) | Toast "Participant list marked complete" | List not empty | Step Done; "Participants enrolled" ticked on the list |

### 6.8 Arrange logistics after the agreement is approved

| Step | User Action | System Behavior | Validation/Condition | Expected Outcome |
|---|---|---|---|---|
| 1 | Logistics › Venue and room: choose **The client**, **Ask <first name> for details** | Toast "Request sent to <name>"; step "Waiting on <first name>" | Main contact exists | — |
| 2 | When the client replies by phone: **Enter details**, type the venue name and other details, **Save venue** | Toast "Venue saved and shared" | Venue name required | Step Done |
| 3 | Trainer travel and stay: set dates and hotel, **Send brief to <first name>** | Stage Preferences; "Waiting on <first name>" | — | — |
| 4 | **Preferences received** → **Bookings received** → **Approve and share** | Toasts at each stage; itinerary shown | — | "Shared with …"; step Done |
| 5 | Workbooks: **Yes, print them**, set spares, **Request dispatch from Logistics**, later **Mark dispatched** | Toasts "Request sent to Logistics", "Workbooks dispatched" | Spares 0–50 | Step Done |

### 6.9 Launch and close a program

| Step | User Action | System Behavior | Validation/Condition | Expected Outcome |
|---|---|---|---|---|
| 1 | Go live › Readiness check | Lists every step not done (and the client sign-off when needed) with **Go** | — | "<N> things before you can launch" |
| 2 | Finish each item; **Send for sign-off**, then **Mark signed off** | Items disappear; "Everything is ready" | — | **Launch program** enabled |
| 3 | Click **Launch program** | Toast "<program> is live"; step "Launched" | 0 items left | Attendance and debrief opens ("After the last session") |
| 4 | After the program: After delivery › Attendance and debrief, **Add answers**, fill in, **Save debrief** | Toast "Debrief saved and sent to <business developer> in CRM" | At least one answer | Debrief "Done" |
| 5 | Click **Mark program completed** | Toast "Program completed" / "Reports stay open for N months." | Last session date passed | Step "Program closed" |

### 6.10 Design the certificate

| Step | User Action | System Behavior | Validation/Condition | Expected Outcome |
|---|---|---|---|---|
| 1 | Communication › Certificate: click a template tile (e.g. **Royal emerald**) | Applied at once; toast "Royal emerald template applied" | Not customised yet (otherwise "Switch to …?" asks first) | Tile tinted |
| 2 | Click **Open designer** | The full-screen designer opens on the saved design with the sample participant | — | — |
| 3 | **Templates** › **Upload design**, or **Add** › **Signatures** › CHO and **Upload** a signature image; drag, resize and style elements | Page updates as you work; toasts "Design uploaded" / "Signature added" | Images: PNG, JPG, WebP or SVG, up to 5 MB | — |
| 4 | Click **Save design** | Designer closes; toast "Certificate design saved"; tile reads "<template> · customised" | — | Design kept for this program |
| 5 | **Preview certificate**, then **The certificate is ready** | Preview dialog; toast "Certificate marked done" | — | Step Done |

## 7. Forms and Field-Level Specifications

### 7.1 Projects list search and filters

| Field Name | Input Type | Purpose | Required/Optional | Min Length/Value | Max Length/Value | Accepted Format/Values | Default Value | Validation Rules | Conditional Behavior | Error Message |
|---|---|---|---|---|---|---|---|---|---|---|
| Search project, client, program or OPP… | Search text | Filter the list | Optional | N/A | Requires Confirmation | Any text; case-insensitive contains | Empty (or the code from a project link) | None | — | N/A |
| Summary pill | Single-choice pills | Quick filter | Optional | N/A | N/A | All projects, Live, Need action | All projects | None | Reset to All by a project link | N/A |
| Status (drawer) | Toggle chips | Project status | Optional | N/A | N/A | In setup, Live, Completed | None | None | — | N/A |
| Runs (drawer) | Single-choice chips + date range | Run dates | Optional | N/A | N/A | Any time, Next 30 days, This month, Last 90 days, Custom (From – To) | Any time | None | Custom shows the range picker | N/A |
| Client / Owner (drawer) | Searchable multi-select | Client / owner | Optional | N/A | N/A | Clients with projects; owners | None | None | — | N/A |
| Program type / Delivered by (drawer) | Toggle chips | Program filters | Optional | N/A | N/A | 4 program types; delivery organisations | None | None | Any program matching counts | N/A |

### 7.2 Add project › Opportunity

| Field Name | Input Type | Purpose | Required/Optional | Min Length/Value | Max Length/Value | Accepted Format/Values | Default Value | Validation Rules | Conditional Behavior | Error Message |
|---|---|---|---|---|---|---|---|---|---|---|
| Do you have an opportunity ID? | Radio tiles | Choose the route | Required | N/A | N/A | Yes, I have one / No, start from scratch | None | One must be chosen | Shows the ID box or the from-scratch fields | "Choose one to continue" |
| Opportunity ID | Text (numeric keypad) + **Fetch** | CRM look-up | Required when "Yes" | 4 digits | 4 digits | Digits are taken from what is typed ("OPP-3664" and "3664" both work) | Empty | Exactly 4 digits; must exist in the CRM; must be fetched before Continue | Typing clears the look-up error | "An opportunity ID has 4 digits, e.g. OPP-3664." / "OPP-<id> isn’t in the CRM portal. Check the number, or start from scratch." / "Fetch the opportunity first — or start from scratch" |
| Client | Searchable select | The client | Required when "No" | N/A | N/A | Active clients, A–Z, with codes | None | Must be chosen | Changing it clears the batch to copy | "Choose the client" |
| Program | Searchable select | The program | Required when "No" | N/A | N/A | Program catalogue (10 programs, each with its type) | None | Must be chosen | Sets the program type | "Choose the program" |
| Delivered by | Single-choice chips | Delivery organisation | Required when "No" | N/A | N/A | Blanchard, Crucial Learning, BYLD Learning | None | One must be chosen | Sets the legal entity | "Choose who delivers it" |

### 7.3 Add project › Project

| Field Name | Input Type | Purpose | Required/Optional | Min Length/Value | Max Length/Value | Accepted Format/Values | Default Value | Validation Rules | Conditional Behavior | Error Message |
|---|---|---|---|---|---|---|---|---|---|---|
| Project name | Text | Name of the project | Required | 3 characters (after trimming) | 80 characters (typing stops) | Any text; trimmed on save | Empty; CRM: the opportunity's project name | At least 3 characters | Placeholder "e.g. 2027 Manager Development" | "Give the project a name (3+ characters)" |
| Project type | Select | Type of project | Required | N/A | N/A | Standard Program, Coaching, ICF Program, Assessment Center | Standard Program; CRM: the program's type | Always has a value | Helper "Coaching, ICF and Assessment Center setups are coming soon." | N/A |

### 7.4 Add project › How to start

| Field Name | Input Type | Purpose | Required/Optional | Min Length/Value | Max Length/Value | Accepted Format/Values | Default Value | Validation Rules | Conditional Behavior | Error Message |
|---|---|---|---|---|---|---|---|---|---|---|
| How do you want to start? | Radio tiles | Copy or start empty | Required | N/A | N/A | Copy an earlier program / Start empty | None (cleared by a new CRM fetch) | One must be chosen | Copy disabled when the client has no earlier batches | "Choose how you want to start" |
| Copy which program? | Radio rows | Batch to copy | Required when copying | N/A | 6 options | Programs of this client that have started, newest first | None | One must be chosen | — | "Choose the batch to copy" |

### 7.5 Add project › Dates and name

| Field Name | Input Type | Purpose | Required/Optional | Min Length/Value | Max Length/Value | Accepted Format/Values | Default Value | Validation Rules | Conditional Behavior | Error Message |
|---|---|---|---|---|---|---|---|---|---|---|
| First day | Date picker | Program start | Required | Today | Requires Confirmation | A date | None; CRM: the opportunity's start | Must be picked; past dates cannot be chosen | Placeholder "Pick a date"; clearable | "Pick the first day" |
| Batch name | Text | Cohort name | Required | 1 non-space character | 40 characters (typing stops) | Any text; trimmed on save | Empty | Must not be empty | Placeholder "e.g. Cohort B" | "Name the batch" |

### 7.6 Add / Edit contact

| Field Name | Input Type | Purpose | Required/Optional | Min Length/Value | Max Length/Value | Accepted Format/Values | Default Value | Validation Rules | Conditional Behavior | Error Message |
|---|---|---|---|---|---|---|---|---|---|---|
| Name | Text | Contact's name | Required | 1 non-space character | 60 characters | Letters, spaces, full stop, apostrophe and hyphen; other characters are removed as typed; trimmed on save | Empty | Must not be empty | Placeholder "Full name" | "Enter their name" |
| Email | Email | Contact's email | Required | N/A | Requires Confirmation | name@domain.tld | Empty | Valid email; not checked for duplicates | Placeholder "name@company.com" | "Enter their email" / "Enter a valid email address" |
| Mobile number | Phone, "+91" prefix | Contact's mobile | Required | 10 digits | 10 digits (typing stops) | Digits only | Empty | Exactly 10 digits | Placeholder "98765 43210" | "Enter their mobile number" / "A mobile number has 10 digits" |
| Department | Searchable select, clearable | Team | Optional | N/A | N/A | Department list used by client SPOCs | None | None | "Select department" / "Search departments…" | N/A |
| Designation | Searchable select, clearable | Job title | Optional | N/A | N/A | Designation list used by client SPOCs | None | None | "Select designation" / "Search designations…" | N/A |
| Main contact | Checkbox | Make this the main contact | Optional | N/A | N/A | On / off | Off | One main contact per program (BR-PRJ-022) | Disabled when editing the current main contact | N/A |

### 7.7 Add / Edit journey step

| Field Name | Input Type | Purpose | Required/Optional | Min Length/Value | Max Length/Value | Accepted Format/Values | Default Value | Validation Rules | Conditional Behavior | Error Message |
|---|---|---|---|---|---|---|---|---|---|---|
| Name | Text (Assessment: select) | Step name | Required | 1 non-space character | 60 characters | Any text; Assessment: Behavioural assessment, Pre-program knowledge check, Leadership style survey, Post-program knowledge check | "New <type>" (for example "New virtual session"); Assessment: Behavioural assessment | Must not be empty | — | "Give the step a name" |
| Module | Select | Phase | Optional (always set) | N/A | N/A | Enabled modules from Settings › Modules | The panel's module | None | Changing it moves the date into the module's range | N/A |
| Date / Opens on | Date picker (not clearable) | When it happens or opens | Required | Pre: none; During: program start; Post: day after the end | Pre: day before the start; During: program end; Post: none | A date in the module's range (BR-PRJ-024) | Pre: start − 3; During: start; Post: end + 1 | Must be set | Label "Opens on" for Assessment and 360 feedback | "Pick a date" |
| Start time | Time picker | Session start | Optional | 07:00 | 21:00 | 15-minute steps | Empty ("Select time") | None | Virtual and in-person only; empty shows "Needs a start time" | N/A |
| Length / Time limit | Select | Duration | Optional | 15 min | 8h | 15 min, 30 min, 45 min, 1h, 1h 30m, 2h, 3h, 4h, 6h, 8h | Self-learning 1h, Virtual 2h, In-person 6h, Assessment 30 min | None | "Time limit" for Assessment; not shown for 360 feedback | N/A |
| Stays open for | Select | Feedback window | Optional | 3 days | 14 days | 3, 5, 7, 10, 14 days | 7 days | None | 360 feedback only | N/A |
| Platform | Select | Meeting tool | Optional | N/A | N/A | Zoom, Microsoft Teams, Google Meet | Zoom | None | Virtual only | N/A |
| Meeting link | Text + **Create link** | Joining link | Optional | N/A | Requires Confirmation | Any text; **Create link** fills a "https://meet.learnnext.in/…" link | Empty | No format check (OQ-PRJ-012) | Virtual only; empty shows "Needs a link" | N/A |
| Pass score (%) | Number | Assessment pass mark | Optional | 0 | 100 | Whole numbers; values outside 0–100 are pulled back into range | 70 | None | Assessment only | N/A |
| Attempts allowed | Select | Assessment attempts | Optional | 1 | 5 | 1–5 | 2 | None | Assessment only | N/A |
| Assessment switches | Switches | Assessment options | Optional | N/A | N/A | "Participants can download their report", "Shuffle questions and answers", "Show the score when finished" | All on | None | Assessment only | N/A |

### 7.8 Program basics (Yours to set)

| Field Name | Input Type | Purpose | Required/Optional | Min Length/Value | Max Length/Value | Accepted Format/Values | Default Value | Validation Rules | Conditional Behavior | Error Message |
|---|---|---|---|---|---|---|---|---|---|---|
| Batch name | Text | Cohort name | Required | 1 non-space character | 40 characters | Any text | The program's cohort | Save disabled while empty | Red edge while empty | None (no text) |
| Client signs off the learning journey | Yes / No | Sign-off needed | Optional | N/A | N/A | Yes, No | Demo value | None | — | N/A |
| Learner access after the program | Select | Access period | Optional | N/A | N/A | 3 months, 6 months, 12 months | Demo value | None | — | N/A |

### 7.9 Add participant

| Field Name | Input Type | Purpose | Required/Optional | Min Length/Value | Max Length/Value | Accepted Format/Values | Default Value | Validation Rules | Conditional Behavior | Error Message |
|---|---|---|---|---|---|---|---|---|---|---|
| Full name | Text | Participant's name | Required | 1 non-space character | 60 characters | Any text; trimmed on save | Empty | Must not be empty | Placeholder "Full name" | "Enter their name" |
| Work email | Email | Invitation and login | Required when **Email required** is on (default), otherwise Optional | N/A | Requires Confirmation | name@domain.tld (at least 2 characters after the last dot); stored in lower case | Empty | Valid format; not already used by someone on this program's list | Placeholder "name@company.com" | "Enter their email" / "Check the email address" / "Already on the list" |
| Mobile number | Phone (numeric) | Reminders | Required when **Mobile required** is on, otherwise Optional (default) | 10 digits | 10 digits (typing stops) | Digits only (others removed as typed); stored as "+91 98765 43210" | Empty | Exactly 10 digits when given | Placeholder "98765 43210" | "Enter their mobile number" / "Enter a 10-digit number" |
| Department | Text | Team | Optional | N/A | Requires Confirmation | Any text | Empty | None | — | N/A |
| Designation | Text | Job title | Optional | N/A | Requires Confirmation | Any text | Empty | None | — | N/A |
| Employee code | Text | Client's ID | Optional | N/A | Requires Confirmation | Any text | Empty | None; not checked for duplicates | — | N/A |

Errors appear after the first **Add participant** click and then follow the values (BR-PRJ-033).

### 7.10 Import participants (CSV)

| Field Name | Input Type | Purpose | Required/Optional | Min Length/Value | Max Length/Value | Accepted Format/Values | Default Value | Validation Rules | Conditional Behavior | Error Message |
|---|---|---|---|---|---|---|---|---|---|---|
| CSV file | File picker | People to import | Required | 1 data row | Requires Confirmation (no row or size limit) | A file ending in .csv; first row = column headings | None | Must be .csv; must have a heading row and at least one data row; must have a Name column | **Choose another file** replaces it | "Choose a .csv file. In Excel: File › Save As › CSV." / "The file has no rows to import." / "The file needs a Name column. Download the template to see the layout." |
| Column headings | — | Map columns | Name required; others optional | N/A | N/A | Case-insensitive: Name / Full name; Email / Work email; Mobile / Mobile number / Phone; Department; Designation; Employee code / Emp code. Other columns are ignored | — | — | Quoted cells with commas, quotes and line breaks are read correctly; blank lines are skipped | — |
| Row check | Per row status | Show what will be imported | — | — | — | Ready, Missing name, Missing email, Email looks wrong, Missing mobile, Already on the list, Twice in the file | — | First failing check wins, in that order (BR-PRJ-034) | Only Ready rows are imported | Row status text |

### 7.11 Venue details

| Field Name | Input Type | Purpose | Required/Optional | Min Length/Value | Max Length/Value | Accepted Format/Values | Default Value | Validation Rules | Conditional Behavior | Error Message |
|---|---|---|---|---|---|---|---|---|---|---|
| Venue name | Text | Where | Required | 1 non-space character | Requires Confirmation | Any text; trimmed on save | Empty (or saved value) | Must not be empty | Placeholder "e.g. Demo International, Tower B" | "Add the venue name" (field, after **Save venue**) and error toast "Add the venue name to save" |
| Room | Text | Room name | Optional | N/A | Requires Confirmation | Any text | Empty | None | Placeholder "e.g. Training room 4" | N/A |
| Address | Text | Street address | Optional | N/A | Requires Confirmation | Any text | Empty | None | Placeholder "Building, street and area" | N/A |
| City | Text | City | Optional | N/A | Requires Confirmation | Any text | The client's city | None | Sets the venue city used for travel (BR-PRJ-036) | N/A |
| Pincode | Text (numeric) | PIN | Optional | N/A | 6 digits (typing stops) | Digits only | Empty | None (not checked for exactly 6) | — | N/A |
| Venue phone | Text | Venue number | Optional | N/A | Requires Confirmation | Any text | Empty | None | — | N/A |
| On-site contact | Text | Who to ask on the day | Optional | N/A | Requires Confirmation | Any text | Empty | None | Placeholder "e.g. Reception, Tower B" | N/A |
| Room ready by | Time picker | Setup time | Optional | 06:00 | 12:00 | 15-minute steps | Empty | None | Helper "Starts <session start time>" when the session has a time | N/A |

### 7.12 Travel brief (per travelling facilitator)

| Field Name | Input Type | Purpose | Required/Optional | Min Length/Value | Max Length/Value | Accepted Format/Values | Default Value | Validation Rules | Conditional Behavior | Error Message |
|---|---|---|---|---|---|---|---|---|---|---|
| Arrive by | Date picker (not clearable) | Arrival | Required (always set) | None | None | A date | Day before the program start | None (OQ-PRJ-020) | Helper "Day before <first in-person session>" | N/A |
| Return on | Date picker (not clearable) | Return | Required (always set) | None | None | A date | Program start | Not checked against Arrive by (OQ-PRJ-020) | — | N/A |
| Hotel needed | Switch | Stay | Optional | N/A | N/A | On / off | On | None | Off hides the hotel fields | N/A |
| Hotel budget | Select | Nightly budget | Optional | N/A | N/A | ₹2,000 to ₹5,000 a night; ₹5,000 to ₹8,000 a night; ₹8,000 to ₹10,000 a night | ₹5,000 to ₹8,000 a night | None | Hotel only | N/A |
| Cancellation paid by | Select | Who pays a cancellation | Optional | N/A | N/A | BYLD, Facilitator | BYLD | None | Hotel only | N/A |
| Check-in time / Check-out time | Time pickers | Hotel times | Optional | N/A | N/A | A time | 14:00 / 11:00 | None | Hotel only | N/A |
| Who books | Select | Booking route | Optional | N/A | N/A | BYLD books everything; Facilitator books, BYLD reimburses | BYLD books everything | None | — | N/A |

Each change is saved at once; the fields can be changed only at the Brief stage.

### 7.13 Workbooks dispatch

| Field Name | Input Type | Purpose | Required/Optional | Min Length/Value | Max Length/Value | Accepted Format/Values | Default Value | Validation Rules | Conditional Behavior | Error Message |
|---|---|---|---|---|---|---|---|---|---|---|
| Does this program need printed workbooks? | Radio tiles | Printed or not | Required to continue | N/A | N/A | Yes, print them / No | None (demo programs may be pre-answered) | None | No → Not needed view | N/A |
| Deliver to | Segmented choice | Destination | Optional | N/A | N/A | Venue, Facilitator | Venue | None | — | N/A |
| Spare copies | Number | Extras | Optional | 0 | 50 | Whole numbers | 2 | Out-of-range or empty values are pulled into 0–50 when leaving the box | Total workbooks = participants listed + spares | N/A |
| Send leftovers to / Who handles the return | Segmented choices | After the program | Optional | N/A | N/A | BYLD office, Keep with client / Facilitator carries, Logistics collects | BYLD office / Facilitator carries | None | The return choice shows only for BYLD office | N/A |

### 7.14 Debrief answers

| Field Name | Input Type | Purpose | Required/Optional | Min Length/Value | Max Length/Value | Accepted Format/Values | Default Value | Validation Rules | Conditional Behavior | Error Message |
|---|---|---|---|---|---|---|---|---|---|---|
| What challenge is the client facing that came up in the room? | Text area | Insight | At least one of the three | N/A | Requires Confirmation | Any text; trimmed on save | Saved answer or empty | At least one of the three answers must have text | — | "Answer at least one question" (under the first question, after **Save debrief**) |
| Did anyone show interest in other BYLD programs or services? | Text area | Leads | As above | N/A | Requires Confirmation | Any text | As above | As above | — | As above |
| Who should Sales follow up with, and why? | Text area | Follow-up | As above | N/A | Requires Confirmation | Any text | As above | As above | — | As above |

### 7.15 Other later-step settings

| Field Name | Input Type | Purpose | Required/Optional | Min Length/Value | Max Length/Value | Accepted Format/Values | Default Value | Validation Rules | Conditional Behavior | Error Message |
|---|---|---|---|---|---|---|---|---|---|---|
| Brief for the facilitator | Text area | What the client wants | Optional ("Recommended") | N/A | Requires Confirmation | Any text; trimmed on save | Demo value or empty | None | Save / Discard appear when changed | N/A |
| Facilitators needed | Select | Headcount | Optional | 1 | 2 | 1 facilitator, 2 facilitators | 1 facilitator | None | — | N/A |
| Welcome email Subject | Text | Email subject | Optional | 1 non-space character to save | Requires Confirmation | Any text | "Welcome to <program>" | An empty subject is not saved (the old one stays) | Saved when leaving the box | N/A |
| Client rating scale | Select | Client feedback | Optional | N/A | N/A | 1 to 5, 1 to 7, 1 to 10 | 1 to 5 | None | Only with Client feedback on | N/A |
| Feedback form | Segmented choice | Which form | Optional (always set) | N/A | N/A | BYLD standard, Client’s own | BYLD standard | None | — | N/A |
| Only after all sessions are complete | Switch | When the certificate is issued | Optional | N/A | N/A | On / off | On | None | — | N/A |

### 7.16 Welcome email message

| Field Name | Input Type | Purpose | Required/Optional | Min Length/Value | Max Length/Value | Accepted Format/Values | Default Value | Validation Rules | Conditional Behavior | Error Message |
|---|---|---|---|---|---|---|---|---|---|---|
| Message | Text area (10 lines) + "Insert" chips | The welcome email's body | Required | 1 non-space character | Requires Confirmation | Any text; blank lines start a new paragraph; merge fields {Participant name}, {Program}, {Start date}, {Username}, {Activation link} (a chip inserts one at the cursor). Other {words} stay as typed text in the email. Trimmed on save | "Hi {Participant name}, / You’re enrolled in {Program}, starting {Start date}. Your pre-work opens that day in LearnNext. / Username: {Username} / Set your password: {Activation link} / See you there, The BYLD team" (paragraphs and lines as shown in the preview) | Must not be empty when **Save message** is clicked | Shown only after **Edit**; **Reset to default** appears while the text differs from the default | "Write the message" (under the box, after **Save message**) |

### 7.17 Certificate designer

| Field Name | Input Type | Purpose | Required/Optional | Min Length/Value | Max Length/Value | Accepted Format/Values | Default Value | Validation Rules | Conditional Behavior | Error Message |
|---|---|---|---|---|---|---|---|---|---|---|
| Upload design / Logo / image / Replace image / signature image | File picker | Background, logo or signature | Optional | N/A | 5 MB | PNG, JPG, WebP or SVG images (the Upload design hint names only PNG, JPG and WebP, OQ-PRJ-022) | None | Type and size checked on choosing; the file must open as an image | Upload design becomes the background and is added under "Your designs"; signatures have the paper faded out and are trimmed (SVG kept as is) | Toast "Couldn’t use that image" with "Use a PNG, JPG, WebP or SVG image" / "That image is over 5 MB — pick a smaller one" / "Couldn’t read that file" / "That image couldn’t be opened" |
| Text | Text area + merge-field chips | Words on the certificate | Optional | N/A | Requires Confirmation | Any text; merge fields Participant name, Designation, Program, Completion date, Certificate ID, Facilitator, Client written {Like this} (a chip inserts one at the cursor) | The element's text (e.g. "Your heading") | None (an empty text element is allowed) | Text elements only | N/A |
| Font | Searchable select + ‹ › arrows | Typeface | Optional (always set) | N/A | N/A | 20 fonts, each with its style under the name — Serif: Playfair Display, Cormorant Garamond, Libre Baskerville, Lora, EB Garamond; Display: Cinzel, Cinzel Decorative, Marcellus; Sans: Montserrat, Poppins, Public Sans, Raleway, Josefin Sans; Script: Great Vibes, Pinyon Script, Allura, Dancing Script, Parisienne, Alex Brush, Italianno. Search "Search fonts…" ("No font with that name"). The arrows ("Previous font" / "Next font") step through the list and wrap around, beside a sample "The quick brown fox" | Set by the Add button (Heading: Playfair Display; Paragraph: Lora; Small caption and signatures: Montserrat); templates set their own | None | Text and signature elements (signatures: select only) | N/A |
| Weight / Size | Select / slider with number box | Text weight and size | Optional | Size 6 px | Size 160 px | Weight: Light, Regular, Medium, Semibold, Bold | Regular / 18 px | Values outside the range are pulled back into it | Text only | N/A |
| Style / Align | Toggle buttons | Bold, Italic, Underline, Capitals / Align left, Centre, Align right | Optional | N/A | N/A | On / off; one alignment | Off; Centre | Bold switches between Regular and Bold | Text only | N/A |
| Letter spacing / Line height | Sliders with number boxes | Spacing | Optional | −2 px / 0.8 | 24 px / 2.4 | Steps of 0.5 px / 0.05 | 0 / 1.3 | Pulled into range | Text only | N/A |
| Colour (Text, Ink, Line & role, Line Colour) | Colour picker + hex box + 12 swatches | Colours | Optional | N/A | N/A | Any colour; hex such as "#1C1917" | Text and ink #1C1917; signature line #A8A29E; divider #B5A46A | None (a hex that is not 6 digits shows black in the picker) | Per type | N/A |
| Signature Name / Role / Line | Text boxes / switch | Signature caption | Optional | N/A | Requires Confirmation | Any text; may hold merge fields (e.g. {Facilitator}) | From the Add button (e.g. "Rohit Malhotra" / "CHO"); line on | None | Signature only | N/A |
| Seal Colour / Label | Choice buttons / text box | Seal look | Optional | N/A | Label 14 characters (typing stops) | Gold, silver, emerald, navy, sky, rose; any label | Gold / "Certified" | None | Seal only | N/A |
| Line Thickness / Style | Slider / select | Divider look | Optional | 0.5 px | 12 px | Solid, Dashed, Dotted, Double | 1.5 px / Solid | Pulled into range | Line only | N/A |
| Corners | Slider | Image corner rounding | Optional | 0 px | 200 px | Whole numbers | 0 | Pulled into range | Image only | N/A |
| X / Y, Width, Rotate, Opacity | Number boxes / sliders | Position | Optional | Width 24; Rotate −180°; Opacity 0% | Width 1123; Rotate 180°; Opacity 100% | Whole numbers | Set by where the element was added | Pulled into range; an empty number box is ignored | Every element | N/A |

## 8. Validation and Business Rules

| Rule ID | Rule Name | Business Rule | When It Applies | Expected Behavior | Invalid Scenario | User Feedback |
|---|---|---|---|---|---|---|
| BR-PRJ-001 | Program status from dates | A program is upcoming before its start date, running from its start to its end date, and delivered after its end date (by calendar day) | Everywhere | Recomputed on each load | — | "In setup" / "Running" / "Delivered" |
| BR-PRJ-002 | Project status from dates | A project is In setup before its earliest program start, Live from then until its latest program end, and Completed after it | List, drawer, filters | — | — | "In setup" / "Live" / "Completed" |
| BR-PRJ-003 | Need action | A program needs action when it is upcoming, starts within 14 days (inclusive) and fewer than 4 of its setup items are done; a project needs action when any of its programs does | List pill, dots, drawer | Amber pill count, pulsing amber dot, amber drawer pill | — | "A program starts within 14 days and isn’t set up yet" |
| BR-PRJ-004 | Program set-up % | Done setup items ÷ 4, rounded (Facilitator assigned, Content mapped, Participants enrolled, Venue / joining link) | List, drawer | "N/4 ready", "N% set up" | — | — |
| BR-PRJ-005 | Project progress | In setup: rounded average of its programs' set-up %. Live: day ÷ total days × 100, where total = days from first start to last end inclusive and day = days since the start + 1 (kept between 1 and total). Completed: 100 | Progress column, drawer | — | — | "Starts in N days · N% set up" / "Day D of T · ends <date>" / "Completed · <date>" |
| BR-PRJ-006 | Pill counts are totals | Pill counts ignore search and filters; the drawer's live count follows the pill and search | List | — | — | — |
| BR-PRJ-007 | Runs overlap | A project matches a date range when it starts on or before the range's last day and ends on or after its first day | Filters | — | — | — |
| BR-PRJ-008 | Archive | Archiving removes the project and its programs from the list, the drawer and the search palette; there is no undo or archived view | Archive | Confirmation first | — | "Project archived" (OQ-PRJ-007) |
| BR-PRJ-009 | Project codes | Each project has a unique code "PRJ-" + 4 digits, assigned on creation; programs carry the CRM opportunity as "OPP-" + number | Create | — | — | — |
| BR-PRJ-010 | Wizard validation timing | A step's errors show only after **Continue** is pressed on it, then update live; **Create project** re-checks every step | Add project | Focus on the first invalid control | — | Field errors (7.2–7.5) |
| BR-PRJ-011 | Opportunity ID | An opportunity ID is 4 digits; the look-up must succeed before continuing. Demo: IDs ending in 0 are not found | Add project step 1 | — | 3 or 5 digits; ending in 0 | "An opportunity ID has 4 digits, e.g. OPP-3664." / "OPP-<id> isn’t in the CRM portal. …" |
| BR-PRJ-012 | CRM pre-fill | A fetched opportunity fills client, project name, project type, program, program type, delivered by (and its entity), first day and expected participants, and clears any copy choice. All filled values can still be edited | Add project | CRM marks and banners | — | — |
| BR-PRJ-013 | Earlier batches | "Copy an earlier program" offers up to 6 programs of the same client that have already started, newest first; it is disabled when there are none | Add project step 3 | — | — | "No earlier batches yet" |
| BR-PRJ-014 | Copying a batch [Requires Confirmation] | The helper promises that sessions, content, assessments, facilitator and venue are copied; the created program records the choice but starts with nothing set up | Create | — | — | OQ-PRJ-003 |
| BR-PRJ-015 | New project | Creating makes a project owned and created by the signed-in user with one program: the chosen program, type and delivery, the first day as start, an end 13 days later, the batch name, 0 participants, no facilitator and no setup items done. It goes to the top of the list | Create | Opens the list on the new project | Client no longer on file | "Couldn’t create the project" / "That client isn’t on file any more." |
| BR-PRJ-016 | Step states | A setup step is Done (also "Not needed", "Launched", "Program closed"), Not started, Waiting on someone (neutral, BR-PRJ-030), Due (its due date is within 3 days: "Due today", "Due tomorrow", "Due <date>"), Overdue (past its due date: "N day(s) overdue") or Locked. A step that is not started and not yet due may show its own progress note instead of "Not started" ("<N> of <seats> added", "Starts when a facilitator confirms", "<N> items left", "After the last session") | Workspace | — | — | Step notes |
| BR-PRJ-017 | Due dates [Requires Confirmation] | Each step's due date is a fixed number of days before the program start (Program basics −30, Client contacts −28, Agreement and approval −21, Sessions and schedule −21, Facilitators −21, Content and kits −14, Venue and room −14, Assessments and check-ins −10, Participants −10, Trainer travel and stay −10, Workbooks −7, Invites and reminders −7, Feedback −5, Certificate −3, Readiness check −1) or, for Attendance and debrief, 3 days after the end | Workspace | — | — | OQ-PRJ-001 |
| BR-PRJ-018 | Special step states | Once a program is running or delivered, every setup step counts as Done. Agreement: Done when both approvals are Approved; "Sent back by <role>" (overdue) when sent back; "Waiting for approval" (due) when a PO is uploaded; otherwise "PO not uploaded". Logistics steps are Locked ("Unlocks after agreement approval") until the agreement is approved. Program basics is always Done. Client contacts is Done when there is at least one contact. Sessions and schedule is Done when the journey has at least one self-learning or live step and every live session has a start time and every virtual session a link. Content and kits is Done when every self-learning and live step gives participants at least one element (or the program was already marked "Content mapped"). Readiness check is Done ("Launched") only after **Launch program**; before that its note is "<N> item(s) left" or "Ready to launch". Attendance and debrief is Locked ("Opens after launch") for an upcoming program that has not been launched; after launch and before the start "After the last session"; once the program is running or delivered it follows its due date (end + 3 days); "Program closed" (Done) after **Mark program completed** (demo programs that ended more than 7 days ago start closed) | Workspace | — | — | — |
| BR-PRJ-019 | Workspace address | The tab and step are kept in the address; an unknown tab opens Overview, an unknown or missing step opens the chapter's first step that is not Done or Locked (else its first step) | Workspace | — | Unknown program | "Program not found" |
| BR-PRJ-020 | Setup done % | Done steps ÷ the 14 steps of Foundation, Learning journey, People, Logistics and Communication, rounded. It is separate from the list's set-up % (BR-PRJ-004) | Overview | — | — | "<N>% Setup done" (OQ-PRJ-010) |
| BR-PRJ-021 | Program basics are local [Requires Confirmation] | Saving Program basics shows a toast but does not change the program anywhere else | Program basics | — | — | OQ-PRJ-004 |
| BR-PRJ-022 | One main contact | The first contact, or one saved with **Main contact** ticked, becomes the program's only main contact; the current main contact cannot be unticked | Client contacts | — | — | "Main contact" tag |
| BR-PRJ-023 | PO upload | Only PDF files are accepted; each upload replacing a file is a new version (the first upload stays v1) and restarts both approvals, so an approved agreement is no longer Done until both approve again | Agreement and approval | — | Non-PDF | "Upload a PDF" |
| BR-PRJ-024 | Step dates follow the module | Pre steps happen before the start; During steps between the start and end; Post steps after the end (other module names: no limit). Changing the module moves the date into range | Step form | Dates outside the range cannot be picked | — | — |
| BR-PRJ-025 | Journey step issues | In-person steps without a venue show "Venue pending"; live sessions without a start time "Needs a start time"; virtual sessions without a link "Needs a link" | Sessions and schedule | First issue + "+N" | — | — |
| BR-PRJ-026 | Content per step | A step's materials come from the matching Manage Content stage of the same-named program; the trainer e-kit applies to live sessions only | Content and kits | — | — | — |
| BR-PRJ-027 | Placeholders [Not Implemented] | "Add a program" shows a coming-soon toast. (Until v1.1 ten setup steps showed "<Step> is on its way"; every step now has its screen) | Drawer, row menu | — | — | "Adding a program is coming soon" |
| BR-PRJ-028 | Session data | Data follows SH-001; workspace data is generated the first time a program is opened, relative to today | Always | — | — | — |
| BR-PRJ-029 | Not needed | A step that does not apply counts as Done with the note "Not needed": Assessments and check-ins answered No; Facilitators when the client's own trainer or no facilitator delivers; Venue and room when no session is in person; Trainer travel and stay when no one travels (BR-PRJ-036); Workbooks answered No | Workspace | Calm not-needed view; counts towards Setup done and readiness | — | "Not needed" |
| BR-PRJ-030 | Waiting on someone | A step whose next move belongs to someone else shows "Waiting on <name>" as a neutral state (not due or overdue): Facilitators with a request awaiting a reply ("Waiting on <facilitator's first name>"); Venue and room after asking the client ("Waiting on <main contact's first name>" or "the client"); Trainer travel and stay at Preferences ("Waiting on <facilitator's first name>") or Booking ("Waiting on Priya Nair (Logistics)"); Workbooks after a dispatch request ("Waiting on Priya Nair (Logistics)"). **Continue setup** and **UP NEXT** skip these steps, but they still block launch | Workspace | — | — | "Waiting on …" |
| BR-PRJ-031 | Marked done | Assessments and check-ins (when answered Yes), Invites and reminders, Feedback and Certificate are Done only when marked done on their done bar; **Reopen** undoes it. Changing the Assessments answer clears its done mark | Workspace | — | — | "Assessments marked done", "Invites and reminders marked done", "Feedback marked done", "Certificate marked done" |
| BR-PRJ-032 | Facilitator requests | Several facilitators can be asked at once; busy and already-asked people cannot be ticked. Needed = facilitators needed (1 or 2) + 1 with a co-facilitator. Facilitators is Done when a BYLD facilitator is chosen and enough are Confirmed. Confirming the last one needed releases every other open request; **Change** releases a confirmed facilitator; choosing the client's trainer or no facilitator clears all requests | Facilitators | — | — | "<Name> confirmed" / "N others were told the slot is filled." |
| BR-PRJ-033 | Participant list | A participant needs a name, plus an email and / or mobile when the program's switches require them; an email already on the list is refused. The list is complete when **That’s everyone** is clicked (needs at least one person) or automatically when the list reaches the seats; archiving someone reopens it. Archived people can be restored; none can be edited or deleted | Participants | Errors after the first save attempt | Duplicate email; 9-digit mobile | 7.9 messages |
| BR-PRJ-034 | CSV import checks | Each row is checked in this order: Missing name; Missing email (when email is required); Email looks wrong; Missing mobile (when mobile is required and the last 10 digits are not a full number); Already on the list (email matches the current list); Twice in the file (a later row repeats an earlier row's email). Only Ready rows are imported; an optional mobile that is not 10 digits is dropped silently | Import CSV | Row statuses; skipped rows counted in the toast | — | Row status; ". N rows skipped." |
| BR-PRJ-035 | Venue | Venue details need a venue name. Asking the client needs a main contact. The venue is set once per program, for its first in-person session | Venue and room | — | Empty name | "Add the venue name" / "Add the venue name to save" |
| BR-PRJ-036 | Who travels | A trip is needed for each Confirmed BYLD facilitator whose city differs from the venue city (the saved venue's city, else the client's city), and only when the journey has an in-person session. Otherwise the step is Not needed with its reason; with a BYLD facilitator not yet confirmed it reads "Starts when a facilitator confirms" | Travel | — | — | Not-needed reasons (5.21) |
| BR-PRJ-037 | Trip stages | Brief → Preferences → Booking → Your review → Shared, moved on by **Send brief**, **Preferences received**, **Bookings received** and **Approve and share**; **Request changes** returns to Booking. Travel is Done when every traveller's trip is Shared | Travel | — | — | Stage toasts (section 9) |
| BR-PRJ-038 | Workbook count | Total workbooks = participants on the list + spare copies (0–50). Needed by = the day before the first in-person session; delivered to the venue (its name) or the confirmed facilitator's address on file. Done when dispatched | Workbooks | — | — | — |
| BR-PRJ-039 | Launch | **Launch program** is enabled only when every step of Foundation, Learning journey, People, Logistics and Communication is Done (or Not needed) and, when Program basics says the client signs off, the client has signed off. Recommendations do not block. Launching marks Readiness check "Launched", shows participants as "Invited" and opens Attendance and debrief; it cannot be undone. A program that is already running or delivered counts as launched | Readiness check | Item count | Items left | "<program> is live" |
| BR-PRJ-040 | Close the program | **Mark program completed** is enabled once the date of the last self-learning or live step has passed; a missing debrief does not block it. The debrief needs at least one answer; with "Send to CRM as leads" on, saving says it was sent to the business developer | Attendance and debrief | — | Before the last session | "Program completed" |
| BR-PRJ-041 | List follows the workspace | Each save on a later step updates the project list's program: facilitator (the first Confirmed one) and "Facilitator assigned" (also ticked when the client's trainer or no facilitator delivers), participant count and "Participants enrolled" (list complete), and "Venue / joining link" (venue saved, or no in-person session). "Content mapped" and Last updated do not follow (OQ-PRJ-010) | Later steps | Set-up %, Need action and the drawer change accordingly | — | — |
| BR-PRJ-042 | Replies recorded by hand [Requires Confirmation] | Replies from facilitators, client contacts and Logistics are recorded with buttons (**Mark reply**, **Enter details**, **Preferences received**, **Bookings received**, **Mark dispatched**, **Mark signed off**, **Add answers**); **Nudge**, "Ask …", "Send brief" and "Send for sign-off" send nothing | Later steps | Toasts only | — | OQ-PRJ-016 |
| BR-PRJ-043 | Sample values [Requires Confirmation] | Facilitator availability (and its source line), live-day chips, travel preferences, itinerary times, the workbook tracking number and attendance figures are generated sample values | Later steps | — | — | OQ-PRJ-017 |
| BR-PRJ-044 | Agreement versions | Uploading a new PO keeps the replaced file as an earlier version (version number, file, upload date), listed newest first under the current file and viewable; versions cannot be removed. **Upload new version** is offered whenever a file exists; when both approvals are in it asks first ("Upload a new agreement?"). File sizes read "<n.n> MB" from 1 MB and "<n> KB" below (at least 1 KB) | Agreement and approval | Confirmation only for an approved agreement | — | "Upload a new agreement?" / **Choose PDF** |
| BR-PRJ-045 | Welcome email message | The welcome email's body can be edited per program. Merge fields {Participant name}, {Program}, {Start date}, {Username} and {Activation link} are filled in per participant; in the preview they show as chips and {Program} as the program's name. An empty message cannot be saved; **Reset to default** restores the standard text in the box. Saving an unchanged text saves nothing | Invites and reminders | Toast only when the text changed | Empty message | "Write the message"; "Welcome email saved" |
| BR-PRJ-046 | Certificate design | Each program has one certificate design: a background (one of 8 built-in templates — Heritage by default — or an uploaded design) plus elements. Choosing a template in the step replaces the design with that template's starting layout; once a design has been saved from the designer it is "customised" and switching asks first. **Save design** always marks the design customised. Uploaded designs are kept with the program and offered as extra tiles | Certificate | — | — | "<name> template applied"; "Switch to <name>?"; "Certificate design saved" |
| BR-PRJ-047 | Designer editing | Changes in the designer are kept only in the designer until **Save design**; **Cancel**, Esc (with nothing selected) or closing with unsaved changes asks "Discard your changes?". Undo / redo hold up to 100 steps; repeated quick changes to one setting are one step; a template applied inside the designer can be undone. Moving snaps an element's centre to the page's centre lines unless Alt is held; arrows nudge 1 px (Shift 10 px); keyboard shortcuts are ignored while typing in a box | Certificate designer | — | — | "Template applied" / "Ctrl + Z brings your previous layout back." |
| BR-PRJ-048 | Designer images | Designs, logos and signatures accept PNG, JPG, WebP or SVG images up to 5 MB. An uploaded design becomes the background and keeps the elements on top. A signature image has its near-white paper made transparent and is trimmed to the ink (SVG kept as is) | Certificate designer | Error toast; nothing changes | Other file type; over 5 MB; unreadable file | "Couldn’t use that image" with the reason (7.17) |

## 9. Success Messages and User Feedback

| Action/Scenario | Condition | Message Type | Message Text | When It Appears | Next User Action |
|---|---|---|---|---|---|
| Add a program (menu / drawer) | Always | Info toast | "Adding a program is coming soon" / "This part of Projects isn’t built yet." | On click | — |
| Copy link | Copied / failed | Success / error toast | "Link copied" / "<project> · <code>"; "Couldn’t copy the link" / <link> | On click | Paste the link |
| Archive | Done / failed | Success / error toast | "Project archived" / "<project>"; "Couldn’t archive it" / <reason> | After confirming | — |
| Create project | Done / failed | Success / error toast | "Project created" / "<project> · <code>" (shown after the list opens); "Couldn’t create the project" / <reason> | After Create | Review the drawer |
| Check for changes | Always | Success toast | "Up to date with the CRM" / "Nothing has changed on OPP-<id>." | After about a second | — |
| Program basics | Saved | Success toast | "Program basics saved" / "<program> · <batch name>" | On Save | — |
| Contacts | Added / updated / failed | Success / error toast | "Contact added" / "Contact updated" with the name; "Couldn’t save the contact" | On save | — |
| PO upload | Uploaded / wrong type / failed | Success / error toast | "Sent for approval" / "Finance and Audit will review it."; "Upload a PDF" / <file name>; "Couldn’t upload it" | On choosing a file | Wait for approval |
| Replace an approved PO | Both approvals in, **Upload new version** | Confirmation dialog | "Upload a new agreement?" / "It replaces v<n> and goes to Finance and Audit for approval again. Until they approve it, this step isn’t done." with **Cancel** / **Choose PDF** | On click | Choose the PDF |
| Journey steps | Added / updated / removed / failed | Success / error toast | "Step added", "Step updated", "Step removed" with the name; "Couldn’t save the step", "Couldn’t remove the step" | On save / remove | — |
| Content | Saved / failed | Success / error toast | "Content saved" / "<step>"; "Couldn’t save the content" | On Save | — |
| Unsaved Program basics | Something changed | Inline bar | "You have unsaved changes" | While changed | Save or Discard |
| Any later-step save | Failed | Error toast | "Couldn’t save that" / <reason> | On a change | Retry |
| Nudge | Any waiting note or request | Success toast | "Reminder sent to <name>" / "By WhatsApp and email" | On **Nudge** | Wait |
| Assessments | Not needed / marked done / removed / remove failed | Success / error toast | "Assessments marked not needed"; "Assessments marked done"; "Assessment removed" / <name>; "Couldn’t remove it" / <reason> | On the action | — |
| Facilitators – ask | Requests sent | Success toast | "Asked <A>, <B> and <C>" / "The first yes gets a 48-hour hold." | On **Ask N by WhatsApp and email** | Wait for replies |
| Facilitators – replies | Recorded | Success toast | "<First> said yes"; "<First> can do some days"; "<First> isn’t available"; "<First> released" | On **Mark reply** / **Release** / **Ask someone else** | Confirm or ask others |
| Facilitators – confirm / change | Confirmed / released | Success toast | "<Name> confirmed" with "N other(s) was/were told the slot is filled." and / or "Travel and stay is ready to set up."; "<First> released and thanked" / "Choose someone else below." | On **Confirm** / **Change** | — |
| Facilitators – who delivers / brief | Saved | Success toast | "Saved"; "Brief saved and shared with the facilitator" or "Brief saved. It’s shared when someone accepts." | On the choice / **Save brief** | — |
| Participants | Added / imported / archived / restored / complete | Success toast | "<Name> added"; "N added from the client list"; "N participants imported" (+ ". N row(s) skipped."); "<Name> archived" / "Restore them from the Archived list."; "<Name> restored"; "Participant list marked complete" | On the action | — |
| CSV file | Wrong file | Inline (modal) | "Choose a .csv file. In Excel: File › Save As › CSV."; "The file has no rows to import."; "The file needs a Name column. Download the template to see the layout." | After choosing a file | Choose another file |
| Venue | Asked / saved / name missing | Success / error toast | "Request sent to <name>"; "Venue saved and shared" (first time) or "Saved and shared with the facilitator and Logistics"; "Add the venue name to save" | On the action | — |
| Travel | Stage moves | Success toast | "Brief sent to <first name>"; "<First>’s preferences are in" / "Logistics has been asked to book."; "Bookings received" / "Review and share them."; "Sent back to Logistics"; "Itinerary shared" | On the stage buttons | — |
| Workbooks | Not needed / requested / dispatched | Success toast | "Workbooks marked not needed"; "Request sent to Logistics"; "Workbooks dispatched" | On the action | — |
| Invites | Paused / resumed / subject / message / done | Success toast | "All emails paused"; "Emails resumed"; "Subject saved"; "Welcome email saved"; "Invites and reminders marked done" | On the action | — |
| Welcome email message | Empty on save | Inline field error | "Write the message" | On **Save message** | Type a message or **Reset to default** |
| Feedback | Done | Success toast | "Feedback marked done" | On the done bar | — |
| Certificate | Template / done | Success toast | "<name> template applied"; "Certificate marked done" | On a tile / the done bar | — |
| Certificate – switch template | Design customised | Confirmation dialog | "Switch to <name>?" / "Your customised <template> layout is replaced by the new template’s." with **Cancel** / **Switch template** | On a tile | — |
| Certificate designer | Saved / template / upload / signature | Success toast | "Certificate design saved"; "Template applied" / "Ctrl + Z brings your previous layout back."; "Design uploaded" / "It’s the background now — your text and signatures stay on top."; "Signature added" / "The paper background was faded out." | On the action | — |
| Certificate designer – image refused | Wrong type, too big, unreadable | Error toast | "Couldn’t use that image" / "Use a PNG, JPG, WebP or SVG image", "That image is over 5 MB — pick a smaller one", "Couldn’t read that file" or "That image couldn’t be opened" | On choosing a file | Choose another image |
| Certificate designer – leave | Unsaved changes | Confirmation dialog | "Discard your changes?" / "The certificate goes back to how it was when you opened the designer." with **Keep editing** / **Discard** | **Cancel** or Esc | — |
| Readiness | Sign-off / launch | Success toast | "Sent for sign-off"; "Client signed off the learning journey"; "<program> is live" / "Invitations go out on schedule. Nicely done." | On the action | Attendance and debrief |
| Debrief | Saved / media / completed | Success toast | "Debrief saved and sent to <business developer> in CRM" or "Debrief saved"; "N file(s) added to testimonials"; "Program completed" / "Reports stay open for N months." | On the action | — |

## 10. Search, Filters, Tables, and Listings

| Element/Column | Purpose | Behavior | Available Options/Rules | Empty/Error Behavior |
|---|---|---|---|---|
| Projects search | Find | Contains, case-insensitive | Project name and code, client name and code, owner, program names, OPP numbers, delivered by, facilitator | "No projects match" / "Try a different search or another status." + **Clear search & filters** |
| Summary pills | Quick filter | Single choice | All projects, Live, Need action | — |
| Filter drawer | Combine | Draft; "Show N projects" | Status, Runs, Client, Owner, Program type, Delivered by | "No matching projects" (disabled) |
| Columns | — | Project, Programs (by count), Progress (by %), Status, Owner, Last updated — all sortable; actions column | Default: Last updated, newest first | No projects at all: "No projects yet" / "Projects you set up for your clients will appear here." |
| Pagination | — | SH-008 | 10 / 20 / 50 rows / All rows; default 10 | — |
| Drawer programs | Timeline | Date order | — | — |
| Copy which program? | Choose a batch | Newest start first | Up to 6 | Tile disabled: "No earlier batches yet" |
| Contacts table | — | Not sortable, not paged | — | "No contacts yet" |
| Journey steps | — | Per module, by date then time | — | "No steps yet" |
| Content and kits steps | — | By date | Self-learning, virtual, in-person | "No learning steps yet" |
| Assessments › On the path | The journey's assessments and 360s | By date | — | "No assessments yet" |
| Facilitator finder | Choose whom to ask | Likely free, partly free, no info, busy; then highest rating. **Show busy** off hides busy people; **Certified only** hides uncertified; scrolls within the panel | Active facilitators | "No one matches" |
| Facilitator requests | Track requests | Open first; answered and released behind "Show answered and released (N)" | — | Panel hidden when nobody was asked |
| Participants list | Who is enrolled | Order added; 8 rows then "Show all N" / "Show fewer"; search (name, email, department, employee code) from 7 people | — | "No participants yet"; "No one matches “<text>”." |
| Archived participants | Restore | Expandable "Archived (N)" | — | Hidden when none |
| Add from client list | Reuse people | The client's participants not already in or archived from this program | — | "Everyone is already in this program" |
| CSV import rows | Preview the import | File order, each with its check | — | File-level errors (7.10) |
| Invites › Messages | Automatic messages | Fixed order; dates follow the journey | Venue and joining-link rows only when such sessions exist | — |
| Agreement › Earlier versions | Replaced POs | Newest first | v<n>, file name, size, upload date, **View** | Hidden until a file has been replaced |
| Certificate templates | Choose a design | 8 built-in templates in a fixed order, then uploaded designs in upload order | Chosen tile shows the saved design ("· customised" once saved from the designer) | — |
| Designer layers | Every element on the page | Top-most first | Click to select | Empty list when every element was deleted ("Layers · 0") |
| Readiness launch list | What blocks launch | Chapter order | — | "All steps are done" |
| Debrief › Sessions | Attendance | Journey order | Self-learning, virtual, in-person | — |
| Search palette | Find projects anywhere | Result "<project>" with "<code> · <client> · <status>"; opens the project link | Name, code, client, program names | See PRD-SHELL |

## 11. Empty States, Errors, and Edge Cases

| Scenario | When It Occurs | Expected Page Behavior | User-Facing Message | Recovery/Next Step |
|---|---|---|---|---|
| No projects | List empty | Empty state | "No projects yet" / "Projects you set up for your clients will appear here." | **Add project** in the toolbar |
| No matches | Search / pill / filters exclude all | Empty state | "No projects match" / "Try a different search or another status." | **Clear search & filters** |
| Load failure | List cannot load | Error state with **Try again** (SH-007) | Error text | Retry |
| Project link with an unknown code | Archived or mistyped code | The list shows the search with no matches and no drawer | "No projects match" | Clear the search |
| Program not found | Archived project, wrong address | Card with button | "Program not found" / "It may have been removed, or the link is out of date." | **All projects** |
| Workspace load failure | — | Error card | "Couldn’t load this program" + error + **Try again** | Retry |
| First day = today | Created with today's date | The new program is immediately "Running" and the project "Live", not In setup | — | — (OQ-PRJ-013) |
| New project starting within 14 days | Created with a near first day | It counts under **Need action** straight away (0/4 ready) | — | Set it up |
| Gap between programs | Project's first program delivered, next not started | Project status stays **Live** although nothing is running | — | — |
| Wizard note vs result | After **Create project** | The list and drawer open, not the program; Logistics steps are locked until the agreement is approved, although the note says "nothing is locked" | "After you create it, the program opens with every setup step listed — nothing is locked." | OQ-PRJ-013 |
| Key dates vs journey | Reflection and action plan | The key-date row is at start + 75%, while the journey step of the same name is the day after the end | — | OQ-PRJ-001 |
| Program basics after save | Step reopened or another page | The saved batch name and choices are not kept; the hero, drawer and list show the original batch name | — | OQ-PRJ-004 |
| Workspace actions and the list | Contacts, PO, journey steps or content changed | The list's set-up %, Need action and Last updated do not change. Facilitator, participant and venue changes do update the list's ticks, facilitator and participant count, but not Last updated | — | OQ-PRJ-010, BR-PRJ-041 |
| Logistics before approval | Agreement not approved by both | Venue, travel and workbooks show the Locked view | "Locked" / "… unlocks once Finance and Audit approve the agreement." | **Go to the agreement** |
| No main contact | Venue arranged by the client, no contacts | "Ask … for details" disabled | "Add a client contact first." | Add a contact in Client contacts, or choose **BYLD** to type the venue details |
| No live sessions | Facilitator finder opened | No day chips | "Add live sessions on the Learning journey first." | Add sessions |
| Only one live day | A request awaiting reply | **Mark reply** has no "Can do some days" | — | — |
| Seats reached | Participants list reaches the seats | The list is marked complete automatically | — | Archive someone to reopen it |
| Every client person already added | **Add from client list** | Empty modal | "Everyone is already in this program" | Add one by one or import |
| CSV with problems | Wrong type, no rows, no Name column | Error in the modal, nothing imported | 7.10 messages | **Download template**; choose another file |
| CSV with no ready rows | Every row fails a check | **Import 0 people** disabled | Row statuses | Fix the file |
| Venue saved, journey unchanged | Venue saved on Venue and room | In-person journey steps still show "Venue pending" | "Venue pending" | OQ-PRJ-018 |
| Local facilitator | Confirmed facilitator lives in the venue city | Travel is Not needed | "The facilitator is local to the venue, so there’s no travel or hotel to book." | — |
| Venue city changed | A venue saved in another city | Who travels is worked out again from the new city | — | — |
| Items left at launch | Any step not done | **Launch program** disabled | "Finish the items above to launch" | **Go** on each item |
| Waiting step at launch | A step "Waiting on …" | Still listed as an item; Continue setup skips it | "Waiting on <name>" | Record the reply |
| Close before the last session | Last session date not passed | **Mark program completed** disabled | "Closes after the last session" | Wait |
| Debrief without a facilitator | No confirmed facilitator | Debrief panel hidden; closing still possible | — | — |
| Non-media testimonial files | Other file types chosen | Ignored; nothing added when no image or video was chosen | — | Choose photos or videos |
| Program with no Manage Content entry | Program name not in Manage Content | Content form has no "From …" line; nothing to pick; Manage Content button opens the list | "Nothing in <module> yet" | Add the program in Manage Content |
| Modules switched off | A module disabled in Settings › Modules | Its panel disappears from Sessions and schedule; steps already in it no longer show | — | OQ-PRJ-015 |
| Copy fails | Clipboard blocked | Error toast with the link | "Couldn’t copy the link" | Copy the link from the toast |
| Replacing an approved agreement | **Upload new version** after both approvals | Confirmation first; after the upload the step is "Waiting for approval" again and Logistics steps lock again until both approve | "Upload a new agreement?" | **Cancel** keeps the approved version |
| Empty welcome email | Message cleared, **Save message** | Not saved; the box stays open | "Write the message" | Type a message or **Reset to default** |
| Unknown merge field | A {word} that is not one of the five fields | Shown as typed text in the preview (not a chip) | — | Use the **Insert** chips |
| Template change after customising | A tile clicked on the Certificate step after **Save design** | Asks first; confirming loses the customised layout | "Switch to <name>?" | **Cancel** |
| Save design without changes | **Save design** clicked straight away | Saved anyway; the tile reads "· customised" and later template changes ask first | "Certificate design saved" | — |
| Leaving the designer with changes | **Cancel** or Esc with nothing selected | Confirmation | "Discard your changes?" | **Keep editing** |
| Refused image in the designer | Not PNG / JPG / WebP / SVG, over 5 MB, or unreadable | Nothing changes | "Couldn’t use that image" with the reason | Choose another image |
| Removed uploaded design still in use | × on a design under "Your designs" while it is the background | The background stays; only the tile is removed (and, after **Save design**, the tile on the step) | — | Apply a template to change the background |
| Fonts not loaded | Google Fonts cannot be reached (offline, blocked) | Text falls back to a standard serif, sans or cursive font | — | — (OQ-PRJ-022) |

## 12. Cross-Module Dependencies

| Related Module/Page | Relationship | Triggering Action | Expected Impact | Relevant Rules |
|---|---|---|---|---|
| Client details ([client-detail-prd.md](client-detail-prd.md)) | The client's Projects section shows the same starting projects; **Open client** opens the client | Create / archive a project | Not reflected on the client page, its counts or the SPOC access matrix | OQ-PRJ-002, OQ-CLD-004 |
| All Clients ([clients-prd.md](clients-prd.md)) | Add project offers active clients only | Add project | Inactive clients are not offered | BR-PRJ-015 |
| Manage Content ([manage-content-prd.md](manage-content-prd.md)) | Content and kits picks elements from the program of the same name; **Manage Content** / **Open in Manage Content** open it | Pick content | Choices are stored on the journey step | BR-PRJ-026 |
| Settings › Modules ([settings-program-content-masters-prd.md](settings-program-content-masters-prd.md)) | The journey's module panels are the enabled Modules master entries (Pre, During, Post) | Enable / disable a module | Panels follow the master. PRD-PRG and PRD-CNT describe the Modules master as not used by any page | OQ-PRJ-015, OQ-PRG-001, OQ-CNT-008 |
| Sub-entity / Entity masters ([settings-finance-masters-prd.md](settings-finance-masters-prd.md)) | "Delivered by" offers three sub-entities (Blanchard, Crucial Learning, BYLD Learning) with their legal entities | Add project | The list of three is fixed; other sub-entities are not offered | OQ-PRJ-012 |
| Industry & job masters ([settings-industry-job-masters-prd.md](settings-industry-job-masters-prd.md)) | Contact Department and Designation use the client SPOC lists | Contact form | — | — |
| Facilitators ([facilitators-prd.md](facilitators-prd.md)) | People › Facilitators offers the active facilitators (photo, city, first industry, experience, rating, mobile, email); program facilitators are searchable by name | Ask / confirm | The confirmed facilitator becomes the program's facilitator on the list and drawer; their city decides travel. Requests are not visible in the Facilitators module | BR-PRJ-032, BR-PRJ-036 |
| Client details › Participants ([client-detail-prd.md](client-detail-prd.md)) | **Add from client list** offers the client's participants | Add from client list | People added here are not added to the client's participants | OQ-PRJ-002 |
| Client contacts (5.12) | The main contact is the person asked for venue details and the client sign-off | Venue, Readiness | — | BR-PRJ-035 |
| Program basics (5.11) | "Client signs off the learning journey" decides whether the sign-off blocks launch; the business developer receives debrief leads; "Learner access" sets the "reports open for N months" text | Readiness, debrief | Uses the original values (Program basics saves are local) | OQ-PRJ-019 |
| Facilitator, Client SPOC and Logistics portals [Requires Confirmation] | Replies to requests, venue forms, travel preferences, bookings, dispatch and debriefs are meant to come from them | Ask / Nudge | Not built; replies are recorded by hand | OQ-PRJ-016 |
| Dashboard ([dashboard-prd.md](dashboard-prd.md)) | **Review queue** on To approve opens the Projects list | Click | Opens unfiltered | OQ-DASH-004 |
| App shell ([app-shell-navigation-prd.md](app-shell-navigation-prd.md)) | Sidebar item, breadcrumbs, leave guard, search palette (projects and "Add project") | — | — | SH-009 |
| CRM portal [Requires Confirmation] | Opportunity look-up and Check for changes | Fetch / check | Simulated in the demo | OQ-PRJ-009 |
| Google Fonts (external) | The certificate designer and certificate pictures load their 20 fonts from Google Fonts | Open the Certificate step or designer | Without a connection the fonts fall back to standard ones | OQ-PRJ-022 |

## 13. Acceptance Criteria

**AC-PRJ-001: Projects list**
- Given a signed-in Training Partner user
- When they open Projects
- Then the pills All projects, Live and Need action show totals
- And the table lists Project, Programs, Progress, Status, Owner and Last updated, newest update first

**AC-PRJ-002: Need action pill**
- Given at least one project has a program starting within 14 days with fewer than 4 setup items done
- When the user clicks **Need action**
- Then only such projects are listed and each shows a pulsing amber dot with "Starts in N days · only N% set up" on hover

**AC-PRJ-003: Search by opportunity**
- Given a project has a program with OPP-3664
- When the user types "opp-3664"
- Then that project is listed and the result line reads "N of Total projects"

**AC-PRJ-004: Filter drawer draft (negative)**
- Given the Filter projects drawer is open
- When the user picks a combination matching nothing
- Then the button reads "No matching projects" and is disabled
- And closing the drawer leaves the list unchanged

**AC-PRJ-005: Project drawer**
- Given the list
- When the user clicks a row
- Then the drawer shows status, RUNS / RAN, owner, "Programs N" with a timeline, and "PRJ-… · Created <date> by <name>"
- And clicking a program opens its workspace

**AC-PRJ-006: Add a program is coming soon**
- Given the drawer or row menu
- When the user clicks **Add program** / **Add a program**
- Then the info toast "Adding a program is coming soon" appears and nothing changes

**AC-PRJ-007: Copy link**
- Given the row menu
- When the user chooses **Copy link** and later opens the copied address
- Then the list opens with the code in the search box and that project's drawer open

**AC-PRJ-008: Archive**
- Given the row menu
- When the user chooses **Archive** and confirms
- Then the project leaves the list and the toast "Project archived" appears

**AC-PRJ-009: Fetch an opportunity**
- Given Add project step 1 with **Yes, I have one**
- When the user enters "3664" and clicks **Fetch**
- Then after about a second the card shows Maruti Suzuki India Ltd, Customer Service Excellence, Crucial Learning and 36 people
- And steps 2 and 4 are pre-filled and marked "Pre-filled from CRM portal"

**AC-PRJ-010: Opportunity errors (negative)**
- Given **Yes, I have one**
- When the user fetches "123", then "3660", then empties the box and clicks **Continue** without a fetched opportunity
- Then "An opportunity ID has 4 digits, e.g. OPP-3664.", "OPP-3660 isn’t in the CRM portal. Check the number, or start from scratch." and "Fetch the opportunity first — or start from scratch" appear in turn
- And typing in the box clears a look-up error

**AC-PRJ-011: Wizard validation timing**
- Given step 1 with **No, start from scratch** and nothing chosen
- When the step opens, no errors are shown
- When the user clicks **Continue**
- Then "Choose the client", "Choose the program" and "Choose who delivers it" appear and update as values are chosen

**AC-PRJ-012: Project name (negative)**
- Given step 2
- When the name is "AB" and the user clicks **Continue**
- Then "Give the project a name (3+ characters)" appears

**AC-PRJ-013: Create project**
- Given all four steps are valid
- When the user clicks **Create project**
- Then the list opens with the new project at the top and its drawer open
- And the toast "Project created" / "<name> · PRJ-…" appears, with one program "Cohort …" of 14 days, 0/4 ready, owner "You"

**AC-PRJ-014: Leave guard**
- Given the user has entered data in Add project
- When they click **Cancel** or the "Projects" breadcrumb
- Then "Discard this project?" asks with **Keep editing** and **Discard**

**AC-PRJ-015: Workspace address**
- Given a program workspace
- When the user opens Learning journey › Sessions and schedule and reloads
- Then the same tab and step reopen

**AC-PRJ-016: Continue setup**
- Given a program with an overdue step
- When the user clicks **Continue setup**
- Then the overdue step opens (before any due or not-started step)

**AC-PRJ-017: Overview figures**
- Given an upcoming program
- Then Overview shows "<N>% Setup done", "Participants", "Journey steps" and "<N> Days to go"
- And clicking "Journey steps" opens Learning journey

**AC-PRJ-018: Locked logistics**
- Given an upcoming program whose agreement is not fully approved
- When the user opens Logistics
- Then each step shows a lock and "Unlocks after agreement approval"

**AC-PRJ-019: Add a contact**
- Given Foundation › Client contacts
- When the user adds a contact with a 9-digit mobile
- Then "A mobile number has 10 digits" appears after the save attempt
- And after fixing it, "Contact added" appears; the first contact of a program becomes the main contact

**AC-PRJ-020: Upload a PO**
- Given Agreement and approval
- When the user uploads a PDF
- Then the version goes up by one, both approvals read Waiting and the toast "Sent for approval" appears
- And uploading a .docx shows "Upload a PDF"

**AC-PRJ-021: Journey step dates**
- Given Add step in the Pre module
- When the user opens the date picker
- Then dates on or after the program start cannot be picked

**AC-PRJ-022: Content and kits**
- Given a virtual session with no material
- When the user switches on **Give to participants** and **Add to trainer e-kit** for one element and saves
- Then "Content saved" appears and the row shows "1 material" and "1 e-kit"

**AC-PRJ-023: Every step has a screen**
- Given any step of any chapter
- When the user opens it
- Then its setup screen (or its Locked / not-needed view) is shown, and "is on its way" never appears

**AC-PRJ-024: Not needed**
- Given Assessments and check-ins is unanswered
- When the user chooses **No**
- Then the toast "Assessments marked not needed" appears, the step reads "Not needed" with a green check, and Setup done goes up

**AC-PRJ-025: Waiting on someone**
- Given People › Facilitators with **A BYLD facilitator**
- When the user asks one facilitator
- Then the step reads "Waiting on <first name>" (neither amber nor red)
- And **Continue setup** and UP NEXT open a different step

**AC-PRJ-026: Confirm a facilitator**
- Given two open requests and 1 facilitator needed
- When the user records **Said yes** for one and clicks **Confirm**
- Then the toast "<Name> confirmed" says "1 other was told the slot is filled.", the other request is released, the step is Done
- And the project drawer shows that facilitator for the program

**AC-PRJ-027: Add a participant (negative)**
- Given Email required is on and the list holds "a@x.com"
- When the user adds "Ravi" with email "A@x.com" and mobile "98765"
- Then after **Add participant**: "Already on the list" and "Enter a 10-digit number"
- And with a new email and 10 digits the toast "Ravi added" appears

**AC-PRJ-028: Import a CSV**
- Given a CSV with 3 rows: one valid, one without a name, one repeating an email already on the list
- When the user chooses it
- Then the rows read "Ready", "Missing name", "Already on the list" and the button reads "Import 1 person"
- And importing shows "1 participants imported. 2 rows skipped."

**AC-PRJ-029: CSV file errors (negative)**
- Given the Import participants modal
- When the user chooses a .xlsx file, then a CSV with only headings, then a CSV without a Name column
- Then "Choose a .csv file. In Excel: File › Save As › CSV.", "The file has no rows to import." and "The file needs a Name column. Download the template to see the layout." appear in turn

**AC-PRJ-030: Participant list complete**
- Given an empty participants list
- Then **That’s everyone** is disabled
- When people are added until the list reaches the seats
- Then the step becomes Done and the project list ticks "Participants enrolled"

**AC-PRJ-031: Venue from the client**
- Given an approved agreement, an in-person session and a main contact
- When the user chooses **The client** and **Ask <first name> for details**
- Then "Request sent to <name>" appears and the step reads "Waiting on <first name>"
- And **Enter details** → saving without a venue name shows "Add the venue name" and the toast "Add the venue name to save"; with a name, "Venue saved and shared" and the step is Done

**AC-PRJ-032: Travel stages**
- Given a confirmed facilitator based outside the venue city and an approved agreement
- When the user sends the brief, then records **Preferences received**, **Bookings received** and **Approve and share**
- Then the trip moves Brief → Preferences → Booking → Your review → Shared and the step is Done
- And **Request changes** at Your review returns the trip to Booking

**AC-PRJ-033: Workbooks**
- Given **Yes, print them**, 20 participants and Spare copies "80"
- When the user leaves the Spare copies box
- Then it reads 50 and Total workbooks reads 70
- And **Request dispatch from Logistics** then **Mark dispatched** make the step Done

**AC-PRJ-034: Done bars**
- Given Invites and reminders
- When the user clicks **Messages and alerts look right**
- Then "Invites and reminders marked done" appears and the bar reads "Marked done" with **Reopen**
- And **Reopen** returns the step to its date-based state

**AC-PRJ-035: Certificate preview**
- Given Communication › Certificate with the default **Heritage** design
- When the user clicks the **Modern** tile and then **Preview certificate**
- Then the toast "Modern template applied" appears
- And "Certificate preview" / "Shown with a sample participant" shows the Modern design with "Aditi Sharma", fitting the screen without scrolling and with no footer buttons

**AC-PRJ-036: Launch blocked (negative)**
- Given at least one setup step not done
- When the user opens Go live › Readiness check
- Then the title reads "<N> things before you can launch", each item has **Go**, and **Launch program** is disabled

**AC-PRJ-037: Launch**
- Given every setup step is done and the client has signed off (when asked)
- When the user clicks **Launch program**
- Then "<program> is live" appears, Readiness check reads "Launched" and Attendance and debrief is no longer locked

**AC-PRJ-038: Debrief and close**
- Given a launched program whose last session has passed and a confirmed facilitator
- When the user saves the debrief with all three answers empty
- Then "Answer at least one question" appears
- And with one answer and "Send to CRM as leads" on, "Debrief saved and sent to <business developer> in CRM" appears; **Mark program completed** shows "Program completed" and the step reads "Program closed"

**AC-PRJ-039: Replace an approved agreement**
- Given Agreement and approval with v1 approved by Finance and Audit
- When the user clicks **Upload new version**
- Then "Upload a new agreement?" asks with "It replaces v1 and goes to Finance and Audit for approval again. Until they approve it, this step isn’t done."
- When the user clicks **Choose PDF** and picks a PDF
- Then the PO reads v2, both approvals read Waiting, "Sent for approval" appears and the step reads "Waiting for approval"
- And **Cancel** in the dialog leaves the approved v1 unchanged

**AC-PRJ-040: Earlier versions**
- Given a PO at v1 that is not approved
- When the user clicks **Upload new version** (no dialog opens) and picks a 4.9 MB PDF
- Then the current file shows "4.9 MB · Valid …" and "Earlier versions" lists "v1", its file name, its size and "uploaded <date>"
- And **View** on the v1 row opens that file's preview

**AC-PRJ-041: Edit the welcome email**
- Given Communication › Invites and reminders
- When the user clicks **Edit**, places the cursor after "Hi " and clicks the **Program** chip, then **Save message**
- Then "Welcome email saved" appears and the preview shows the program's name in bold where {Program} was inserted
- And **Reset to default** is offered the next time the message is edited

**AC-PRJ-042: Empty welcome email (negative)**
- Given the Message box is open
- When the user clears it and clicks **Save message**
- Then "Write the message" appears under the box, nothing is saved and the box stays open
- And **Cancel** returns the previous message unchanged

**AC-PRJ-043: Feedback and Certificate are separate steps**
- Given an upcoming program
- When the user opens the Communication tab
- Then it lists three steps: Invites and reminders, Feedback, Certificate
- And **The feedback form is set** shows "Feedback marked done" and marks only Feedback done; Setup done counts 14 steps

**AC-PRJ-044: Switch template after customising**
- Given the user has saved a design from the designer (the tile reads "Heritage · customised")
- When the user clicks the **Burgundy** tile
- Then "Switch to Burgundy?" asks with **Cancel** and **Switch template**
- And **Switch template** applies Burgundy's starting layout, "· customised" disappears and "Burgundy template applied" shows

**AC-PRJ-045: Design and save a certificate**
- Given the certificate designer is open
- When the user adds a **Heading**, drags it near the page centre (it snaps, a guide line shows), presses Shift + → once, changes its font with the › arrow and clicks **Save design**
- Then the designer closes, "Certificate design saved" appears and the chosen tile shows the new heading with "· customised"
- And **Preview certificate** shows the same design

**AC-PRJ-046: Discard designer changes**
- Given the designer is open and the user has moved an element
- When the user clicks **Cancel** (or presses Esc with nothing selected)
- Then "Discard your changes?" asks with **Keep editing** and **Discard**
- And **Discard** closes the designer with the saved design unchanged; with no changes **Cancel** closes at once

**AC-PRJ-047: Designer image rules (negative)**
- Given the designer's **Upload design** tile
- When the user picks a 6 MB PNG, then a PDF
- Then "Couldn’t use that image" appears with "That image is over 5 MB — pick a smaller one", then "Use a PNG, JPG, WebP or SVG image", and the page is unchanged
- When the user picks a 1 MB JPG
- Then it becomes the background, the text stays on top and "Design uploaded" appears; the design is listed under "Your designs"

## 14. QA Test Scenarios

| Test Case ID | Related Requirement | Scenario | Preconditions | Test Data | Expected Result | Priority |
|---|---|---|---|---|---|---|
| TC-PRJ-001 | AC-PRJ-001 | List loads | Signed in | — | Pills with counts; default sort Last updated newest first; 10 rows per page | P1 |
| TC-PRJ-002 | BR-PRJ-006 | Pill counts ignore search | — | Search "zzz" | Pill counts unchanged | P3 |
| TC-PRJ-003 | AC-PRJ-002 | Need action pill | — | Click Need action | Every row has an amber dot; hover text "Starts … · only N% set up" | P1 |
| TC-PRJ-004 | BR-PRJ-003 | Need action boundary | A program starting in exactly 14 days with 3/4 done | — | Counted as Need action; 15 days is not | P2 |
| TC-PRJ-005 | AC-PRJ-003 | Search fields | — | A client code, a facilitator name, "opp-" + a number | Matching projects | P2 |
| TC-PRJ-006 | 5.2 | Programs cell text | — | Projects in each status | "Next · <date>", "Running now", "All delivered" | P3 |
| TC-PRJ-007 | BR-PRJ-005 | Progress values | — | A Live project | Hover "Day D of T · ends <date>"; % = D ÷ T | P2 |
| TC-PRJ-008 | 5.2 | Owner shows You | Project owned by the signed-in user | — | "You" in Owner and drawer | P3 |
| TC-PRJ-009 | 5.3 | Status and Runs filters | — | Status Live; Runs Next 30 days | Chips "Status: Live", "Runs: Next 30 days"; overlap rule | P2 |
| TC-PRJ-010 | BR-PRJ-007 | Custom range | — | Custom with a range | Chip "Runs: <from> – <to>"; overlapping projects only | P3 |
| TC-PRJ-011 | 5.3 | Chip removal clears the section | Two clients chosen | Remove the "Client: … +1" chip | Both clients cleared | P3 |
| TC-PRJ-012 | AC-PRJ-004 | No matching projects | — | Impossible combination | Disabled "No matching projects" | P2 |
| TC-PRJ-013 | 5.3 | Drawer count follows pill and search | Pill Live, search text | Open Filters | "Show N projects" counts within Live + search | P3 |
| TC-PRJ-014 | 11 | No matches empty state | — | Search "zzzz" | "No projects match" + **Clear search & filters** restores the list | P2 |
| TC-PRJ-015 | AC-PRJ-005 | Drawer content | — | Click a completed project | Label "RAN"; programs "Delivered"; footer with code and creator | P2 |
| TC-PRJ-016 | 5.4 | Drawer pills | Projects with upcoming programs | — | "N/4 ready" grey; needs action "Starts in N days · N/4 ready" amber | P2 |
| TC-PRJ-017 | AC-PRJ-006 | Add program toast | — | Drawer and row menu | Info toast, nothing added | P3 |
| TC-PRJ-018 | 5.4 | Open client | — | Drawer **Open client** | Client details page | P3 |
| TC-PRJ-019 | AC-PRJ-007 | Copy link and open | — | Copy, paste in the address bar | Drawer opens; `q` removed from the address | P2 |
| TC-PRJ-020 | 11 | Unknown project link | — | /projects?q=PRJ-0000 | Search shows "PRJ-0000", no drawer | P3 |
| TC-PRJ-021 | AC-PRJ-008 | Archive | — | Archive a project with 2 programs | Dialog text "… and its 2 programs will leave the list."; row gone; toast | P1 |
| TC-PRJ-022 | BR-PRJ-008 | Archived project elsewhere | Archived project | ⌘K search its name; open an old workspace link | Not found in search; "Program not found" | P2 |
| TC-PRJ-023 | AC-PRJ-009 | Fetch 3664 | — | "OPP-3664" | Card as AC-PRJ-009; rail subtitle "Pre-filled from OPP-3664 — just review." | P1 |
| TC-PRJ-024 | AC-PRJ-010 | Opportunity errors | — | "123", "3660", then empty the box and Continue | Three messages | P1 |
| TC-PRJ-025 | 5.7 | Change opportunity | Fetched | Click **Change** | Empty ID box; pre-filled values cleared | P3 |
| TC-PRJ-026 | AC-PRJ-011 | Errors only after Continue | Step 1, "No" | Open, then Continue | No errors first; three errors after | P1 |
| TC-PRJ-027 | 7.2 | Program sets its type | "No" route | Program "Coaching Essentials for Managers" | Project type later defaults to Standard Program; program type ICF Program used for the program | P3 |
| TC-PRJ-028 | AC-PRJ-012 | Short name | Step 2 | "AB" | Error; "ABC" accepted | P2 |
| TC-PRJ-029 | BR-PRJ-013 | No earlier batches | Client with no started programs | Step 3 | Copy tile disabled, "No earlier batches yet" | P2 |
| TC-PRJ-030 | 7.4 | Copy requires a batch | Client with earlier batches | Choose Copy, Continue | "Choose the batch to copy" | P2 |
| TC-PRJ-031 | 5.7 | Changing client clears copy | Copy batch chosen, step 4 reached | Back to step 1, pick another client, open step 4 from the steps rail, Create project | Step 3 opens with "Choose the batch to copy" | P3 |
| TC-PRJ-032 | 7.5 | First day in the past | Step 4 | Try yesterday | Not selectable | P2 |
| TC-PRJ-033 | AC-PRJ-013 | Create | All valid | Create project | Toast after the list opens; drawer of the new project; end = start + 13 days | P1 |
| TC-PRJ-034 | 11 | First day today | — | Create with today | Program Running, project Live immediately | P3 |
| TC-PRJ-035 | AC-PRJ-014 | Leave guard | Data entered | Cancel → Keep editing; sidebar link → Discard | Stays; then leaves | P2 |
| TC-PRJ-036 | 5.6 | Cancel with no changes | Fresh wizard | Cancel | Back to Projects, no dialog | P3 |
| TC-PRJ-037 | 5.8 | Hero | Workspace | — | Cohort chip, type, client, project, status; Back to project reopens the drawer | P2 |
| TC-PRJ-038 | AC-PRJ-015 | Address keeps tab and step | — | Open a step, reload | Same step | P2 |
| TC-PRJ-039 | BR-PRJ-019 | Unknown tab / step | — | ?tab=xyz; ?tab=foundation&step=xyz | Overview; first open Foundation step | P3 |
| TC-PRJ-040 | AC-PRJ-016 | Continue setup order | Program with overdue and due steps | Continue setup | Overdue step opens | P2 |
| TC-PRJ-041 | 5.8 | Tab due dot | A chapter with a due step | Hover the dot | "Something here is due" | P3 |
| TC-PRJ-042 | AC-PRJ-017 | KPI links | Upcoming program | Click each figure | First chapter with open work, People, Learning journey, Go live | P2 |
| TC-PRJ-043 | BR-PRJ-020 | Setup done % | Program with known states | — | Done steps ÷ 14 | P2 |
| TC-PRJ-044 | 5.9 | Key dates and TODAY | Running program | — | Past rows faded with "Done"; TODAY marker above the first future row | P3 |
| TC-PRJ-045 | BR-PRJ-018 | Running program steps | Running program | Open chapters | All setup steps Done; Attendance and debrief by date | P2 |
| TC-PRJ-046 | AC-PRJ-018 | Locked logistics | Upcoming, agreement not approved | Open Logistics | Lock icons and "Unlocks after agreement approval" | P2 |
| TC-PRJ-047 | 5.11 | Program basics save bar | — | Change Learner access, Save | "Program basics saved"; reopening the step shows the original value (OQ-PRJ-004) | P2 |
| TC-PRJ-048 | 5.11 | Empty batch name | — | Clear Batch name | Red edge; Save disabled | P3 |
| TC-PRJ-049 | 5.11 | Check for changes | — | Click | Spinner, then "Up to date with the CRM" | P3 |
| TC-PRJ-050 | AC-PRJ-019 | Contact validation | — | Name "Ravi 2", email "x@y", mobile "98765" | Name keeps "Ravi "; email and mobile errors after Save | P2 |
| TC-PRJ-051 | BR-PRJ-022 | Main contact switch | Two contacts | Add a third with Main contact ticked | Only the new one shows "Main contact"; its checkbox is disabled when edited | P2 |
| TC-PRJ-052 | 5.12 | Contacts step state | Program with no contacts | Add one | Step becomes Done | P3 |
| TC-PRJ-053 | AC-PRJ-020 | PO upload | — | Upload a PDF; then a .docx | Version +1, approvals Waiting, "Sent for approval"; then "Upload a PDF" | P1 |
| TC-PRJ-054 | 5.13 | Sent back comment | Program with a sent-back agreement | Open the step | "Sent back" tag with the comment; step "Sent back by Audit" | P3 |
| TC-PRJ-055 | 5.14 | Add a virtual session | — | Add step › Virtual session; Create link | Link filled; row "Virtual session · <time> · 2h · Zoom" | P2 |
| TC-PRJ-056 | BR-PRJ-025 | Step issues | — | In-person without venue and time | "Venue pending +1" | P3 |
| TC-PRJ-057 | AC-PRJ-021 | Module date ranges | — | Pre, During, Post date pickers | Ranges per BR-PRJ-024; switching module moves the date | P2 |
| TC-PRJ-058 | 5.14 | Remove a step | Edit a step | Remove | "Step removed"; no confirmation | P3 |
| TC-PRJ-059 | 7.7 | Pass score bounds | Assessment form | 150; -5 | 100; 0 | P3 |
| TC-PRJ-060 | AC-PRJ-022 | Content and kits | — | As AC-PRJ-022 | "1 material", "1 e-kit" | P2 |
| TC-PRJ-061 | 5.15 | Self-learning has no e-kit | Self-learning step | Open content | Only "Give to participants" switches | P3 |
| TC-PRJ-062 | AC-PRJ-023 | Every step has a screen | Upcoming program | Open each of the 16 steps | A setup screen, Locked view or not-needed view; never "is on its way" | P2 |
| TC-PRJ-063 | 5.8 | Program not found | — | /projects/x/programs/y | "Program not found" + **All projects** | P3 |
| TC-PRJ-064 | 5.2 | Phone layout | 375 px | Projects | Pills visible (scrolling); cards; Progress, Owner, Last updated hidden | P3 |
| TC-PRJ-065 | BR-PRJ-018 | Program basics always done | Upcoming program | Open Foundation | Program basics shows "Done" | P3 |
| TC-PRJ-066 | AC-PRJ-024 | Assessments not needed and back | Unanswered | **No**; then **Add some**; **Not needed** | "Not needed"; list "On the path"; "Assessments marked not needed" | P2 |
| TC-PRJ-067 | 5.17 | Add and remove an assessment | Answer Yes | **Add › Assessment after the program**, save; then bin › **Remove** | "Step added"; row in the Post module; "Remove <name>?" then "Assessment removed" | P2 |
| TC-PRJ-068 | BR-PRJ-031 | Assessments done bar | Answer Yes | **Assessments are set**, **Reopen** | Done, then back to Not started / due note | P3 |
| TC-PRJ-069 | 5.18 | Client's trainer | Facilitators unanswered | **The client’s own trainer** | "Saved"; "Nothing to arrange" / "The client’s trainer delivers it."; step Not needed; list ticks "Facilitator assigned" | P2 |
| TC-PRJ-070 | 5.18 | Finder filters | BYLD, finder open | **Show busy** off/on; **Certified only** on | Busy rows hidden/shown (never tickable); uncertified hidden; counts line updates | P3 |
| TC-PRJ-071 | AC-PRJ-025 | Ask several | Finder | Tick 3, **Ask 3 by WhatsApp and email** | "Asked A, B and C"; "3 open"; step "Waiting on A"; Continue setup skips it | P1 |
| TC-PRJ-072 | 5.18 | Mark reply options | One request; journey with 1 live day, then 2 | **Mark reply** | "Can do some days" only with 2+ live days | P3 |
| TC-PRJ-073 | AC-PRJ-026 | Confirm releases others | 2 open, 1 needed | Said yes → **Confirm** | Other released; shown under "Show answered and released (1)" | P1 |
| TC-PRJ-074 | BR-PRJ-032 | Co-facilitator | One confirmed | Switch **Co-facilitator** on | Step not done; **Find a co-facilitator**; second confirmed labelled "Co-facilitator" | P3 |
| TC-PRJ-075 | 5.18 | Change facilitator | One confirmed | **Change** | "<First> released and thanked"; finder opens; list facilitator cleared | P2 |
| TC-PRJ-076 | 5.18 | Brief toasts | BYLD, none confirmed / one confirmed | Edit and **Save brief** | "Brief saved. It’s shared when someone accepts." / "Brief saved and shared with the facilitator" | P3 |
| TC-PRJ-077 | AC-PRJ-027 | Add participant validation | Email required on | Empty submit; duplicate email; 9-digit mobile | "Enter their name", "Enter their email"; "Already on the list"; "Enter a 10-digit number" | P1 |
| TC-PRJ-078 | 7.9 | Required switches | Email off, Mobile on | Add with mobile only; then no mobile | Accepted; "Enter their mobile number" | P2 |
| TC-PRJ-079 | AC-PRJ-028 | CSV row checks | Rows covering each check | Choose file | Statuses Ready, Missing name, Missing email, Email looks wrong, Missing mobile, Already on the list, Twice in the file | P1 |
| TC-PRJ-080 | 7.10 | CSV headings and quotes | Headings "Full name, Work email, Phone"; a quoted name with a comma | Import | Columns mapped; name keeps its comma | P3 |
| TC-PRJ-081 | AC-PRJ-029 | CSV file errors | — | .xlsx; headings only; no Name column | Three messages in turn | P2 |
| TC-PRJ-082 | 7.10 | Template download | Import modal | **Download template** | participants-template.csv with 6 headings and one sample row | P3 |
| TC-PRJ-083 | 5.19 | Add from client list | Client with participants | Tick 2, **Add 2** | "2 added from the client list"; they no longer appear in the modal | P2 |
| TC-PRJ-084 | AC-PRJ-030 | List complete | Seats 20 | Add 20; archive one; restore | Auto Done; archive reopens; restore completes again | P2 |
| TC-PRJ-085 | 5.19 | Search and show all | 10 participants | Type a department; clear; **Show all 10** | Filtered rows; 8 rows then all | P3 |
| TC-PRJ-086 | AC-PRJ-018 | Logistics locked view | Agreement waiting | Open Venue, Travel, Workbooks | "Locked" with the step's wording; **Go to the agreement** opens Agreement and approval | P2 |
| TC-PRJ-087 | BR-PRJ-029 | Venue not needed | Approved; remove every in-person session | Open Venue and room | "No venue to arrange"; step Not needed; list ticks "Venue / joining link" after the next workspace save | P3 |
| TC-PRJ-088 | AC-PRJ-031 | Venue from the client | Approved; main contact | Ask; **Nudge**; **Enter details**; save | Toasts; "Waiting on <first>"; "Venue saved and shared"; Done | P1 |
| TC-PRJ-089 | 7.11 | Venue field rules | Venue form | Pincode "12ab345678"; Room ready by picker | Pincode keeps digits only and stops at 6 ("123456"); times 06:00–12:00 in 15 min steps | P3 |
| TC-PRJ-090 | BR-PRJ-036 | Travel not needed reasons | Approved | All sessions virtual; client's trainer; local facilitator | The three "Nothing to book" reasons | P2 |
| TC-PRJ-091 | AC-PRJ-032 | Travel stages | Traveller | Send brief → Preferences received → Bookings received → Request changes → Bookings received → Approve and share | Stage line and status words follow; final "Shared with …" | P1 |
| TC-PRJ-092 | 7.12 | Brief fields | Stage Brief | Hotel needed off; Return on before Arrive by | Hotel fields hidden; dates accepted without a check (OQ-PRJ-020) | P3 |
| TC-PRJ-093 | AC-PRJ-033 | Workbooks count | 20 participants | Spares 80, then empty | 50 → total 70; empty → 0 → total 20 | P2 |
| TC-PRJ-094 | 5.22 | Workbooks flow | Approved | Yes → Request dispatch → Mark dispatched; then No → Change answer | Waiting on Priya Nair (Logistics); Done with tracking note; Not needed; question again | P2 |
| TC-PRJ-095 | 5.23 | Pause all emails | — | Switch on, off | "All emails paused" + note, faded list; "Emails resumed" | P3 |
| TC-PRJ-096 | 5.23 | Message rows follow the journey | Journey without virtual sessions | Open Invites | No "Joining link" row; dates relative to the journey | P3 |
| TC-PRJ-097 | 7.15 | Subject save | — | Clear subject and leave; then type a new one and leave | Old subject kept, no toast; "Subject saved" | P3 |
| TC-PRJ-098 | AC-PRJ-034 | Done bars | Invites; Feedback | Mark done, Reopen | Toasts; "Marked done"; state reverts | P2 |
| TC-PRJ-099 | AC-PRJ-035 | Certificate templates | Design not customised | Click each of the 8 template tiles; then **Preview certificate** | Each applies at once with "<name> template applied"; the chosen tile is tinted; the preview shows the last one with the sample participant | P3 |
| TC-PRJ-100 | 5.24 | Client rating scale | — | Client feedback on | "Client rating scale" appears (1 to 5 default) | P3 |
| TC-PRJ-101 | AC-PRJ-036 | Launch blocked | Steps open | Open Readiness check; click **Go** on an item | Disabled Launch; Go opens that step | P1 |
| TC-PRJ-102 | 5.27 | Client sign-off | Program basics sign-off Yes | **Send for sign-off**, **Mark signed off** | "Sent for sign-off"; "Waiting on <contact>"; "Client signed off the learning journey"; item count drops by 1 | P2 |
| TC-PRJ-103 | AC-PRJ-037 | Launch | All done | **Launch program** | "<program> is live"; "Launched"; participants read "Invited"; debrief step unlocked ("After the last session") | P1 |
| TC-PRJ-104 | 5.28 | Debrief before launch | Upcoming, not launched | Open Attendance and debrief | "Opens once the program is live" | P3 |
| TC-PRJ-105 | AC-PRJ-038 | Debrief and close | Delivered program, not closed | Empty save; one answer; Mark program completed | "Answer at least one question"; CRM toast; "Program completed"; "Program closed" | P1 |
| TC-PRJ-106 | 5.28 | Testimonials | Launched | Choose 2 images and 1 PDF | "2 files added to testimonials"; count shows | P3 |
| TC-PRJ-107 | BR-PRJ-041 | List follows the workspace | Upcoming program 0/4 ready | Confirm a facilitator, complete participants, save a venue; open the list | 3/4 ready; facilitator and participant count shown; Last updated unchanged | P2 |
| TC-PRJ-108 | BR-PRJ-042 | Nudge | Any waiting note | **Nudge** | "Reminder sent to <name>" / "By WhatsApp and email"; nothing else changes | P3 |
| TC-PRJ-109 | AC-PRJ-039 | Replace an approved agreement | Agreement approved by both | **Upload new version** → **Choose PDF** → a PDF; repeat with **Cancel** | Dialog text names the current version; after the upload v+1, approvals Waiting, step "Waiting for approval", Logistics locked again; Cancel changes nothing | P1 |
| TC-PRJ-110 | BR-PRJ-044 | Upload without confirmation | PO uploaded, approvals Waiting | **Upload new version** | File picker opens directly; no dialog | P2 |
| TC-PRJ-111 | AC-PRJ-040 | Earlier versions list | PO at v1 | Upload twice | "Earlier versions" lists v2 then v1 with name, size and "uploaded <date>"; each **View** opens its own file | P2 |
| TC-PRJ-112 | BR-PRJ-044 | File size format | — | Upload a 5,100,000-byte PDF; then a 300,000-byte PDF | "4.9 MB"; "293 KB" | P3 |
| TC-PRJ-113 | AC-PRJ-041 | Insert merge fields | Invites, **Edit** | Select a word, click **Start date**; **Save message** | The word is replaced by {Start date}; the cursor sits after it; preview shows a "Start date" chip; "Welcome email saved" | P2 |
| TC-PRJ-114 | AC-PRJ-042 | Empty message | Message box open | Clear, **Save message**; then type, **Save message** | "Write the message"; then saved and the error gone | P2 |
| TC-PRJ-115 | BR-PRJ-045 | Reset and Cancel | Message box open with the default text | Type a word; **Reset to default**; **Cancel**; **Edit**, **Save message** without changes | **Reset to default** appears only after typing and restores the text; Cancel drops edits; unchanged save shows no toast | P3 |
| TC-PRJ-116 | AC-PRJ-043 | Feedback step | Upcoming program | Open Communication › Feedback; change each setting; **The feedback form is set**; **Reopen** | Panel "After each live session" with five settings (rating scale only with Client feedback on); no "Printed on it"; "Feedback marked done"; Reopen reverts | P2 |
| TC-PRJ-117 | BR-PRJ-017 | Communication due dates and counts | Upcoming program | Open Communication; Overview | Three steps; Feedback due 5 days and Certificate due 3 days before the start; SETUP BY CHAPTER shows "N/3" for Communication; Setup done counts 14 steps | P2 |
| TC-PRJ-118 | AC-PRJ-044 | Switch after customising | Design saved from the designer | Click another tile → **Cancel**; again → **Switch template** | Cancel keeps the customised design; Switch applies the new template and drops "· customised" | P2 |
| TC-PRJ-119 | AC-PRJ-045 | Designer save | Designer open | Add a Heading, move it, **Save design** | "Certificate design saved"; tile "· customised" with the heading; reopening the designer shows it | P1 |
| TC-PRJ-120 | AC-PRJ-046 | Designer discard | Designer open | Move an element; **Cancel** → **Keep editing**; Esc (nothing selected) → **Discard**; reopen, **Cancel** with no changes | Dialog twice; saved design unchanged; the last Cancel closes at once | P2 |
| TC-PRJ-121 | AC-PRJ-047 | Designer image errors | Designer open | Upload design: 6 MB PNG; a PDF; Logo / image: a GIF | "Couldn’t use that image" with the 5 MB reason, then the type reason (twice); nothing changes | P2 |
| TC-PRJ-122 | BR-PRJ-047 | Designer keyboard | An element selected | → ; Shift + ↓ ; Ctrl + D ; Delete ; Ctrl + Z ; Ctrl + Y ; Esc ; type in the Text box and press Delete | X +1; Y +10; copy 18 px lower right and selected; copy removed; undo brings it back; redo removes it; Esc deselects; Delete while typing edits the text only | P2 |
| TC-PRJ-123 | BR-PRJ-047 | Centre snapping | Element selected | Drag its centre close to the page's centre; repeat holding Alt | Snaps with a pink guide line; with Alt no snap | P3 |
| TC-PRJ-124 | 5.26 | Uploaded design | Designer open | **Upload design** with a 1 MB JPG; × on it under "Your designs"; **Save design** | Becomes the background, elements stay; tile removed; background kept after saving; step grid has no tile for it | P3 |
| TC-PRJ-125 | BR-PRJ-048 | Signature upload | A signature selected | **Upload** a photo of a signature on white paper | The paper disappears, the ink is trimmed; "Signature added"; **Remove** clears it ("No signature yet") | P3 |
| TC-PRJ-126 | 7.17 | Font picker | A text element selected | Search "vibes"; then click › repeatedly from Italianno | "Great Vibes" offered with "Script"; › wraps from Italianno to Playfair Display; the page updates each time | P3 |
| TC-PRJ-127 | 5.26 | Sample data switch | Design with merge fields | Switch **Sample data** off, then on | Off: "{Participant name}" etc. as written; on: "Aditi Sharma" etc. | P3 |
| TC-PRJ-128 | 5.26 | Template inside the designer | Designer open, elements moved | Click another template; Ctrl + Z | "Template applied" / "Ctrl + Z brings your previous layout back."; undo restores the earlier layout | P3 |
| TC-PRJ-129 | 5.10 | Steps panel pinned | Medium screen or wider, a long step (e.g. Facilitators) | Scroll the step | The steps panel stays in view under the header, flat inside the left column (no floating card or shadow) | P3 |
| TC-PRJ-130 | 5.25 | Preview fits the screen | Window 1280 × 720 | **Preview certificate** | Whole certificate visible without scrolling; no footer; × closes it | P3 |

## 15. Open Questions and Gaps

| Question ID | Related Page/Feature | Missing or Unclear Requirement | Why It Matters | Recommended Clarification | Status |
|---|---|---|---|---|---|
| OQ-PRJ-001 | Workspace – due dates and key dates | Step due dates (BR-PRJ-017), the "due within 3 days" window and the Overview key dates (welcome emails −5, pre-work −3, practice lab at 40%, reflection at 75%, certificates +1) are assumed offsets in the demo; the "Reflection and action plan" key date (start + 75%) differs from the journey step of the same name (day after the end) | Due and overdue flags, the tab dots and Continue setup all depend on them | Confirm the real offsets per step (and whether they vary by program type), and derive key dates from the journey | Open |
| OQ-PRJ-002 | Projects vs Client details | Projects created in Projects do not appear on the client's Projects tab, its Overview count or the SPOC access matrix; archived projects stay there | Two views of the same projects disagree | Confirm that both pages show one set of projects and how archive affects the client page | Open |
| OQ-PRJ-003 | Add project – Copy an earlier program | The helper says sessions, content, assessments, facilitator and venue come across, but the created program starts empty: nothing is copied | The promise is not kept | Confirm exactly what is copied (and from which program) and implement it, or change the wording | Open |
| OQ-PRJ-004 | Program basics | **Save** is local only: the batch name and choices are not stored, the hero / drawer / list keep the old batch name, and the values reset when the step is reopened; program dates cannot be changed anywhere | Users believe their changes are saved | Confirm what Program basics saves, where it shows, and who may change program dates | Open |
| OQ-PRJ-005 | Placeholder steps | Resolved 2026-11-30: all ten steps that showed "<Step> is on its way" are built (5.16–5.26 at the time; 5.16–5.28 since v1.2, when Feedback and Certificate became separate steps), each with its rule for Done, Not needed and Waiting on. Follow-ups are tracked in OQ-PRJ-016 to OQ-PRJ-021 | — | — | Resolved |
| OQ-PRJ-006 | Add a program | "Add a program" (row menu) and "Add program" (drawer) show a coming-soon toast; a project can only ever have the program it was created with | Multi-batch projects cannot be built | Define adding, editing and removing programs within a project (cohort naming, dates, delivery) | Open |
| OQ-PRJ-007 | Archive | Archived projects disappear completely: no archived view, no restore, no rule on archiving live projects or projects with participants | Mistakes cannot be undone; history is lost | Define who may archive what, whether an archived list and restore exist, and what happens to the programs | Open |
| OQ-PRJ-008 | Project type | Coaching, ICF Program and Assessment Center can be chosen, but the helper says their setups are "coming soon"; the workspace is the same for every type; project type and program type can differ | Users may set up the wrong flow | Confirm how each type's setup differs and whether project type must match the program type | Open |
| OQ-PRJ-009 | CRM portal | The opportunity look-up and **Check for changes** are simulated (any 4 digits; IDs ending in 0 not found; the helper text "Demo: …" is shown to users); the opportunity format and what "won" means are not defined | A real CRM connection needs these rules | Define the opportunity ID format, which opportunities can be used (won, not already used), the fields brought in and how changes are synced | Open |
| OQ-PRJ-010 | Set-up measures | The list's set-up % (4 items) and Need action do not follow the workspace's 14 counted steps (13 before v1.2). Since v1.1 three of the four list ticks follow the workspace (facilitator, participants, venue — BR-PRJ-041), but "Content mapped" does not, and no workspace action changes Last updated | The list and the workspace can still disagree (for example content picked for every session but "Content mapped" unticked) | Define one readiness measure and which actions update Last updated | Open |
| OQ-PRJ-011 | Agreement approvals | Approvers are fixed (Neeraj Gupta, Finance; Kavita Rao, Audit); there is no approve / send back action in the application; PO file size, number and validity checks (for example validity against program dates) are not defined. Since v1.2 an approved agreement can be replaced by anyone after a confirmation, which restarts both approvals (and locks Logistics again); earlier versions are kept but cannot be removed, and the PO number and validity dates do not change with a new version | The approval flow cannot complete in the application; a late replacement can reopen work already under way | Define approvers per entity, the approval actions and where they happen, who may replace an approved agreement, and PO file and version rules | Open |
| OQ-PRJ-012 | Field rules | Contact mobile numbers are Indian only (+91); contact emails and names are not checked for duplicates; meeting links have no format check; "Delivered by" offers a fixed three sub-entities; the Remove step action and the contact / step forms close without confirmation | Data quality and accidental loss | Confirm international numbers, duplicate rules, link format, the source of delivery organisations, and confirmation rules | Open |
| OQ-PRJ-013 | Add project – wording and start date | The note "the program opens with every setup step listed — nothing is locked" does not match: the list opens (not the program) and Logistics steps are locked; "First day" says "When pre-work opens" but pre-work steps are scheduled before it; a first day of today makes the program Running at once | Misleading guidance | Confirm the wording, where Create should land, and whether the first day must be in the future | Open |
| OQ-PRJ-014 | Owner and access | The owner is always the creator and cannot be changed; the owner has no special rights; Roles & Access lists Export for Projects but there is no export | Accountability and permissions | Define ownership changes, owner rights and the export | Open |
| OQ-PRJ-015 | Modules source | Sessions and schedule uses the enabled entries of the Settings › Modules master, while Manage Content gives each program its own modules (BR-CNT-018) and PRD-PRG / PRD-CNT describe the master as unused; disabling a module hides its steps | The two module sources can disagree and content may not match | Decide which source the learning journey uses and what happens to steps in a disabled module | Open |
| OQ-PRJ-016 | Later steps – replies from other people | Facilitator replies (**Mark reply**), the client's venue details (**Enter details**), travel preferences and bookings (**Preferences received**, **Bookings received**), workbook dispatch (**Mark dispatched**), the client sign-off (**Mark signed off**) and the facilitator's debrief (**Add answers**) are all recorded by the Training Partner user, because the Facilitator, Client SPOC and Logistics sides do not exist yet; **Nudge**, "Ask …", "Send brief", "Request dispatch" and "Send for sign-off" send nothing although the toasts say "By WhatsApp and email" / "Request sent" | Users may believe messages went out; the flow needs other portals to be real | Confirm which portal answers each request, how replies arrive, and keep or remove the manual buttons once they do | Open |
| OQ-PRJ-017 | Later steps – sample data | Facilitator availability ("Likely free", "Partly free", "Busy", "No info yet"), its source line ("From their Google Calendar, synced N hours ago"…), "Certified", the live-day chips, the 48-hour hold, travel preferences, itinerary times and tickets (07:10 / 19:40), the workbook tracking number "BD 7712 3409 88", and attendance ("N of M attended") are generated sample values; attendance cannot be entered | Decisions are made on figures that are not real | Define the sources (calendar sync, trainer portal, LMS attendance, courier) and whether attendance can be entered or corrected | Open |
| OQ-PRJ-018 | Venue vs Sessions and schedule | Saving the venue does not clear "Venue pending" on the journey's in-person steps; there is one venue per program (asked for the first in-person session) even when sessions are on several days or in different places | The journey keeps showing a problem that is solved; multi-venue programs cannot be set up | Confirm whether the venue belongs to the program or to each in-person session, and link the two | Open |
| OQ-PRJ-019 | Readiness and launch | The client sign-off uses the original "Client signs off the learning journey" value (Program basics saves are local, OQ-PRJ-004); launching cannot be undone and does not send anything; a launched program stays "In setup" until its start date; recommendations (brief, assessments) never block | Launch rules and their effects are unclear | Confirm who may launch, whether launch can be withdrawn, what it triggers, and how sign-off is captured | Open |
| OQ-PRJ-020 | Later steps – field rules | Participants: Indian mobile numbers only; names and employee codes not checked for duplicates; participants cannot be edited or deleted, only archived; CSV only (no Excel) with no row or size limit; an optional mobile that is not 10 digits is dropped silently; the import toast reads "1 participants imported". Venue: pincode not checked for 6 digits, phone not checked. Travel: Return on is not checked against Arrive by and past dates are allowed. Spare copies limited to 50 | Data quality and wording | Confirm each limit and the wording | Open |
| OQ-PRJ-021 | Attendance and debrief | Closing does not require the debrief; testimonials keep only a count (files cannot be viewed or removed); "Send to CRM as leads" is simulated; the debrief panel is hidden when no facilitator is confirmed (client's trainer, no facilitator) | Leads and evidence may be lost | Confirm closing conditions, where testimonials are stored, and the CRM hand-off | Open |
| OQ-PRJ-022 | Certificate and designer | Designs (and uploaded backgrounds) belong to one program only: they cannot be reused for another program or kept as a Training Partner template library, and like all demo data they are lost on reload (SH-001). No certificate file (PDF) is produced or sent — only the on-screen preview exists; "Only after all sessions are complete" and the "Certificate" message are not connected to anything. The Upload design hint names PNG, JPG and WebP while SVG is also accepted; there is no check on the uploaded design's shape (A4 landscape) or resolution; **Save design** marks a design "customised" even without changes. Fonts come from Google Fonts (an outside service) | Certificates are the participants' proof of completion; brand teams will expect reusable designs and real files | Define where designs are kept (per program, per client, per Training Partner), how and when certificates are generated and delivered (format, numbering of Certificate IDs, signatures' approval), accepted upload formats and sizes, and whether fonts must be served from LearnNext | Open |
| OQ-PRJ-023 | Invites – Welcome email message | Only the welcome email can be edited (the other messages cannot); a {word} that is not one of the five merge fields is sent as typed with no warning; there is no length limit, formatting, test send or per-language version; nothing is actually sent (OQ-PRJ-016) | Participants could receive broken or unbranded text | Confirm which messages are editable, the merge-field list and its validation, limits, and a test-send option | Open |

## 16. PRD Completeness Checklist

- [x] Page purpose and objective: Complete
- [x] Pages and key actions: Complete
- [x] User roles and access: Complete (no role enforcement, SH-002)
- [x] Fields and forms: Complete for every setup step (including Add participant, CSV import, venue, travel brief, workbooks, debrief, the welcome email message and the certificate designer)
- [ ] Minimum and maximum constraints, where known: Incomplete (several limits exist in the forms only, see OQ-PRJ-012, OQ-PRJ-020)
- [ ] Validation and business rules: Incomplete (due-date offsets, copy behaviour and launch rules unconfirmed, see OQ-PRJ-001, OQ-PRJ-003, OQ-PRJ-019)
- [x] Success, error and empty messages: Complete
- [x] Search, filters, tables and listings: Complete
- [ ] Cross-module data links: Incomplete (client page not updated, module source unclear, venue not linked to the journey, replies recorded by hand, see OQ-PRJ-002, OQ-PRJ-015, OQ-PRJ-016, OQ-PRJ-018)
- [ ] Requirements for Add a program: Incomplete (see OQ-PRJ-006). Setup steps: Complete (OQ-PRJ-005 resolved)
- [ ] Real data behind the later steps: Incomplete (availability, attendance, itinerary and tracking are sample data, see OQ-PRJ-017; no certificate file is produced and designs are per program only, see OQ-PRJ-022)
- [x] Acceptance criteria and QA scenarios: Complete
