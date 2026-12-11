# Module Inventory

This inventory lists every module, page, tab and menu item found in the current build of LearnNext Portal (the Training Partner portal, the Super Admin portal, the placeholder Participant portal and the public Facilitator KYC form), along with the PRD that covers it.

**Status** uses the labels from the [PRD template](prd-template.md): Implemented, Partially Implemented, Not Implemented, Proposed, Requires Confirmation.

**Last updated:** 2026-12-10 (Projects: the Program workspace now has 16 steps — "Feedback and certificate" became two steps, Feedback and Certificate, and the Certificate step gained a full-screen certificate designer; Agreement and approval keeps earlier PO versions). 2026-11-30 (module 20 Participant portal (PRD-PTP) added; all 15 Program workspace steps are now built; the public Facilitator KYC form (`/kyc/:id`) added under Facilitators; signed-in portal pages now live under a role prefix — `/training-partner/…`, `/super-admin/…`, `/participant/…` — and the paths below are written without it). 2026-11-19 (modules 18 Settings: Bank masters (PRD-BNK) and 19 Projects (PRD-PRJ) added; Bank master and House bank master are Implemented; Projects removed from the not-built menu items; page inventory extended). 2026-11-06 (module 15 renamed "Settings: Users & Access"; Manage Users pages added; Settings masters re-grouped in the new order with "Users & Access" replacing "Others", 19 masters).

---

## 1. Modules with PRDs

| # | Module | Prefix | PRD | Implementation status |
|---|---|---|---|---|
| 1 | Authentication | AUTH | [authentication-prd.md](modules/authentication-prd.md) | Partially Implemented |
| 2 | App Shell and Navigation | SHELL | [app-shell-navigation-prd.md](modules/app-shell-navigation-prd.md) | Partially Implemented |
| 3 | Dashboard | DASH | [dashboard-prd.md](modules/dashboard-prd.md) | Implemented |
| 4 | My Profile | PROF | [profile-prd.md](modules/profile-prd.md) | Partially Implemented |
| 5 | All Clients (list, Add / Edit client) | CLI | [clients-prd.md](modules/clients-prd.md) | Implemented |
| 6 | Client Details | CLD | [client-detail-prd.md](modules/client-detail-prd.md) | Partially Implemented |
| 7 | Manage Content | CNT | [manage-content-prd.md](modules/manage-content-prd.md) | Partially Implemented |
| 8 | Facilitators | FAC | [facilitators-prd.md](modules/facilitators-prd.md) | Partially Implemented |
| 9 | Support Desk | SUP | [support-desk-prd.md](modules/support-desk-prd.md) | Partially Implemented |
| 10 | Settings Hub | SET | [settings-hub-prd.md](modules/settings-hub-prd.md) | Partially Implemented |
| 11 | Settings: Finance masters | FIN | [settings-finance-masters-prd.md](modules/settings-finance-masters-prd.md) | Implemented |
| 12 | Settings: Location masters | LOC | [settings-location-masters-prd.md](modules/settings-location-masters-prd.md) | Partially Implemented |
| 13 | Settings: Industry and job masters | PPL | [settings-industry-job-masters-prd.md](modules/settings-industry-job-masters-prd.md) | Partially Implemented |
| 14 | Settings: Program and Content masters | PRG | [settings-program-content-masters-prd.md](modules/settings-program-content-masters-prd.md) | Partially Implemented |
| 15 | Settings: Users & Access (Manage Users, Roles & Access, Menu Mapping & Access) | ACC | [settings-access-masters-prd.md](modules/settings-access-masters-prd.md) | Partially Implemented (user accounts are not used for sign-in; permissions are stored but not enforced) |
| 16 | System Pages | SYS | [system-pages-prd.md](modules/system-pages-prd.md) | Partially Implemented |
| 17 | Super Admin (Manage Clients, Client details, Add / Edit client) | SA | [super-admin-prd.md](modules/super-admin-prd.md) | Partially Implemented (works on demo data; the CRM fetching, portal access, email update and inactive-status settings are stored only) |
| 18 | Settings: Bank masters (Bank master, House bank master) | BNK | [settings-bank-masters-prd.md](modules/settings-bank-masters-prd.md) | Implemented (not yet used by any other page) |
| 19 | Projects (list, project drawer, Add project, Program workspace) | PRJ | [projects-prd.md](modules/projects-prd.md) | Partially Implemented ("Add a program" is coming soon; replies from facilitators, client contacts and Logistics are recorded by hand; some workspace values are sample data) |
| 20 | Participant portal (Dashboard, My Learnings, My Profile) | PTP | [participant-portal-prd.md](modules/participant-portal-prd.md) | Not Implemented (placeholder portal: both pages say "<page> is on its way"; My Profile works) |

