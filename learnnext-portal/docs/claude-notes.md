# Notes for Claude (read this first)

Working notes carried over from the main device, so another machine follows the same rules.
Also follow **AGENTS.md** (project structure, reuse rules, recipes).

## How to work with this user
- **Preview before redesigning.** For any visual change that isn't a tiny tweak, show 2–3 mockups and let the user pick. Don't redesign unprompted.
- **"naah", "undo" or "no undo" = revert exactly** to what it was before. Don't add a different idea in the same step.
- When feedback is vague ("looks off", "fix spacing"), check measurable things first (padding, alignment, sizes), or ask which part they mean. Fixing the wrong part has happened before.
- Keep wording short and plain. No fake actions (buttons must do something real).
- **Phone-only changes must never alter desktop.**
- Never cut text with "…". Let it wrap.
- Deploy only when the user says "deploy".

## Design preferences (app-wide)
- **Calm, subtle colours.** Soft tints, adjust in small steps. Not "over colored".
- **No badge / pill clutter.** Status = small dot + word. Photos plain.
- **Avoid nested boxes.** One card with divided sections beats many small cards.
- **No page title blocks.** The header breadcrumb is the page name; page buttons sit next to their content.
- Row action buttons: plain ghost icons.
- List pages mirror All Clients: shared ListToolbar + StatPills, never hand-rolled.
- Light-theme border tokens were darkened (`--ln-border: #e1e5ea; --ln-border-strong: #d2d8df`). Faint lines were a repeated complaint.
- Form validation: "required" errors only after Save; format or duplicate errors on blur.
- Toasts: "Pop + timer line" style.
- Phones: drop only OUTER panel frames (`ln-flat-mobile` / Card `flatOnMobile`); items stay cards.
- Naming: one app for all roles; say "Training Partner", not "Admin" (Super Admin stays).
- While working on Super Admin, never change the Training Partner portal; give Super Admin its own copy.

## Participant portal (current state, settled; don't redesign unprompted)
The user wants this side **SIMPLE**: plain lists. Trails, focus cards, agendas and banners were all rejected.

