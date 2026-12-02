# Participant Portal: Product Requirements Document

## 1. Document Information

| Item | Detail |
|---|---|
| PRD title | Participant Portal PRD |
| Module name | Participant Portal |
| Document ID | PRD-PTP |
| Version | 1.0 |
| Documentation status | Draft (derived from the current build) |
| Module implementation status | Not Implemented (placeholder portal: the role can be chosen and has its own shell, but Dashboard and My Learnings are empty "on its way" pages; only My Profile works) |
| Last updated | 2026-11-30 (v1.0: first version — Participant is now a ready role in "Continue as" with its own shell and address prefix `/participant/…`) |
| Related modules/pages | [Authentication](authentication-prd.md), [App shell and navigation](app-shell-navigation-prd.md), [My Profile](profile-prd.md), [Client details › Participants](client-detail-prd.md), [Projects › Program workspace › Participants](projects-prd.md), [Shared requirements](../shared-requirements.md) |

## 2. Purpose and Objective

The Participant portal is where a learner enrolled in a training program will follow their own learning journey. In the current build it is a **placeholder**: the role exists, can be chosen after sign-in and opens its own shell, so the role-based structure (menu, page limits, address prefix) is in place before the real pages are designed.

The objectives today are:

- let a login that holds the Participant role enter its own portal instead of the "coming soon" screen;
- show the two planned pages (**Dashboard**, **My Learnings**) as clear "on its way" placeholders;
- give the participant a working **My Profile**;
- keep the participant on its own pages, under its own address prefix.

What the Dashboard and My Learnings will contain is not defined (OQ-PTP-001).

## 3. Module and Page Overview

| Page/Feature Name | Purpose | Primary User | Key Actions | Related Pages |
|---|---|---|---|---|
| Entering the portal | Start a Participant visit | Participant | Choose **Participant** ("Your learning journey") in "Continue as" and click **Continue as Participant** | Dashboard |
| Participant shell | Menu, header, phone tab bar and search for this role | Participant | Open Dashboard or My Learnings, search (Ctrl+K / ⌘K), theme, My Profile, Switch role, Log out | [app-shell-navigation-prd.md](app-shell-navigation-prd.md) 5.17 |
| Dashboard (`/dashboard`) [Not Implemented] | The participant's home (placeholder) | Participant | View only | My Learnings |
| My Learnings (`/my-learnings`) [Not Implemented] | The participant's programs (placeholder) | Participant | View only | Dashboard |
| My Profile (`/profile`) | The participant's own profile | Participant | As [profile-prd.md](profile-prd.md) | — |

**Page addresses:** every Participant page lives under `/participant/…` (`/participant/dashboard`, `/participant/my-learnings`, `/participant/profile`). Paths in this PRD are written without the prefix (SH-009; [app-shell-navigation-prd.md](app-shell-navigation-prd.md) 5.18).

## 4. User Roles and Access

| User Role | Page Access | Allowed Actions | Restrictions |
|---|---|---|---|
| Participant (a signed-in login holding the Participant role that chose it in "Continue as", or has it remembered on the device) | Dashboard, My Learnings and My Profile only | Navigate, search, theme, edit own profile, Switch role (logins with several roles), Log out | Any other address redirects to the Participant's Dashboard (BR-PTP-002). No notifications, no Settings, no Support desk card, no "Dev only" section |
| Training Partner, Super Admin (same login, other role) | Their own portals | — | `/participant/…` addresses opened in another role are corrected to that role's prefix (BR-SHELL-033). For a Training Partner, `/my-learnings` opens the Dashboard |
| Signed-out visitor | None | None | Redirected to Sign in (SH-003) |

In the demo build the demo login holds Training Partner, Super Admin, Facilitator and Participant. Participants added in the Training Partner portal (Client details, Program workspace) are records and cannot sign in (SH-002, OQ-PTP-002).

## 5. Page Functionality and Behavior

### 5.1 Entering the portal and the shell

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| Role tile **Participant** | Choose the portal | Pick the tile "Participant" / "Your learning journey" and click **Continue as Participant** | The Participant's Dashboard opens at `/participant/dashboard`; toast "Welcome back, <first name>" once it has loaded | Always the Dashboard, even if another page was requested before sign-in (BR-PTP-001) | Dashboard |
| Sidebar | Navigate | Click | Two items: **Dashboard** and **My Learnings**. The line under the logo reads "Participant" | No Finance group, no "Dev only" section, no Support desk card | Page opens |
| Header | Page name and tools | View | Breadcrumb "Dashboard", "My Learnings" or "My Profile"; search, theme menu and user menu; **no notifications bell** | Tab titles "<page> · LearnNext" (SH-009) | — |
| User menu | Account actions | Open | **My Profile**, **Switch role** (logins with several roles), Theme, **Log out** | No **Settings** (BR-SHELL-030) | — |
| Search palette | Jump to a page | Ctrl+K / ⌘K, type | "Jump to" lists Dashboard and My Learnings; typed search finds pages only (Dashboard, My Learnings, My Profile — section "Account") | No record search | Page opens |
| Phone tab bar (below 768 px) | Navigate on phones | Tap | **Home** (Dashboard), **Learnings** (My Learnings) and **More**; **More** holds only the profile row ("Participant · View profile") | SH-013 | — |
| Other addresses | Keep the participant on its pages | Open any other existing portal page's address (for example `/participant/clients`, `/participant/settings`) | Redirects to the Participant's Dashboard without a message | BR-PTP-002 | Dashboard |