The status column gives a summary only. The **Module implementation status** in each PRD's section 1 is authoritative.

---

## 2. Page inventory

**Addresses:** every signed-in portal page lives under its role's prefix — `/training-partner/…`, `/super-admin/…` or `/participant/…` (`/facilitator/…` and `/client-spoc/…` reserved). The paths below leave the prefix out: `/clients` is `/training-partner/clients` for a Training Partner and `/super-admin/clients` for a Super Admin. Public and system pages (`/login`, `/forgot-password`, `/reset-password`, `/reset-success`, `/choose-role`, `/coming-soon`, `/kyc/:id`, `/error`, `/maintenance`, `/session-expired`) have no prefix. Wrong or missing prefixes are corrected on load (SH-009).

| Module | Page / view | How it is reached | Type | Status |
|---|---|---|---|---|
| Authentication | Sign in | `/login`, or any protected page while signed out | Page | Implemented |
| Authentication | Forgot password | Link on Sign in | Page | Implemented |
| Authentication | Reset password | After the forgot-password step | Page | Implemented |
| Authentication | Reset success | After a successful reset | Page | Implemented |
| Authentication | Role picker ("Continue as") | After sign-in, for a login with several roles and no role remembered on the device; any portal page while no role is chosen | Page | Implemented |
| Authentication | Role coming soon ("The <role> space is on its way") | Choosing, or being signed in as, a role whose portal is not built (Facilitator, Client SPOC) | Page | Implemented (the portals themselves are Not Implemented) |
| Authentication | Switch role | User menu (logins with several roles) or the coming-soon screen → back to "Continue as" | Menu action | Implemented |
| Authentication | Log out confirmation | Header user menu | Dialog | Implemented |
| App Shell | Sidebar, header, breadcrumbs, user menu, theme toggle | Every Training Partner page | Layout | Implemented |
| App Shell | Super Admin shell (single menu item Manage Clients; no bell, Settings, Support card or Dev only section) | Every Super Admin page | Layout | Implemented |
| App Shell | Participant shell (Dashboard and My Learnings; no bell, Settings, Support card or Dev only section) | Every Participant page | Layout | Implemented |
| App Shell | Role-prefixed addresses and address correction | Every signed-in page | Behaviour | Implemented |
| App Shell | Global search (⌘K / Ctrl+K) | Header | Command palette | Implemented (finds pages and records: clients, projects, programs, facilitators, support tickets and Settings masters; for Super Admin, its pages and training partners) |
| App Shell | Notifications menu | Header bell | Popover | Implemented |
| App Shell | Help & Support drawer | Nothing opens it (OQ-SHELL-007) | Drawer | Not Implemented |
| App Shell | Support desk card | Sidebar footer | Card link | Implemented |
| App Shell | "Nothing here yet" placeholder | Menu items not yet built (see section 3) | Page | Implemented (placeholder) |
| Dashboard | Dashboard | `/dashboard`; the default page after sign-in | Page | Implemented |
| My Profile | My Profile | User menu → My Profile (`/profile`) | Page | Implemented |
| My Profile | Change cover, Change avatar, Change password | Buttons on My Profile | Modals | Implemented |
| All Clients | All Clients list (table / cards) | Sidebar → All Clients (`/clients`) | Page | Implemented |
| All Clients | Client filters | Filters button | Drawer | Implemented |
| All Clients | Add client (Company / Individual, multi-step) | Add client button (`/clients/new`) | Page | Implemented |
| All Clients | Edit client | Edit action (`/clients/:id/edit`) | Page | Implemented |
| Client Details | Client details: hero header | Click a client (`/clients/:id`) | Page | Implemented |
| Client Details | Overview tab | Client details | Tab | Implemented |
| Client Details | Projects tab (schedule / list) | Client details | Tab | Implemented |
| Client Details | Participants tab and learning-journey drawer | Client details | Tab, Drawer | Implemented |
| Client Details | SPOCs tab (access matrix / list), Add / Edit SPOC | Client details | Tab, Modal | Implemented |
| Client Details | Tax & Billing tab | Client details | Tab | Implemented |
| Client Details | Settings tab | Client details | Tab | Implemented |
| Client Details | Activity tab | Client details | Tab | Implemented |
| Projects | Projects list (table / cards, All / Live / Need action pills, search, program dot timeline, row menu) | Sidebar → Projects (`/projects`); a project link `/projects?q=<PRJ code>` opens it with its drawer | Page | Implemented |
| Projects | Filter projects | Projects → Filters | Drawer | Implemented |
| Projects | Project drawer (status, dates, owner, programs timeline) | Click a project row | Drawer | Implemented ("Add program" is coming soon) |
| Projects | Row menu: Add a program, Open client, Copy link, Archive (with confirmation) | "…" on a project row | Menu, Dialog | Partially Implemented ("Add a program" is coming soon) |
| Projects | Add project (4 steps: Opportunity → Project → How to start → Dates and name; CRM opportunity fetch) | Add project button (`/projects/new`) | Page | Implemented (the CRM look-up is simulated; copying an earlier batch copies nothing) |
| Projects | Program workspace: hero and section tabs | Click a program in the drawer (`/projects/<project>/programs/<program>`) | Page | Implemented |
| Projects | Program workspace: Overview tab | Program workspace | Tab | Implemented |
| Projects | Program workspace: Foundation tab (Program basics, Client contacts with Add / Edit contact, Agreement and approval) | Program workspace (`?tab=foundation`) | Tab, Modal | Implemented (Program basics saves on screen only) |
| Projects | Program workspace: Learning journey tab (Sessions and schedule with Add / Edit step, Content and kits, Assessments and check-ins) | Program workspace (`?tab=journey`) | Tab, Modal | Implemented |
| Projects | Program workspace: People tab (Facilitators — who delivers, requests, confirm, brief; Participants — Add participant, client list, CSV import with row checks and template) | Program workspace | Tab, Modal | Implemented (facilitator replies are recorded by hand; availability is sample data) |
| Projects | Program workspace: Logistics tab (Venue and room, Trainer travel and stay, Workbooks; locked until the agreement is approved) | Program workspace | Tab, Modal | Implemented (Logistics' replies are recorded by hand; itinerary and tracking are sample data) |
| Projects | Program workspace: Communication tab (Invites and reminders with an editable welcome email; Feedback; Certificate with 8 templates, uploaded designs and a preview) | Program workspace | Tab, Modal | Implemented (nothing is actually sent; no certificate file is produced) |
| Projects | Program workspace: Certificate designer (full screen: templates, uploaded designs, text, merge fields, signatures, images, seal, lines; undo / redo) | Communication › Certificate › **Open designer** | Overlay | Implemented (designs kept per program for the session; fonts from Google Fonts) |
| Projects | Program workspace: Go live tab (Readiness check, blockers, client sign-off, launch) and After delivery tab (Attendance and debrief, debrief answers, close program) | Program workspace | Tab, Modal | Implemented (attendance is sample data; launch and close send nothing) |
| Manage Content | Program list (table / cards), program history | Sidebar → Manage Content (`/content`) | Page, Drawer | Implemented |
| Manage Content | Add / Edit program | Manage Content | Modal | Implemented |
| Manage Content | Program content: Upload content and Permissions tabs | `/content/:id` | Page | Implemented |
| Facilitators | Facilitators list by status; Send KYC | Sidebar → Facilitators (`/facilitators`) | Page, Modal | Implemented |
| Facilitators | Verify KYC | Approval pending row (`/facilitators/:id/verify`) | Page | Implemented |
| Facilitators | Payment setup (set up, view with revision history, revise; sent to the facilitator for approval) | Payment setup pending row | Modal | Implemented |
| Facilitators | Facilitator details (Overview, Personal & address, Tax & bank, Qualifications, Experience, Partner firm) | Active row (`/facilitators/:id`) | Page | Implemented |
| Facilitators | Facilitator KYC form (public, no sign-in): "Split welcome" page, then 9 steps (10 for a partner, which adds Firm) with a stepper, Review & send, and notice screens (invalid link, already sent, approved) | The KYC link sent to the facilitator (`/kyc/:id`, no prefix, outside the app shell) | Page | Implemented (the portal offers no way to open or copy the link, OQ-FAC-021) |
| Facilitators | Portfolio (one-page website, Download PDF) | Facilitator details → View portfolio (`/facilitators/:id/portfolio`, new tab, no app shell) | Page | Implemented (feedback quotes are sample content) |
| Support Desk | Ticket list, ticket chat, ticket details | Sidebar support card (`/support`) | Page, Drawer, Modal | Implemented |
| Settings Hub | All masters (groups, filter, pins, recents) | Sidebar → Settings (`/settings`) | Page | Implemented |
| Settings masters | Each master | `/settings/<master>` | Page | See section 4 |
| Settings: Users & Access | Manage Users list (table / cards, status pills, search) | Settings → Users & Access → Manage Users (`/settings/manage-users`) | Page | Implemented (accounts are not used for sign-in) |
| Settings: Users & Access | Filter users | Manage Users → Filters | Drawer | Implemented |
| Settings: Users & Access | Add / Edit user (3 steps: Personal → Address → Login & role) | Manage Users → Add user, a row or its pencil | Modal | Implemented |
| Settings: Users & Access | Change password | Manage Users → key icon on a row or card | Modal | Implemented (the password is not stored in the demo) |
| Settings: Bank masters | Bank master list (table / cards, All / Enabled / Disabled pills, search, Filters) | Settings → Banks → Bank master (`/settings/bank-master`) | Page, Drawer | Implemented |
| Settings: Bank masters | Add / Edit bank, Delete bank | Bank master → Add bank, a row, or its icons | Modal, Dialog | Implemented |
| Settings: Bank masters | House bank master list (table / cards, All / Primary / Secondary pills, search, Filters, cheque View) | Settings → Banks → House bank master (`/settings/house-bank-master`) | Page, Drawer, Modal | Implemented |
| Settings: Bank masters | Add / Edit house bank account, Delete account | House bank master → Add account, a row, or its icons | Modal, Dialog | Implemented |
| System Pages | Not found (404) | Any unknown address | Full-screen page | Implemented |
| System Pages | Page crash | An unexpected error while showing a page | Full-screen page | Implemented |
| System Pages | Server error (500) | `/error` | Full-screen page | Implemented |
| System Pages | Service unavailable (503) | `/maintenance` | Full-screen page | Implemented |
| System Pages | Offline | Device goes offline | Full-screen page | Implemented |
| System Pages | Session expired | `/session-expired` | Full-screen page | Implemented |
| System Pages | System pages gallery (development only; Training Partner portal only) | Sidebar "Dev only" → System pages (`/ui-preview`); each card opens a live preview of the page in a new tab, with no preview marker | Page | Implemented |
| Super Admin | Manage Clients list of training partners (table / cards, status pills, search) | Choose Super Admin in "Continue as" (`/clients`); the Super Admin's only menu item and home | Page | Implemented |
| Super Admin | Client details: hero header | Click a training partner (`/clients/:id`) | Page | Implemented |
| Super Admin | Overview tab | Client details | Tab | Implemented |
| Super Admin | Sub clients tab (view only) | Client details (`?tab=sub-clients`) | Tab | Implemented |
| Super Admin | Tax & Billing tab (view only) | Client details (`?tab=billing`) | Tab | Implemented |
| Super Admin | Settings & Configuration tab (status, CRM fetching, portal access, email updates) | Client details (`?tab=settings`) | Tab | Partially Implemented (settings are stored but have no effect) |
| Super Admin | Activity History tab | Client details (`?tab=activity`) | Tab | Implemented |
| Super Admin | Add client (3-step wizard: Details → Addresses → Billing; no CRM look-up) | Add client button (`/clients/new`) | Page | Implemented |
| Super Admin | Edit client (same 3 steps, any step can be opened) | Edit action or Client details → Edit (`/clients/:id/edit`) | Page | Implemented |
| Super Admin | Client not found | An unknown details or edit address under `/clients` | Page card | Implemented |
| Super Admin | My Profile | User menu → My Profile (`/profile`) | Page | Implemented (as PRD-PROF) |
| Participant portal | Dashboard ("Nothing here yet" — "Dashboard is on its way.") | Choose Participant in "Continue as" (`/dashboard`); the Participant's home | Page | Not Implemented (placeholder) |
| Participant portal | My Learnings ("Nothing here yet" — "My Learnings is on its way.") | Sidebar → My Learnings (`/my-learnings`) | Page | Not Implemented (placeholder) |
| Participant portal | My Profile | User menu → My Profile (`/profile`) | Page | Implemented (as PRD-PROF) |

The Super Admin portal uses the same page paths as the Training Partner's client pages (`/clients…`) under its own prefix (`/super-admin/clients…`); which pages appear depends on the role chosen in "Continue as". For a Super Admin, any address outside `/clients…` and `/profile` opens Manage Clients (BR-SA-002). For a Participant, any address outside `/dashboard`, `/my-learnings` and `/profile` opens its Dashboard (BR-PTP-002).

---

## 3. Menu items not yet built

These items appear in the Training Partner sidebar but open the "Nothing here yet" placeholder. They are listed for completeness. No PRD is written for them, because no functional behaviour exists to document. Their requirements are recorded as open questions (`OQ-GEN-001` in [open-questions.md](open-questions.md)).

| Menu item | Location | Status |
|---|---|---|
| Finance → All Invoices | Sidebar submenu | Not Implemented |
| Finance → Credit Note | Sidebar submenu | Not Implemented |
| Finance → Debit Note | Sidebar submenu | Not Implemented |
| Finance → E-Invoice | Sidebar submenu | Not Implemented |
| Finance → Trainer Invoice | Sidebar submenu | Not Implemented |
| Finance → Invoice Approvals | Sidebar submenu | Not Implemented |
| Assessments | Sidebar | Not Implemented |
| Polls & Surveys | Sidebar | Not Implemented |
| Reports | Sidebar | Not Implemented |

---

## 4. Settings masters

The Settings page lists 19 masters in 7 groups, in this order.

| Group | Master | Status | PRD |
|---|---|---|---|
| Users & Access | Manage Users | Partially Implemented (accounts are not used for sign-in; passwords are not stored) | [settings-access-masters-prd.md](modules/settings-access-masters-prd.md) |
| Users & Access | Roles & Access | Partially Implemented | [settings-access-masters-prd.md](modules/settings-access-masters-prd.md) |
| Users & Access | Menu Mapping & Access | Partially Implemented | [settings-access-masters-prd.md](modules/settings-access-masters-prd.md) |
| Program & Content | Program Category | Implemented | [settings-program-content-masters-prd.md](modules/settings-program-content-masters-prd.md) |
| Program & Content | Modules | Implemented | [settings-program-content-masters-prd.md](modules/settings-program-content-masters-prd.md) |
| Finance | Entity | Implemented | [settings-finance-masters-prd.md](modules/settings-finance-masters-prd.md) |
| Finance | Sub-entity | Implemented | [settings-finance-masters-prd.md](modules/settings-finance-masters-prd.md) |
| Finance | SAP BP | Implemented | [settings-finance-masters-prd.md](modules/settings-finance-masters-prd.md) |
| Finance | Expense head | Implemented | [settings-finance-masters-prd.md](modules/settings-finance-masters-prd.md) |
| Banks | Bank master | Implemented | [settings-bank-masters-prd.md](modules/settings-bank-masters-prd.md) |
| Banks | House bank master | Implemented | [settings-bank-masters-prd.md](modules/settings-bank-masters-prd.md) |
| Industry & job | Department | Implemented | [settings-industry-job-masters-prd.md](modules/settings-industry-job-masters-prd.md) |
| Industry & job | Designation | Implemented | [settings-industry-job-masters-prd.md](modules/settings-industry-job-masters-prd.md) |
| Industry & job | Role | Implemented | [settings-industry-job-masters-prd.md](modules/settings-industry-job-masters-prd.md) |
| Industry & job | Industry type | Implemented | [settings-industry-job-masters-prd.md](modules/settings-industry-job-masters-prd.md) |
| Location | Country | Implemented (read-only, CRM-synced) | [settings-location-masters-prd.md](modules/settings-location-masters-prd.md) |
| Location | State | Implemented (read-only, CRM-synced) | [settings-location-masters-prd.md](modules/settings-location-masters-prd.md) |
| Location | City | Implemented (read-only, CRM-synced) | [settings-location-masters-prd.md](modules/settings-location-masters-prd.md) |
| Alert messages | Alert message templates | Not Implemented ("is on the way" placeholder) | [settings-hub-prd.md](modules/settings-hub-prd.md) |

---

## 5. User roles

LearnNext Portal is one application with a portal per role (SH-002). One login (email and password) can hold several roles: after sign-in it chooses one on "Continue as", or uses the role remembered on the device, and can change it with **Switch role** in the user menu ([authentication-prd.md](modules/authentication-prd.md)). The demo login holds Training Partner, Super Admin, Facilitator and Participant. Each portal's pages live under the role's address prefix (SH-009).

| Role | Description | Source |
|---|---|---|
| Training Partner | Runs clients, programs, facilitators, support and settings. Can open every Training Partner page and perform every action; the portal does not hide or block anything by staff role. Most module PRDs describe this portal. | Implemented (SH-002) |
| Super Admin | Manages LearnNext's own customers, the training partners, in a reduced portal: Manage Clients (list, details, add, edit) and My Profile only. Any other address opens Manage Clients. | Partially Implemented ([PRD-SA](modules/super-admin-prd.md)) |
| Participant | A placeholder portal: Dashboard and My Learnings (both empty "on its way" pages) and My Profile. Any other address opens its Dashboard. | Not Implemented — placeholder ([PRD-PTP](modules/participant-portal-prd.md)) |
| Facilitator, Client SPOC | Portal roles that are defined but not built. In the role picker they show "Coming soon"; a login in one of these roles sees only the "on its way" screen. A facilitator can still fill in the public KYC form from their link without signing in ([PRD-FAC](modules/facilitators-prd.md)). | Not Implemented (OQ-AUTH-018) |
| Permission roles defined in Roles & Access (demo: Super Admin, Training Partner, Finance Manager, Program Manager, Support Executive) | Each role has a page × action permission matrix. The matrix is stored but not yet enforced, and no user is linked to these roles. They are separate from the portal roles above: continuing as Super Admin does not use the "Super Admin" row of this master. | Partially Implemented (OQ-GEN-002) |
| User accounts in Manage Users (demo: 18) | Logins kept in Settings → Users & Access → Manage Users, each with a Role from the Industry & job Role master, an Application, an optional Parent user and Admin rights. They are records only: sign-in does not use them, Admin rights and Inactive have no effect, and they are not linked to SPOCs, facilitators or participants. | Partially Implemented (OQ-ACC-018 to OQ-ACC-025) |
| Facilitators, client SPOCs and participants as records | In the Training Partner portal they are records that the Training Partner manages. They cannot sign in to their own portals yet. | Implemented |
