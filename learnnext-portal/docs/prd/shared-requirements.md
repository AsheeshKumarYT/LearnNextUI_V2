# Shared Requirements

These are the behaviours that apply across the whole LearnNext Portal application. Module PRDs refer to them by ID (`SH-NNN`) rather than repeating them. Where a module behaves differently from a shared requirement, its PRD says so explicitly. The module's behaviour takes precedence.

Statuses use the labels defined in the [PRD template](prd-template.md).

**Last updated:** 2026-12-10 — SH-006: confirmation dialogs can carry their own icon; the Log out confirmation is now danger-toned (red **Log out** button, log-out icon). SH-010: switch alignment with one-line labels and with descriptions; the bottom tab bar breakpoint corrected to 640 px (it said 768 px). SH-005: toasts on 640–767 px screens now sit at the normal bottom-right spacing (the leftover tab-bar gap was fixed in code, OQ-SHELL-017 resolved). 2026-11-30 — SH-009 adds role-prefixed addresses (`/training-partner/…`, `/super-admin/…`, `/participant/…`); SH-002 and SH-003 add the Participant portal; SH-010 adds the corner (radius) rule. 2026-11-05 — SH-002 and SH-003 describe roles (one login, several roles; role picker; Training Partner and Super Admin portals; page limits per role); SH-005 describes the current toast design, position and "after the next page loads" timing; SH-001 lists the remembered role choice; the portal role formerly called "Admin" is now "Training Partner".

---

## SH-001: Demo data and persistence (current build)

| Item | Requirement | Status |
|---|---|---|
| Data source | The current build runs on built-in demo data. Every list, form and dashboard shows demo records. | Implemented |
| Persistence | Records you create, edit or delete stay changed while the browser tab is open. Reloading the page restores the original demo data. | Implemented |
| Preferences that survive a reload | The following are remembered in the browser: the signed-in session and its chosen role (when "Keep me signed in" is ticked; otherwise for the tab only), the role choice when "Remember my choice on this device" is ticked (per login, also after signing out), the theme (light/dark), whether the sidebar is collapsed, profile details, the Settings pins and recently opened masters, and some view choices (client Projects view, client SPOCs view, Manage Content view). | Implemented |
| Simulated response time | Saves and loads take a short, realistic moment. During that time, loading indicators and disabled buttons apply (SH-007). | Implemented |
| QA note | Tests that rely on a created record must run in the same tab without reloading. | Implemented |
| Production behaviour | Once a real back end is connected, data should persist across sessions and users. | Requires Confirmation |

## SH-002: Who uses the application

LearnNext Portal is one application for every role on the LearnNext learning platform. Each role has its own portal (menu, pages and shell) inside it.

| Item | Requirement | Status |
|---|---|---|
| Roles | **Training Partner** — runs clients, programs, facilitators, support and settings (most module PRDs describe this portal; its users are called *Training Partners*). **Super Admin** — manages the platform's clients (training partners) in its own reduced portal ([PRD-SA](modules/super-admin-prd.md)). **Participant** — a placeholder portal (Dashboard and My Learnings, both empty "on its way" pages, plus My Profile; see [participant-portal-prd.md](modules/participant-portal-prd.md)). **Facilitator** and **Client SPOC** — defined, but their portals are not built ("coming soon"); a facilitator can, however, fill in the public KYC form from their link without signing in ([facilitators-prd.md](modules/facilitators-prd.md)). | Partially Implemented |
| Several roles per login | One email and password can hold several roles (the demo account: Training Partner, Super Admin, Facilitator, Participant). After sign-in such a login chooses a role on "Continue as" (or uses the choice remembered on the device) and can change it later with **Switch role** in the user menu ([authentication-prd.md](modules/authentication-prd.md)). | Implemented |
| Pages per role | Training Partner: every Training Partner page. Super Admin: Manage Clients pages and My Profile only; any other address opens Manage Clients. Participant: Dashboard, My Learnings and My Profile only; any other address opens its Dashboard. Coming-soon roles: only the "on its way" screen. | Implemented |
| Within the Training Partner portal | Every Training Partner page and action is available to every Training Partner; the portal does **not** hide or block pages or actions by internal staff role. | Implemented |
| Roles & Access master | The **Roles & Access** master ([settings-access-masters-prd.md](modules/settings-access-masters-prd.md)) lets a Training Partner define what each staff role may see and do. Those permissions are stored but **not yet enforced** anywhere in the application. They are separate from the portal roles above. | Partially Implemented |
| Records | In the Training Partner portal, facilitators, client SPOCs and participants appear as *records*; they cannot sign in to their own portals yet. | Implemented |