### 5.2 Dashboard and My Learnings (placeholders) [Not Implemented]

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| Placeholder card | Say the page is coming | Open the page | One card filling the page height with the page's menu icon, the title "Nothing here yet" and the line "Dashboard is on its way." or "My Learnings is on its way." | No data, no actions | — |

### 5.3 My Profile

| Feature/Element | Purpose | User Action | Expected Behavior | Conditions/Rules | Result |
|---|---|---|---|---|---|
| My Profile | Edit own profile | User menu → **My Profile**, or **View profile** in the phone **More** sheet | The shared My Profile page at `/participant/profile`, with the behaviour described in [profile-prd.md](profile-prd.md) | — | Profile shown |

## 6. User Workflow

### 6.1 Enter the Participant portal

| Step | User Action | System Behavior | Validation/Condition | Expected Outcome |
|---|---|---|---|---|
| 1 | Signs in with a login that holds the Participant role | Shows "Continue as" (or uses the remembered role) | [authentication-prd.md](authentication-prd.md) | Role picker |
| 2 | Picks **Participant** and clicks **Continue as Participant** | Opens the Dashboard under `/participant/`; welcome toast once loaded | BR-PTP-001 | Dashboard placeholder |
| 3 | Clicks **My Learnings** | Opens the My Learnings placeholder | — | "My Learnings is on its way." |
| 4 | Chooses **Switch role** in the user menu | Opens the role picker; the next role lands on its own home and prefix | BR-AUTH-023 | Role picker |

## 7. Forms and Field-Level Specifications

Not applicable — the Participant's own pages have no forms. My Profile's forms are specified in [profile-prd.md](profile-prd.md).

## 8. Validation and Business Rules

| Rule ID | Rule Name | Business Rule | When It Applies | Expected Behavior | Invalid Scenario | User Feedback |
|---|---|---|---|---|---|---|
| BR-PTP-001 | Landing | Continuing as Participant always opens its Dashboard, not a page requested before sign-in | **Continue as Participant**, Switch role | Toast "Welcome back, <first name>" once loaded | — | — |
| BR-PTP-002 | Page limits | The Participant may open only `/dashboard`, `/my-learnings` and `/profile` (under `/participant/…`) | Every page change | Any other address redirects to the Dashboard | `/participant/clients` | None (silent redirect) |
| BR-PTP-003 | Address prefix | Participant pages live under `/participant/…`; a missing or other portal's prefix is corrected on load | Every page load | — | `/my-learnings` typed while a Participant | Address becomes `/participant/my-learnings` |
| BR-PTP-004 | Reduced shell | No notifications bell, Settings, Support desk card, "Dev only" section or "More" tiles | Participant shell | — | — | — |

## 9. Success Messages and User Feedback

| Action/Scenario | Condition | Message Type | Message Text | When It Appears | Next User Action |
|---|---|---|---|---|---|
| Continue as Participant | Role chosen | Success toast (SH-005) | "Welcome back, <first name>" | Once the Dashboard has loaded | — |
| Open Dashboard or My Learnings | Always | Page view | "Nothing here yet" / "<page> is on its way." | On opening | Switch role or wait for the real pages |

## 10. Search, Filters, Tables, and Listings

Not applicable — the Participant's pages have no lists. The search palette covers pages only (5.1).

## 11. Empty States, Errors, and Edge Cases

| Scenario | When It Occurs | Expected Page Behavior | User-Facing Message | Recovery/Next Step |
|---|---|---|---|---|
| Placeholder pages | Dashboard or My Learnings opened | Empty card | "Nothing here yet" / "<page> is on its way." | — |
| Training Partner page opened as Participant | Typed or old link, e.g. `/training-partner/clients` | Address corrected to `/participant/…`, then redirect to the Dashboard | — | — |
| `/my-learnings` opened as Training Partner | Typed address | Opens the Training Partner Dashboard | — | — |
| Unknown address | e.g. `/participant/xyz` (an address no portal uses) | The full-screen Not found page ([system-pages-prd.md](system-pages-prd.md)); only existing portal pages outside the Participant's list redirect to the Dashboard | See that PRD | Go back to the Dashboard |

## 12. Cross-Module Dependencies