**Menu** (`src/portals/participant/portal.js`): Dashboard, My Learnings, Events, Certificates, and a **Help** item that
opens a submenu (same style as the Training Partner's Finance): Participant Manual, FAQs. **Privacy Policy and Cookie
Policy are small links in the page footer for EVERY role** (Training Partner, Super Admin, Participant), next to the copyright,
on phones too. One list in `src/config/legal.js` (footer, routes, page names; `roleCanOpen` lets every role open them).
(Tried and undone: the policies in the user menu; a separate "HELP" group at the sidebar's bottom; the policies inside Help.)
Submenu guide lines stop level with the last child (all submenus, incl. the Training Partner's Finance). Events is the participant's calendar (no separate Calendar item).
**My Tickets** sits at the bottom of the sidebar like the Training Partner's Support desk, as the participant's own card
(`participant/SidebarFooter.jsx`, /tickets; creating a ticket lives there), "Chat bubble" style: "My Tickets" + three
typing dots, then a speech-bubble icon, "Ask the team" and a round arrow (an icon-tile card and a "Need help?" + button card
were the other options); on phones it's a tile in "More". A Support hub
page listing all five was tried and replaced by this. Everything but My Learnings, Events and My Profile is an "on its way" page
for now.

**Events** (`participant/events/EventsCalendar.jsx`, "Next up + week strip" picked from previews): one card, top to bottom:
a soft blue "Next up" band (big blue date tile, "Next up · in 2 days at 10:00 am", name, meta, Open); a two-week strip of
day tiles (one week on phones) with type-coloured dots, today ringed, picked day filled blue, plus "Today | ‹ ›"; the picked
day's sessions as time blocks (time on the left, a soft wash of the type colour with a 3px coloured edge, status dot +
word); then "Coming up" — next four sessions, same blocks with the date in the left column (click it to pick that day).
Every block opens `?session=` on the program page. Colours: `TYPE_DOT` (learnerMeta.jsx), `TYPE_BLOCK` (in the file).
Rejected: month grid + side day panel (twice — stretched day boxes, then still "looks bad"); also previewed a tinted poster
month and a date-rail agenda.

New participant pages must also be added to `allow` in `src/config/roles.js`, or they bounce to Dashboard.

**My Learnings** (`src/portals/participant/learnings/MyLearnings.jsx`)
- "Your projects" + Step-wise | Timeline toggle.
- Step-wise project cards:
  - plain white, no per-project glow;
  - neutral grey folder tile (size-9), name text-base, px-5 py-3.5, 44px ring, gap-3;
  - one column: every project card is full width, open or folded (two-per-row made cards jump width when opened; a grouped Now / Coming up / Completed list was tried and rejected);
  - timeline spine on the left (desktop only; phones drop it), "walked path" style: each project's start month (bold) beside a stop — blue (pulsing) = live, green = completed, hollow = coming up; the line is solid soft green up to the live stop, dashed ahead, with a small gap at each stop; the year shows only where it changes (calendar tiles and ticks + a Today marker were the other options);
  - projects sorted by start date, oldest first, so the months run in order (logo stack and a program strip were the other options, not picked);
  - only live projects start open.
- Timeline = ProjectSchedule.jsx (mirrors Training Partner › Client details › Projects schedule).

**Program page** (`LearnerProgram.jsx`)
- One card, filling the screen height on lg. The footer sits below it.
- Header (option B):
  - left: logo, name, "dates · project";
  - right: Facilitator photo + name (opens their portfolio in a new tab; the arrow shows on hover only), a thin divider, the % ring;
  - corner shade = the logo's own colour at 7%.
- Left column: a stepper in 3 soft stage cards (Before / During / After; tints about 5–6%), plus a gold Certificate card.
  - markers: done = green tick, next = blue number, later = hollow;
  - selected row = white wash (`bg-surface/85`).
- Right column, session details:
  - title + status dot;
  - facts strip When / Time / Length / Where with hairlines above, below and between (a full box and a grey band were both undone);
  - "Materials · N of M opened" rows with a soft COLOURED icon tile per file type, name, "Type · size"; rows have a 6px gap;
  - each row ends with a quiet action word (↗ Open / ▷ Play / Visit), then a green tick + "Opened" once opened;
  - row hover = light blue tint (`bg-primary/[0.04]`, dark 8%); a white wash + outline, grey, and 7% blue were all rejected.
- Top-right action:
  - in-person = Directions;
  - virtual = Join meeting (secondary, like Directions), then "Joined";
  - self-paced etc. = Start / Continue, then "Completed".
- Self-learning completes ONLY when every file is opened. Opened files are tracked per file (`fileKey` in learnerApi, localStorage `ln.learner.viewed`).
- On phones the details open under the tapped step.

## Logistics portal (built 2026-12-14; option A "Status table → program page")
- Role `logistics` (home /programs). Files: `src/portals/logistics/*`, data `src/services/logisticsApi.js`.
- Uses the SAME program workspace as the Training Partner (programWorkspaceApi), so both sides stay in sync.
- No Company/Client switches (removed to follow the old system): every item is simply Logistics' job.
- Home: upcoming programs with an in-person day; pills All / To do / Ready; columns Venue, Travel, Stay, Workbooks.
- Program page: follows the Training Partner's Client details page — hero card + the shared SectionTabs (Venue · Travel · Stay · Workbooks · Extra charges) + the open tab as a tinted card with TabHeader (title + status). Several other layouts were rejected as congested. No side panels (a checklist + slide-in panel was rejected; so was a sections-with-toggles page, 'so congested').
- Once a trainer's trip is fully booked, the Training Partner sees it as "Ready for your review", with Logistics' refs.
- Menu (deployed 2026-12-14): Dashboard (empty on purpose for now) · Programs (home) · Trips (every trainer's trip in one table) · This week (next 7 days as an agenda). Sidebar footer: "Need help?" card with two email links (demo addresses).
- Programs list: Filters drawer (Upcoming / Completed, starts/ended within, still to do, client, city).
- Program tabs, all in one card style (rounded soft card, sections divided, a ○──icon┄┄● line whose icon sits at the START while to do and glides to the END, green, once booked):
  - Venue: session day line (room set-up → session), small real Google map ("View map" on hover), room needs, Directions / phone / Edit.
  - Travel: per trainer (trainer tabs when several), Going + Return cards side by side, each with "<name> asked for" and its own Ticket/PNR + Mark booked. Matches the old portal's Departure / Return Journey Settings. No booking until the trainer's preferences are in; "Trainer books" when the brief says so.
  - Stay: check-in → check-out card + hotel booking. Workbooks: Delivery + Return cards (old Workbook Delivery / Return).
  - Extra charges: per trainer, like a bill (reimbursed by BYLD/Client inline, charges, bold Total, Add charge top-right, share by SMS/Email/WhatsApp).
- Demo data: the first two upcoming programs are "showcases" (projectsApi `showcaseLogistics`): #1 Sun Pharma (Abhinay, part-booked), #2 Hindalco (Lakshmi + co-trainer Amitabh). Mock data resets on reload.
- Left on purpose: dashboard content, real help emails, train/cab journeys + airport cab booking, TP side still says "With Logistics" when the trainer books themselves. Unrelated: TP "All Invoices" (/finance/invoices) is a 404 (fails the TP Playwright test).
- Later fixes (2026-12-15): "Add charge" spacing; Workbook Delivery/Return cards top-aligned and sharing row heights (lines line up); venue map hover = map zoom + pin hop + radar rings + thin blue outline (an "Open in Maps" chip covered the pin, a corner ↗ was removed — both rejected).

## Facilitator (trainer) portal (built 2026-12-14/15; deployed 2026-12-15)
- User's rule: "its data and ui should match with flow of training partner" — and for Account details: "follow my training partner layout in ui, only take details and data from old portal" (nothing invented).
- Role `facilitator` (home /projects). Files: `src/portals/facilitator/*`, data `src/services/trainerApi.js`. Demo trainer = Lakshmi Narayanan (fac-21).
- Who am I: the one demo login (Atul Kumar, the TP admin) continues as every role, so in the Facilitator role the header / user menu / welcome toast show the trainer instead (`src/services/personas.js` → overlaid in AuthContext; edits made there go to `session.personaEdits`, never Atul's account). Renaming the trainer to Atul was rejected.
- Menu: Dashboard (empty) · Projects · Program kit · Account details; My Tickets in the sidebar bubble (raises real tickets into the TP Support desk).
- Projects → the SAME program workspace as the TP (ProgramHero / OverviewTab / ChapterTab with trainer bodies in `workspace/trainerSteps.jsx`): trainer actions = accept/decline a request, share travel preferences (→ Logistics can book), send the debrief. The featured Hindalco program has every step filled ("keep all details in first one").
- Program kit = kit library of the kits the TP assigned (option 2; a duplicate of Projects was rejected).
- Account details (replaces My Profile for facilitators — user menu / phone "you" link point here, /profile redirects): TP Facilitator-details layout (hero + SectionTabs + TabCards) holding the old portal's 13 sections. Tabs: Personal & address · Tax & bank · Qualifications · Experience · Partner firm · Agreement · Portfolio · Security · Activity.
  - Old portal's edit icons = pencil beside each editable section → that KYC form step (KycSteps) prefilled in a modal → facilitatorsApi.updateKyc.
  - Hero photo = My Profile's AvatarButton (click → large high-res view → Change photo).
  - Agreement + Portfolio = "A · Plain facts" (boxed table/checklists were "too congested"). Share portfolio = modal: preview card, link + icon-only copy, Email / WhatsApp / LinkedIn (real logos).
  - Security = password line (label, one line, Change password → OTP flow) + Recent sign-ins (demo data); no second icon tile ("looks too similar").
  - Activity = My Profile's ActivityTimeline with the trainer's own feed and the period summary ("Last 30 days", no heatmap).
- Rejected: Overview stats + "Request a change" on Account details ("not anything by yourself"); a 1:1 copy of the old accordion list.
- Later (2026-12-15, deployed):
  - Agreement and approval step = facts (PO number, valid from/till) + approval trail (Finance/Audit, dot + word, date); no fees.
  - Restructuring the program page into the old portal's menu (Learning Journey / Hospitality / … tabs) was built and UNDONE ("undo"). Keep the TP chapters.
  - Instead, trainer-only steps slotted into the trainer's VIEW (trainerApi; TP data untouched): Program calendar (after Sessions), Check-in sessions (after Assessments), Training testimonial (after debrief; 5 photos + 5 videos, stored in trainerApi `testimonialStore`, not the workspace; layout = "Two rows, button each", 32px square thumbnails that open the preview). Participants = table with email + phone. Debrief asks the TP's own questions (`DEBRIEF_QUESTIONS` exported from TP DebriefStep) with the old portal's examples.
  - Invitation card shows the old portal's "Program Details" (Client, Brand name = sub-entity, Program, Project, Start, End) + "Payment terms are set up only once you accept"; Accept / Decline each open a ConfirmDialog.
  - First load faster: trainerApi `ensureDemo` reads in one parallel round, saves in a second (~5 s → ~2.5 s); Logistics `ensureShowcase` (1.6 s) left alone (shared).
  - Still missing from the old trainer portal: Program History & Feedback, Manage Assessments / Polls / Survey, notifications bell, VIP app.
- Logistics later (2026-12-15, deployed): BookIt (tickets, hotel, workbook dispatch/return) has an icon-only paperclip → PDF/image ≤10 MB saved with the booking (`{ ref, file }`, `workbooks.dispatchFile`), chip opens the preview. Logistics Programs / Trips + trainer Projects tables use the TP row hover (left accent bar, blue name, arrow circle).

## Commands
- Dev server: `npm run dev` (port 5174 on the main device).
- Lint: `npx eslint src`.
- Deploy (main device only; needs its Vercel login and `.vercel` link):
  `npx vite build; if ($LASTEXITCODE -eq 0) { npx --yes vercel deploy --prod --yes }`

## Syncing between devices (zip via Drive)
- Only one device edits at a time.
- When done here, zip the `learnnext-portal` folder **without** `node_modules`, `dist` and `.vercel`, then upload it.
- On return, the main device copies the returned folder over its own (after a backup) and runs `npm install`.
- Don't extract the zip over the old folder by hand: files deleted here would linger there.