## SH-003: Sign-in requirement

| Rule | Behaviour | Status |
|---|---|---|
| Protected pages | Every portal page requires a signed-in session. Opening one while signed out redirects to **Sign in** (`/login`); the page is remembered and opened after sign-in when the chosen role may open it. | Implemented |
| Role required | A login with several roles must choose one ("Continue as") before any portal page opens; until then portal pages redirect to the role picker. A login with one role, or with a role remembered on the device, skips the picker. | Implemented |
| Role limits | A page the chosen role may not open redirects to that role's home (Super Admin → Manage Clients). A role whose portal is not built sees the "on its way" screen. | Implemented |
| Landing | Training Partner: the requested page, otherwise the Dashboard. Super Admin: Manage Clients (for a remembered Super Admin choice see OQ-AUTH-016). Participant: its Dashboard. Every landing address carries the role's prefix (SH-009). After **Switch role**: always the chosen role's home. | Implemented |
| Signed-in user on auth pages | A signed-in user who opens Sign in, Forgot password, Reset password or Reset success is sent into the application instead (the role picker if no role is chosen yet). | Implemented |
| Session expiry | A dedicated "Session expired" page exists. Automatic expiry and the timeout length are not defined. | Requires Confirmation |

See [authentication-prd.md](modules/authentication-prd.md).

## SH-004: Form validation timing

This is the standard behaviour for forms. Module PRDs note any form that differs.

| Situation | Behaviour | Status |
|---|---|---|
| Required field left empty | No error appears while the user tabs through the form. "Required" errors appear for every empty required field when the user clicks the form's primary action (Save, Add, Continue, Sign in). | Implemented |
| Typed value is invalid (format, duplicate, length) | The error appears when the user leaves a field they have typed in (on blur), and again on submit. | Implemented |
| Correcting a field | The error clears as soon as the value becomes valid. | Implemented |
| Submit with errors | Nothing is saved. The form stays open with the errors shown. | Implemented |
| Leading and trailing spaces | Spaces-only input counts as empty. Most text inputs are trimmed when saved. Module PRDs state which fields this was verified for. | Implemented |

**Known deviations.** The client form's text fields, the SPOC form, the program form and the finance masters show "required" errors as soon as a visited field is left empty. Which behaviour is intended is open as OQ-GEN-005 in [open-questions.md](open-questions.md).

**Default messages.** Fields that use the standard validation rules show these messages unless the module PRD lists a custom one:

| Rule | Default message |
|---|---|
| Required | "This field is required" |
| Email format | "Enter a valid email address" (requires text, an `@`, a domain, a dot and at least 2 characters after the dot, with no spaces) |
| Minimum length | "Must be at least N characters" |
| Maximum length | "Must be N characters or fewer" |
| Matching fields | "Values do not match" |
| Phone | "Enter a valid phone number" (starts with `+` or a digit, then at least 6 more digits, spaces, brackets, dots or dashes) |

## SH-005: Toast notifications

| Item | Behaviour | Status |
|---|---|---|
| Purpose | Short confirmation or error messages after an action ("Client saved", "Couldn't save…"). | Implemented |
| Types | Success, error, warning, info and neutral, each with its own icon and soft colour: success a green tick, error a red cross, warning an amber triangle, info a blue "i", neutral a grey bell. | Implemented |
| Look | A white card (dark card in the dark theme) with a thin border, rounded corners and a soft shadow: the variant's icon in a small soft-coloured tile on the left, a bold title, an optional one- or two-line description, an optional action link, and a close (×) button ("Dismiss notification") on the right. Same design on phones and desktop. | Implemented |
| Motion | The toast rises in with a soft bounce (on phones it drops in from the top) and its icon tile pops in. On closing it fades and slides away (off to the right on larger screens, upwards on phones). | Implemented |
| Duration and time line | Each toast closes automatically after **4 seconds** unless the module sets otherwise. A thin line in the variant's colour along the bottom of the card drains from full to empty over that time. A toast set to stay (for example "New version available") has no line and stays until closed or acted on. | Implemented |
| Pause | Pointing at a toast, or moving keyboard focus into it, pauses both the timer and the line; moving away carries on from where it stopped. | Implemented |
| Closing | The × button closes the toast at once. Choosing the action link runs the action and closes the toast. | Implemented |
| Stacking | At most **4** toasts are visible. A new one pushes out the oldest. | Implemented |
| Actions | Some toasts carry an action link (for example "Undo", "View" or "Reload"). Module PRDs list them. | Implemented |
| Position | Desktop and tablets: stacked in the bottom-right corner. From 640 px up (no tab bar there) it sits at the normal bottom-right spacing. Phones (below 640 px): at the top, centred, just under the header — so a toast never lands on the tab bar, an open bottom sheet or bottom buttons; on pages without the portal header (Sign in, the role picker, the full-screen system pages) at the top edge. | Implemented |
| After the next page loads | A toast sent just before moving to another page waits until that page has finished loading (no skeletons or loading indicators left), then appears a moment later — never over a loading screen. If the page takes longer, it appears anyway after about 6 seconds. Used for "Welcome back, <first name>" (after sign-in or choosing a role), "You have been signed out" (once Sign in is showing), "Client added" and "Changes saved" (client form), and "KYC approved" / "Sent back for changes" (Verify KYC). | Implemented |
| Accessibility | Error toasts are announced to screen readers straight away; other toasts are announced politely. For users who prefer reduced motion the bounce, pop and slide are not animated. | Implemented |