| Related Module/Page | Relationship | Triggering Action | Expected Impact | Relevant Rules |
|---|---|---|---|---|
| [Authentication](authentication-prd.md) | Participant is a ready role in "Continue as" | **Continue as Participant** | Dashboard opens | BR-AUTH-025 |
| [App shell](app-shell-navigation-prd.md) | Provides the Participant shell and prefixed addresses | Any Participant page | Reduced shell | BR-SHELL-032 to BR-SHELL-034 |
| [My Profile](profile-prd.md) | Shared profile page | User menu → My Profile | Profile opens | — |
| [Client details](client-detail-prd.md), [Projects](projects-prd.md) | Participants are added there as records; they are not linked to a Participant login | — | None today | OQ-PTP-002 |

## 13. Acceptance Criteria

**AC-PTP-001: Enter the Participant portal**
- Given the role picker shows the demo account's roles
- When I choose **Participant** and click **Continue as Participant**
- Then the Dashboard opens at `/participant/dashboard` with "Nothing here yet" / "Dashboard is on its way."
- And the welcome toast appears once the page has loaded

**AC-PTP-002: Participant shell**
- Given I am in the Participant portal
- Then the sidebar lists **Dashboard** and **My Learnings**, the logo line reads "Participant", and there is no notifications bell
- And the user menu offers **My Profile**, **Switch role**, Theme and **Log out** but not **Settings**

**AC-PTP-003: Page limits**
- Given I am in the Participant portal
- When I open `/participant/clients` or `/training-partner/settings`
- Then the Participant's Dashboard opens
- And `/participant/profile` opens My Profile

## 14. QA Test Scenarios

| Test Case ID | Related Requirement | Scenario | Preconditions | Test Data | Expected Result | Priority |
|---|---|---|---|---|---|---|
| TC-PTP-001 | AC-PTP-001 | Landing | Role picker shown | **Continue as Participant** | `/participant/dashboard`, placeholder, toast after load | P1 |
| TC-PTP-002 | 5.2 | My Learnings placeholder | Participant | Click **My Learnings** | "Nothing here yet" / "My Learnings is on its way." | P2 |
| TC-PTP-003 | AC-PTP-002 | Shell content | Participant, ≥ 1024 px | View sidebar, header, user menu | Two menu items; no bell; no Settings | P1 |
| TC-PTP-004 | BR-PTP-002 | Blocked pages | Participant | `/participant/clients`, `/participant/settings`, `/participant/ui-preview` | Dashboard each time | P1 |
| TC-PTP-005 | BR-PTP-003 | Prefix correction | Participant | Type `/my-learnings` | Address `/participant/my-learnings`, page opens | P2 |
| TC-PTP-006 | 5.1 | Phone tabs | Participant, 375 px | Tap **Home**, **Learnings**, **More** | Pages open; More sheet holds only the profile row | P3 |
| TC-PTP-007 | 5.1 | Search | Participant | Ctrl+K; type "profile" | Jump to: Dashboard, My Learnings; "My Profile" result opens My Profile | P3 |
| TC-PTP-008 | BR-PTP-001 | Requested page ignored | Signed out | Open `/my-learnings`, sign in, continue as Participant | Dashboard opens | P2 |

## 15. Open Questions and Gaps

| Question ID | Related Page/Feature | Missing or Unclear Requirement | Why It Matters | Recommended Clarification | Status |
|---|---|---|---|---|---|
| OQ-PTP-001 | Dashboard, My Learnings | Both pages are empty placeholders; their content (programs, sessions, assessments, progress, certificates) is not defined | The portal gives a participant nothing to do yet | Define the pages' scope and design | Open |
| OQ-PTP-002 | Participant records | Participants added in Client details or the Program workspace are records only; how they get a login, and how a login is linked to their programs, is not defined | No real participant can sign in | Define account creation, invitation and linking | Open |
| OQ-PTP-003 | Shell | No notifications and no support entry for participants | Participants cannot be alerted or ask for help in the app | Confirm whether the Participant portal needs notifications and a support / help entry | Open |
| OQ-PTP-004 | Landing | Continuing as Participant always opens the Dashboard, even when My Learnings was requested before sign-in | A deep link to My Learnings is lost | Confirm whether the requested page should open when the role may open it | Open |

## 16. PRD Completeness Checklist

- [x] Page purpose and objective: Complete
- [x] Pages and features inventory: Complete
- [x] User roles and access: Complete
- [x] Page functionality and behaviour: Complete (placeholder pages)
- [x] User workflows: Complete
- [x] Field-level specifications: Not applicable (no forms on the Participant's own pages)
- [x] Minimum and maximum constraints, where known: Not applicable (no inputs)
- [x] Validation and business rules: Complete
- [x] Success messages and feedback: Complete
- [x] Search, filters, tables and listings: Not applicable (pages search only)
- [x] Empty states, errors and edge cases: Complete
- [x] Cross-module dependencies: Complete
- [x] Acceptance criteria: Complete
- [x] QA test scenarios: Complete
- [ ] Page content: Incomplete (Dashboard and My Learnings not defined, see OQ-PTP-001)
- [x] Open questions logged: Complete