## SH-006: Dialogs, modals and drawers

| Item | Behaviour | Status |
|---|---|---|
| Closing | Modals and drawers close with the close (×) button, the **Esc** key, or a click on the dimmed backdrop, unless the module PRD says otherwise. | Implemented |
| While saving | A confirmation dialog cannot be dismissed while its action is in progress, and its buttons are disabled. | Implemented |
| Focus | Keyboard focus stays inside the open dialog. In confirmation dialogs, focus starts on **Cancel**. | Implemented |
| Destructive confirmation | Delete-type actions ask for confirmation in a dialog with **Cancel** and a red confirm button that names the action ("Delete", "Remove"). | Implemented |
| Confirmation look and icon | A confirmation dialog shows a round icon tile beside its title and text. Danger-toned dialogs: a red tile (warning triangle by default) and a red confirm button. Info-toned dialogs: a blue tile ("i" by default) and a blue confirm button. A dialog may use its own icon instead of the default (added 2026-12-10) — for example the **Log out** confirmation ("Log out of LearnNext?") is danger-toned with a log-out icon and a red **Log out** button (it was blue / info before). | Implemented |
| Phones | Modals and confirmation dialogs open as bottom sheets on small screens. | Implemented |
| Unsaved changes | Four pages (Add client, Edit client, Program content, Verify KYC) ask whether to discard changes when the user leaves through the sidebar, breadcrumbs, search, the phone tab bar and "More" sheet, or the user menu (My Profile, Settings, Switch role). Browser Back, page reload, Log out and the expanded Support desk card are not intercepted (OQ-GEN-006). | Partially Implemented |
| Known deviation: backdrop | Many form modals (SPOC, program, element, menu, finance masters, Change password) do not close on a backdrop click (OQ-GEN-007). Module PRDs state the behaviour of each dialog. | Requires Confirmation |

## SH-007: Loading, empty and error states

| State | Behaviour | Status |
|---|---|---|
| Loading a page or list | Skeleton placeholders appear in the shape of the content. | Implemented |
| Saving | The primary button shows a spinner and is disabled until the save finishes, which prevents double submission. | Implemented |
| Empty list | A message explains that there are no records yet and, where relevant, offers the add action. | Implemented |
| No search or filter results | A "no results" message appears, with a way to clear the search or filters. | Implemented |
| Load failure | An error state with a retry option. With demo data, load failures do not normally occur. | Implemented |
| Module variations | The Support desk loads instantly: it has no skeletons, spinners or error state (OQ-SUP-015). Read-only lists, such as the location masters, have no add action in their empty state. | Implemented |

## SH-008: List pages (toolbar, search, filters, pagination)

All list pages follow the **All Clients** pattern.

| Element | Behaviour | Status |
|---|---|---|
| Summary pills | Counts by status or category. Clicking a pill filters the list to it. Not shown on phones (SH-013); the filter drawer's Status filter covers them. | Implemented |
| Search | Filters rows as the user types. It matches visible text such as names and codes; each module lists the fields searched. The search box narrows to an icon in medium-width layouts. | Implemented |
| Filters | Lists with a **Filters** button open a filter drawer. The button shows the number of filters applied. | Implemented |
| Result line | While searching or filtering, a line shows "**N** of **Total** \<records>" with a removable chip per filter and a **Clear all** link. | Implemented |
| Pagination | 10 rows per page by default. Page-size choices default to 10, 20 or 50 rows (some lists also offer "All rows"). On phones the pager collapses to "‹ 2 / 9 ›". | Implemented |
| Sorting | Clicking a sortable column header sorts ascending, then descending. On some lists a third click clears the sort. Default sort order is set per module. | Implemented |
| Module variations | Some lists differ from this pattern. Card views have a fixed page size, Menu Mapping shows 50 rows by default, some pills are counts only, and Support desk pill counts follow the current search. Each module PRD documents its own list. | Implemented |
| Phones | Tables either scroll sideways, hide lower-priority columns, or switch to cards. | Implemented |
| Cards | Every card view uses one card build: picture or logo, name, one sub-line and a status / category pill, a quiet action top-right, then facts under a dashed line. Hovering a clickable card firms its edge and adds a soft shadow; the card does not lift or move. | Implemented |

## SH-009: Navigation and page titles

- The header breadcrumb shows the page name. Portal pages have no separate title block. Page names follow the chosen role's portal (for example the Super Admin's "Manage Clients").
- Each page sets the browser tab title.
- Menu items for pages that are not built yet open a "Nothing here yet" placeholder (see [app-shell-navigation-prd.md](modules/app-shell-navigation-prd.md)).
- **Addresses (added 2026-11-30):** every signed-in portal page's address starts with its portal: `/training-partner/…` (for example `/training-partner/clients`), `/super-admin/…` (`/super-admin/clients`) and `/participant/…` (`/participant/my-learnings`). `/facilitator/…` and `/client-spoc/…` are reserved for those portals. Public and system pages keep plain addresses: `/login`, `/forgot-password`, `/reset-password`, `/reset-success`, `/choose-role`, `/coming-soon`, `/kyc/:id`, `/error`, `/maintenance`, `/session-expired`. An address that arrives with no prefix, a wrong or stale prefix, or another portal's prefix (typed, bookmarked, an old link) is corrected in place on load to the signed-in role's prefix. Switching role moves to the new role's prefix; signing out drops it. Copied links (for example **Copy link** on a project) include the prefix. In the module PRDs, page paths are written without the prefix (`/clients` means `/training-partner/clients` for a Training Partner).

## SH-010: Theme and responsive layout

| Item | Behaviour | Status |
|---|---|---|
| Theme | Light, Dark and System (follows the device setting; the default). The choice is remembered (SH-001). The full-screen system pages are always dark (OQ-SYS-010). | Implemented |
| Supported widths | 320 px phones up to wide desktops. The page never scrolls sideways. | Implemented |
| Sidebar | Below 640 px (phones): a bottom tab bar (Home, Clients, Facilitators, Content, More) with the full menu in a bottom sheet opened by **More**. From 640 px to 1023 px an icon rail whose edge handle opens the full sidebar over the page; from 1024 px the full sidebar (see [app-shell-navigation-prd.md](modules/app-shell-navigation-prd.md) 5.14). Corrected 2026-12-10: this row said 768 px. | Implemented |
| Installable app | The application can be installed to a phone's home screen (and on desktop Chrome / Edge), opens full screen, starts instantly and loads offline; new versions apply when the user taps **Reload** (see [app-shell-navigation-prd.md](modules/app-shell-navigation-prd.md) 5.15). | Implemented |
| Corners | One app-wide corner scale (2026-11-30, slightly squarer than before): buttons and form controls 6 px; cards, popovers and menus 10 px; pills and avatars stay fully round. | Implemented |
| Switches | An on/off switch with a visible label sits at the right of its label. With a one-line label (no description) the switch is vertically centred on the label; with a description under the label, the switch lines up with the label's first line (added 2026-12-10). A switch without a visible label still has an accessible name. | Implemented |
| Keyboard | Every control is reachable by keyboard and shows a visible focus ring, which is never cut off by the edge of its panel (including search and filter fields on phones). Icon-only buttons have a tooltip and an accessible label. | Implemented |

## SH-011: Names and duplicates in masters

The Settings masters and similar lists share these rules. Each module PRD confirms the exact rule per field.

- Names are compared without regard to case or surrounding spaces. "Delhi" and " delhi " count as the same name.
- A duplicate name is rejected with an inline error on the field.
- Exact maximum lengths are generally **not** defined in the application. Module PRDs mark them `Requires Confirmation`.

## SH-012: Dates, numbers and currency

| Item | Format | Status |
|---|---|---|
| Dates | Day, short month and year (for example "12 Mar 2026"). | Implemented |
| Relative times | Recent activity uses relative times (for example "2h ago"). | Implemented |
| Currency | Indian Rupees (₹) with Indian digit grouping and no decimals (for example ₹1,80,000). Compact figures use lakhs and crores (for example "₹62.9 L", "₹1.67 Cr"). | Implemented |
| Missing values | Shown as "—". | Implemented |
| Timezone | No timezone handling is defined. | Requires Confirmation |

## SH-013: Phone layout (added 2026-11-03)

Phone-only presentation rules (below 640 px unless stated). Desktop and tablet layouts are unchanged. The aim is calm, uncongested pages: no boxes inside boxes, everything aligned to the 12 px page edge.

| Item | Behaviour | Status |
|---|---|---|
| Page padding | 12 px at the sides, about 14 px above the content. | Implemented |
| Outer panels | On **list pages** and the client list tabs (Projects, Participants, SPOCs) the big outer panel drops its frame (border, shadow, tint) so items sit directly on the page; each item stays its own card. **Detail pages keep their cards** (Overview, Tax & Billing, Settings tab, Profile…), and coloured boxes inside them (upload lanes, Lower TDS facts) are never flattened. | Implemented |
| Card spacing | 12 px between stacked cards on every page (instead of 20–24 px). In every card list (All Clients, Facilitators, Manage Content, Support desk, Settings masters, client tabs) the cards sit 12 px apart and line up with the search box at the 12 px page edge. | Implemented |
| Lists | Tables become one card per row, in the table's default sort order, and the whole card opens the record where the row would. View switches (table / cards, timeline / list, matrix / list, table / board) are hidden below 768 px and the card or list view is always used. Repeated-row tables inside detail pages (e.g. facilitator qualifications) also become one card per row. | Implemented |
| Toolbar | Search box, an icon-only **Filters** button (with a count badge) and an icon-only **Add** button on one line. Summary pills are not shown — neither in the toolbar nor in the filter drawer. | Implemented |
| Tab headings | Headings inside a tab that repeat the tab's name are hidden (the tab bar already names it). | Implemented |
| Detail page heroes | Labelled buttons (back, Edit, View portfolio) move into a vertical ⋮ menu in the hero card's top-right corner. | Implemented |
| Inner boxes | Panels nested inside a card (e.g. the profile contact strip, the password panel, the activity summary) lose their own frame and become rows under dashed lines. | Implemented |
| Text | Long helper and sub-texts are shortened or wrap in full instead of being cut with "…" where the full text matters (labels, descriptions). | Implemented |
| Short sub-texts | Header sub-texts that would wrap at phone width (cards, dialogs, drawers, form sections, tab headers, switches, checkboxes, charts) show a shorter wording on phones and the full sentence from tablet width up — e.g. "By who raised it, category, company, reply or date" → "Raised by, category or date". The short wordings are kept in one list for the whole app. Centred empty-state and error messages keep their full text. | Implemented |
| Smooth scrolling | On phones the page background scrolls with the page and cards are near-solid white without live blur. Only the two bars stay frosted: the header and the bottom tab bar blur what scrolls under them, each with a firmer grey edge line facing the page. Desktop keeps the full frosted-glass look. | Implemented |
| Dropdowns as sheets | Every dropdown — action menus (row ⋯, detail-page ⋮, user menu), date / date-range / time pickers, searchable and multi selects, column and icon pickers — opens on phones as a bottom sheet: full width, rising from the bottom over a dimmed page, grab handle, menu rows in the app's normal 14 px text with a little more height for thumbs; the page behind doesn't scroll; Esc or a tap on the dimmed area closes it — that tap only closes the sheet and never reaches anything behind it (e.g. a drawer's × under the dimmed area). In searchable pickers the search box stays pinned under the grab handle and the "N selected · Clear" footer pinned at the bottom while the list scrolls; the search box is not focused on open (the keyboard appears only when the user taps it). Inside a filter drawer the sheet opens above the drawer and picking keeps the drawer open. Native select boxes keep the phone's own picker; the Add client company-name field keeps its list under the field (you type into it). **Sheets are used only below 640 px** — the same width where the bottom tab bar appears; from 640 px up (tablets, desktop) every dropdown hangs from its button (changed 2026-12-04; it used to switch at 768 px, so tablets got phone sheets on tablet pages). | Implemented |
| On-screen keyboard (added 2026-11-04) | Phones and tablets: while the keyboard is open, every bottom sheet, dialog and drawer fits itself into the part of the screen above the keyboard (it never sits behind it). Its body scrolls, and the field being typed in is scrolled into view just above the dialog's buttons. Applies across the app; desktop unchanged. | Implemented |
| Footer | One quiet centred line "© <year> LearnNext · v0.1.0" above the bottom tab bar (no status line). | Implemented |
| Steppers | Horizontal at every width, joined by a line, names under the circles. | Implemented |
| Dialog and drawer footers | Buttons side by side at equal width. | Implemented |
| Side drawers | Every side drawer (filters, ticket chat, history, details) fills the full screen width on phones, with no dimmed strip beside it. | Implemented |
| Header | No hamburger and no theme button; navigation is in the bottom tab bar (SH-010). | Implemented |
