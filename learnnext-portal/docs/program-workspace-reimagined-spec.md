# Program workspace (reimagined) — implementation spec

Source: `C:\Users\Admin\Downloads\LearnNext program setup, reimagined (1).html` (single-file prototype,
hash route `#program`, rendered by `renderWS()`). This spec captures the workspace, its state model and
every step renderer so it can be rebuilt in the portal. User-facing strings are quoted **verbatim**
(curly apostrophes ’ and quotes “ ” are part of the original copy). `${…}` marks interpolated values.

Prototype clock: `TODAY = 6 Nov 2026`. Dates display as `en-GB` `{day:'numeric', month:'short'}` (e.g. "12 Nov"),
long form `fmtDay` = "Thu, 12 Nov". Times display as `9:30 am`.

---

## Contents

1. Layout and regions
2. Data model (program object)
3. Status model
4. Step catalogue (GROUPS, NAMES, ICON, WHY, REQ, ORDER, EST, DUE)
5. Status computation per step (`st0` / `st`)
6. Derived values: readiness, blockers, chapters, tasks, sublines
7. Shared section chrome: head(), doneBar(), nextBar(), lockedView()
8. Overview (journeyMap, next step, waiting, timeline)
9. Step specs (basics → delivery)
10. Hand-offs, nudges and reminders
11. Approval gating (agreement)
12. Launch / readiness check
13. After delivery
14. Celebrations and toasts
15. Program menu and cross-cutting actions
16. Change impact (post-setup edits)
17. Visual summary (CSS)
18. Principles (PRIN) and field coverage (COVER)
19. Builder notes / gotchas

---

## 1. Layout and regions

`renderWS()` returns a 3-column grid `.ws`:

| Region | Width | Content |
|---|---|---|
| `aside.rail` "Setup steps" | 284px | Back link, program title + progress (hover popover), Overview item, grouped step list with status dots |
| `section.center#center` | flexible, inner max 780px | Mobile bar, breadcrumbs + Program menu, cancelled banner, the active `SECT[section]` renderer, `nextBar` |
| `aside.side` "Activity" | 300px | Up next for you / Waiting on / Recent changes |

Modifiers:
- `.wide` when section ∈ {sessions, content, assess} (the learning-journey builder): side column hidden, center inner max 1060px.
- `.max` (journey "Full view", `S.jmax`) on those sections: rail + side + top nav hidden, single column. Esc exits ("Back to the normal view").
- `.rail-open` (mobile): rail toggled by the mobile bar button.
- ≤1180px: grid `260px 1fr`, side hidden. ≤900px: single column, rail hidden unless `rail-open`, `.mbar` shown (`All steps` / `Hide steps` button + "`${readiness}`% ready").

### 1.1 Rail (`railHTML`, `railItem`)
- Top: `← Back to projects` (goes to the project in the Projects list), `h2` program name, small line `client` + tag chip (batch name), progress bar (width = readiness %), line "`${done} of ${REQ.length} setup steps done`" + hint "All steps".
- Hovering/focusing the top block (`.phov`) shows a **progress popover** (`progPop`): header "`${pct}% ready`" + "`${n} need you, ${m} waiting on others`" + ring (44px); body lists every GROUP and step with dot, name, subline and a button: `Go` (primary if status `you`; normal if todo/waiting) or ghost `Open` otherwise. Popover labels: done "Done", you "Needs you", waiting "Waiting", todo "Not started", skip "Not needed", later "After launch". On launched programs pct = 100.
- First item: **Overview** (dot style `ov`, sub "Where things stand").
- Then one block per GROUP: heading = group name; right side shows chapter state for groups containing REQ steps: "`${done} of ${total}`" or "✓ Done" (class `chap-done`) when complete. Go live and After delivery have no counter.
- Each item: `button.rail-item` with `dot(status)`, name (`NAMES[id]`), subline (`subline()`); `aria-current` on the active section. If status is `you` and due date has passed, subline is coloured `bad` (red). Subline colours: you = accent-ink, waiting = wait blue, bad = red.
- A vertical connector line runs behind the dots of each list.

### 1.2 Center
- Breadcrumbs (`crumbs`): `Projects › ${client} › ${project} › ${program name}` (client link filters Projects by client; project link opens it). Right side: "✓ All changes saved" (green) and `⋯ Program` menu button (see §15).
- Cancelled banner: "This program was cancelled (`${reason||'no reason given'}`). Reminders and emails are stopped." + `Restore program`.
- Section body, then `nextBar` (not on Overview or cancelled programs).

### 1.3 Side column (`sideHTML`)
- **Up next for you** — first 3 tasks of kind `you` (see §6.4), each a rail-style button with `you` dot, task title, due text (`relDue`). Empty: "Nothing right now."
- **Waiting on** — all `wait` tasks: avatar initials (parenthetical stripped, e.g. "Priya Nair (Logistics)" → PN), bold who, small what. Empty: "No one."
- **Recent changes** — last 6 activity entries: bold who + what (first letter lower-cased) + time line (e.g. "Yesterday, 4:12 pm", "Just now"). Activity log keeps 12 entries; every logged action also touches the parent project's modifiedAt/By.

---

## 2. Data model (program object)

Key fields (from `seed()` + `norm()`):

```
id, owner, name, tag (batch name), client, project, pid, ptype ('Standard Program'), opp ('OPP-24817'),
entity, sub (sub-entity), bd (business developer), seats
sessions: [{id, module:'Pre'|'During'|'After', name, type:'Self learning'|'Virtual'|'In-person',
            date 'YYYY-MM-DD', time 'HH:MM'|'' , dur ('1h 00m'…), plat ('Zoom'|'Client link'|'Teams'|'')}]
links: {sessionId: true | url}           // virtual joining link created/added
contacts: [{name, role, dept?, email, phone, crm?:true}]   // [0] = main contact
participants: [{name, email, dept, role, phone, code}] ; archivedParts: []
ans: {fac: null|'yes'|'client'|'no', assess: null|'yes'|'none'}
facCfg: {count:'1'|'2', co:bool, certOnly:bool, profile:{personal,score,reviews,industry,experience}}
trainers: [{id (POOL key), state:'requested'|'confirmed',
            travel:{stage 0..4, arrive, ret, budget, booker, sent, prefs, booking, hotel, checkin, checkout, cancel}}]
asks: [{id, state:'waiting'|'yes'|'partial'|'no'|'released'|'confirmed', sent, hold}]
ctx: string                               // brief for the facilitator
venue: {by:null|'client'|'byld', requested, confirmed, manual, name, room, address, city, state, pin, country,
        phone, onsite, setup, av:{projector,sound,screen,mic,tables,flip}}
wb: {need:null|'yes'|'no', state:'todo'|'waiting'|'done', to:'venue'|'trainer', extra:int, ret:'byld'|'other', retBy:'facilitator'|'byld'}
manual: {content?, assess?, participants?, invites?, feedback?: 'done'}   // "marked done" flags
contentOff: {'sid|element': true}; perm: {'sid|element': {pd, td}}; extraContent: {sid:[items]}
sessAssess: {sid: 'Quiz'|…}
assessCfg: {pre, post, multiPre, multiPost, checkins:'0'.., plan:[{date,time,dur,plat}], reports,
            adv:{dur:'30', pass:'70', attempts:'2', shuffle, showScore, certPass}}
comms: {paused, inviteTo:'participants'|'spoc', emailReq, mobileReq, off:{msgId:true}, subject}
alerts: {event:{role:bool}}
fb: {form:'standard'|'client', client:bool, open:bool, cert:'classic'|'modern'|'minimal', certAfter:bool,
     rated:{tid:false}, scale:'1 to 5', cf:{id,date,desig,sigT,sigA,sigC}}
agr: {status:'none'|'draft'|'review'|'approved', ver, type, ref, from, till, file, note, sent,
      fin:{s:'pending'|'approved'|'rejected', on, reason}, aud:{…}, history:[{t,on,k,r}],
      approvedVer, prevApproved}
approval: 'yes'|'no' (client sign-off needed); signoff: 'none'|'requested'|'done'
access: '3 months'|'6 months'|'12 months'
debrief: {state:'pending'|'received', crm:bool}
launched, completed, cancelled, cancelReason, testimonials, copiedFrom?, activity:[{t,who,what}]
```

Derived dates:
- `firstDate` = earliest session date (fallback today); `lastDate` = latest; `liveDate` = earliest **In-person** session date (fallback firstDate).
- `hasInPerson` = any In-person session. `needsTravel(trainer)` = trainer city not in `LOCAL = ['Gurugram','Delhi','Noida']`.
- Logistics person constant `LOGI = 'Priya Nair (Logistics)'`. Reviewers: Finance = Neeraj Gupta, Audit = Kavita Rao.

---

## 3. Status model

| Status | Label (`LABEL`) | Pill icon | Dot | Meaning |
|---|---|---|---|---|
| `done` | Done | check | solid green with check | Complete (or manually marked done) |
| `you` | Needs you | — | orange ring + orange centre | Action is on the program owner |
| `waiting` | Waiting on others | clock | soft blue + clock | Someone else holds it |
| `todo` | Not started | — | grey ring | Not begun / question not answered |
| `skip` | Not needed | — | dashed grey ring | Doesn't apply to this program |
| `later` | Opens after launch | lock | grey + lock | Only `delivery` before launch |
| `locked` | Locked | lock | grey + lock | Venue/travel/workbooks before agreement approval |

`isDone(s)` = `done` or `skip`. Extra pill classes used: `bad` (overdue / sent back).

---

## 4. Step catalogue

### GROUPS (rail chapters)
| Chapter | Steps |
|---|---|
| Foundation | basics, contacts, agreement |
| Learning journey | sessions, content, assess |
| People | facilitators, participants |
| Logistics | venue, travel, workbooks |
| Communication | invites, feedback |
| Go live | golive |
| After delivery | delivery |

### NAMES / ICON
| id | Name | Icon |
|---|---|---|
| overview | Overview | compass |
| basics | Program basics | flag |
| contacts | Client contacts | user |
| agreement | Agreement and approval | lock |
| sessions | Sessions and schedule | cal |
| content | Content and kits | book |
| assess | Assessments and check-ins | clip |
| facilitators | Facilitators | star |
| participants | Participants | users |
| venue | Venue and room | pin |
| travel | Trainer travel and stay | plane |
| workbooks | Workbooks | box |
| invites | Invites and reminders | mail |
| feedback | Feedback and certificate | award |
| golive | Readiness check | rocket |
| delivery | Attendance and debrief | check |

- `REQ` (13, count toward readiness): basics, contacts, agreement, sessions, content, assess, facilitators, participants, venue, travel, workbooks, invites, feedback.
- `ORDER` = REQ + golive + delivery.

### WHY (shown under each step heading)
- basics: "Everything here comes from the CRM opportunity, so you only check it."
- contacts: "The client contact gets venue requests and, if you choose, the invitations."
- agreement: "Finance and Audit approve the signed agreement before venue, travel and workbooks can be set up."
- sessions: "Dates and times drive every reminder, travel booking and calendar invite."
- content: "Participants see this content in LearnNext when each session opens."
- assess: "Only needed if participants take a test, survey or check-in."
- facilitators: "Travel, the itinerary and the debrief all follow from who delivers."
- participants: "Invitations go out to this list two days before the program starts."
- venue: "Logistics and the facilitator plan their day around these details."
- travel: "Logistics books only after the facilitator shares preferences."
- workbooks: "Printed workbooks need about a week to reach the venue."
- invites: "These messages go out on their own. Check them once and they run."
- feedback: "Feedback and certificates go out automatically after each session."
- golive: "Everything is set. Launch to open the program for participants."
- delivery: "The facilitator’s debrief flows into CRM as new leads."

### EST (minutes of the owner's work)
basics 1, contacts 1, agreement 5, sessions 5, content 3, assess 4, facilitators 4, participants 5, venue 3, travel 3, workbooks 2, invites 3, feedback 3.

### DUE (days relative to an anchor date)
| Step | Offset | Anchor |
|---|---|---|
| facilitators | −12 | first session |
| contacts | −10 | first |
| travel | −8 | **live** (first in-person) |
| agreement | −7 | first |
| venue | −7 | live |
| workbooks | −6 | live |
| sessions | −5 | first |
| participants | −4 | first |
| content | −3 | first |
| assess | −3 | first |
| invites | −2 | first |
| feedback | −1 | first |
| golive | −1 | first |
| delivery | +7 | **last** session |

basics has no due date. `dueOf(p,id)` = anchor + offset.

`relDue(date)`: past → "`${n}` day overdue" / "`${n}` days overdue" (class `bad`); today → "Due today" (class `you`); tomorrow → "Due tomorrow" (`you`); else "Due `${12 Nov}`" (`todo`).

---

## 5. Status computation per step

`st(p,id)` = `st0(p,id)`, except **venue/travel/workbooks** return `locked` when raw ≠ `skip` and the agreement has never been approved (`agrOK(p)` = `agr.approvedVer > 0`).

| Step | Rule (`st0`) |
|---|---|
| basics | always `done` |
| contacts | `done` if ≥1 contact, else `you` |
| agreement | If agr.status = approved but validity doesn't cover all sessions → `you`. Else `done` if agrState = approved, or (previously approved AND currently drafting an amendment). `waiting` if in review. Otherwise `you` (draft, one-/both-rejected). |
| sessions | `done` if ≥1 session and every session has a date, a time (unless Self learning), and a link (if Virtual); else `you` |
| content | `manual.content` ('done') or `todo` |
| assess | ans.assess = 'none' → `skip`; 'yes' → `manual.assess` or `you`; unanswered → `todo` |
| facilitators | ans.fac 'no'/'client' → `skip`; unanswered → `todo`; all assigned trainers confirmed and no open yes/partial asks → `done`; any ask said yes/partial → `you`; any trainer requested or ask waiting → `waiting`; else `you` |
| participants | `done` if manual.participants = done or count ≥ seats; `you` if some; `todo` if none |
| venue | no in-person session → `skip`; venue.by unset → `todo`; confirmed → `done`; by client and requested → `waiting`; else `you` |
| travel | no in-person, or fac 'no'/'client' → `skip`; no confirmed trainer → `todo`; none of confirmed need travel → `skip`; any travelling trainer at stage 0 or 3 → `you`; any stage < 3 → `waiting`; else (all stage 4) `done` |
| workbooks | wb.need 'no' → `skip`; unset → `todo`; else wb.state (`todo`/`waiting`/`done`) |
| invites | manual.invites or `todo` |
| feedback | manual.feedback or `todo` |
| golive | launched → `done`; any blockers → `todo`; else `you` |
| delivery | not launched → `later`; debrief received → `done`; else `you` |

Travel stages: 0 Brief (you) → 1 Preferences (waiting on facilitator) → 2 Booking (waiting on Logistics) → 3 Your review (you) → 4 Shared (done).

---

## 6. Derived values

### 6.1 Readiness
`readiness = round(100 × |REQ steps with isDone| / 13)`. Shown in rail bar, popover, mobile bar, ring on Overview (84px) and nextBar. Launched programs show 100 in the ring/popover.

### 6.2 Blockers
`blockers(p)` = REQ steps not isDone, plus `'signoff'` if `approval === 'yes'` and `signoff !== 'done'`. Locked steps are blockers.

### 6.3 Chapters
`chapterState(p, group)` over the group's REQ steps: `{total, done, left (EST mins of you/todo steps), waiting (count), complete}`.
`minsLeft(p)` = sum of EST for all REQ steps that are you/todo.
Journey map uses the first 6 groups (incl. Go live); celebrations use the first 5 (excl. Go live).

### 6.4 Tasks (`tasksFor`)
Skipped entirely for cancelled programs. For each id in ORDER:
- status `you` → task `{kind: due && due > 7 days away ? 'later' : 'you', title: youTitle, due}`.
- status `waiting` → `{kind:'wait', ...waitInfo}` (only if waitInfo returns something).
- Plus, if approval = yes, signoff = requested and not launched → wait task: who = main contact, what "Sign off the learning journey".

So tasks only appear as "you" from 7 days before their due date (home/reminders/side panel); earlier they are `later`.

**youTitle(id)** (verbatim):
- contacts: "Add the client’s main contact"
- agreement: "Amend the agreement: a session is outside its validity" (approved but not covering) / "Fix the agreement and send it again" (rejected) / "Upload the agreement for approval"
- sessions: "Add a start time and joining link for `${n}` live session(s)" / "Add a start time for `${n}` live session(s)" / "Create the joining link for `${n}` virtual session(s)" / "Finish the session schedule"
- content: "Review content for each session"
- assess: "Set up assessments and check-ins"
- facilitators: "Confirm `${First}`, who said yes" / "Choose a facilitator" / "Decide who delivers this program"
- participants: "Add participants (`${n}` of `${seats}` seats filled)"
- venue: "Add venue details"
- travel: "Send the travel brief to `${First}`" (stage 0) / "Review `${First}`’s bookings and share the itinerary" (stage 3) / "Plan trainer travel"
- workbooks: "Request workbooks from Logistics" / "Decide if you need printed workbooks"
- invites: "Check invites and reminders"
- feedback: "Choose the feedback form and certificate"
- golive: "Launch the program"
- delivery: "Collect `${First}`’s debrief" (or "the facilitator’s")

**waitInfo(id)** → `{who, what, since?}`:
- facilitators: unconfirmed trainer → who = trainer, what "Reply to the facilitation request"; else waiting asks → who = first names joined by " and ", what "Reply about availability", since = sent.
- venue: who = main contact (or "Client"), what "Share venue details", since = venue.requested.
- travel: stage 1 → who = trainer, what "Share travel and stay preferences", since = brief sent; stage 2 → who = LOGI, what "Book travel and hotel for `${First}`".
- workbooks: who = LOGI, what "Dispatch the workbooks".
- agreement: who = pending reviewers ("Finance", "Audit", "Finance and Audit"), what "Approve the agreement", since = agr.sent.

### 6.5 Rail sublines (`subline`)
- done → "Done" ("Launched" for golive)
- you → `relDue(due).t` or "Needs you"
- waiting → "Waiting on `${first name of who}`" or "Waiting on others"
- skip → "Not needed"; later → "Opens after launch"; locked → "Unlocks after agreement approval"
- todo: golive → "`${n}` item(s) left"; travel → "Starts when a facilitator confirms"; otherwise "Not started, about `${EST}` min" or "Not started".

---

## 7. Shared section chrome

### head(p, id, who)
Header row: 46px rounded icon tile (`ICON[id]`) + `h1` NAMES[id] + `p.why` WHY[id] + meta row: status pill, due pill (only when status you/todo: clock + relDue text, coloured by relDue class), and a muted "who" text. When the step is done/skip, the ", about N min…" tail is stripped from the who text.

Who strings per step: basics "Filled from CRM"; contacts "You and the client, 1 min"; agreement "You, then Finance and Audit, about 5 min"; facilitators "You, then the facilitator, about 4 min"; participants "You or the client, about 5 min"; venue "You, the client contact and Logistics, about 3 min"; travel "You, the facilitator, then Logistics"; workbooks "You, then Logistics, about 2 min"; invites "Automatic, about 3 min to check"; feedback "Automatic after each session, about 3 min to set"; golive "You"; delivery "You and the facilitator".

### doneBar(p, id, label, hint)
- If done: dot + "Marked done. You can still change anything here." + ghost `Reopen` (removes manual flag, toast "Reopened").
- Else: muted hint (default "Happy with this step?") + dark button "✓ `${label}`" → sets `manual[id]='done'`, logs "Marked `${name}` as done", toast "`${Name}` marked done".

### nextBar(p, sec)
Not on Overview/cancelled. `nextOf` walks ORDER (delivery only if launched) starting after the current step and wrapping around, returning the first step that is `you` or `todo`.
- Found: "Up next" / **`${Name}`** / "About `${EST}` min. `${readiness}`% of setup done so far." + primary "Continue to `${name lower-cased first letter}`". Left accent border.
- None: done dot + **"That’s every step you can do right now"** + "Anything left is with other people. You’ll be told when they reply." + `Back to overview`.

### lockedView(p, id) (venue/travel/workbooks while locked)
head + dashed empty card with lock icon:
- Title: "Unlocks when Finance and Audit approve the agreement"
- Message by agreement state: draft "The agreement hasn’t been sent for approval yet."; review "The agreement is with Finance and Audit."; one-rejected "The agreement was sent back and needs a corrected version."; both-rejected "The agreement was sent back by Finance and Audit."
- Then per step: travel "Bookings cost money, so they wait for an approved agreement."; venue "Venue bookings and requests wait for an approved agreement."; workbooks "Printing waits for an approved agreement."
- Then "Anything you’ve already entered is kept." + primary `Go to the agreement`.

---

## 8. Overview (`SECT.overview`)

Stack of:
1. **Header** (`ov-head`): small "`${project}, ${ptype}`"; `h1` name + tag chip; status line:
   - cancelled "Cancelled."; launched & ended "Delivered. Collect the debrief and close it out."; launched "Live. Reminders and feedback run on their own."; else "Starts `${Thu, 12 Nov}`, in `${n}` days." / ", today".
   - Right: readiness ring 84px (100 if launched; none if cancelled).
2. **Copied banner** (if copiedFrom, not dismissed, not launched): "Copied from `${name}, ${tag}`" / "Most of the setup came across. Check these for this batch:" + chips: `Dates and times`, `Facilitator availability` (if facilitator copied), `This batch’s participants` (if participants not copied), `Client contact` (if no contacts). Dismiss ×.
3. **Journey map** (`journeyMap`, not when cancelled) — card "Your setup journey":
   - Cheer line by readiness: launched "Launched. Nicely done."; <34 "A good start. Sessions and people are the biggest chapters."; <67 "Well on your way. Keep the momentum going."; <100 "Nearly there. Just a few small steps left."; 100 "Everything is set. Run the readiness check and launch." Then (if not launched) " About `${mins}` min of your work left" + ", `${n}` item(s) with other people" + ".".
   - Right: pill "`${doneN}` of 6 chapters" (done style at 6) + button `See the learning journey` (opens sessions in Journey map mode).
   - Horizontal 6-stop track (Foundation, Learning journey, People, Logistics, Communication, Go live) with chapter icons flag/cal/users/plane/mail/rocket, filled progress line to the current chapter. Each stop: dot (check if complete), name, status "You are here" (current = first incomplete) or "`${done} of ${total} done`"; Go live label: "Launched" / "Unlocks when ready" / "Ready to launch". Extra line: "about `${left}` min" or "`${n}` with others". Clicking a chapter opens its first you/todo step, else first waiting, else first step. Vertical on ≤900px.
4. **Next step card** (first `you` task): "Your next step, about `${EST}` min" / `h2` task title / WHY text; right: due pill + primary `Continue`.
5. **With other people** (if wait tasks): header "With other people" + "Reminded every morning at 10:00"; rows: avatar, who, "`${what}`, asked `${date}`", ghost `Nudge now`.
6. **Timeline** card + link `Edit dates`: milestones = "Welcome emails go out" (first−1), each session (name up to ":"), "Certificates and debrief" (last+7), with a "Now" marker inserted at today; past items dimmed.

---

## 9. Step specs

### 9.1 Program basics (`basics`) — always Done
- Card 1, key/value list with "From CRM" source tag on CRM fields: Client, Opportunity (`OPP-…` + "✓ Verified" pill, or pill "Link an opportunity in CRM"), Program, Entity ("entity, sub"), Seats sold, Business developer; non-CRM: Project, Project type, Copied from (if copied).
  - Button `Check CRM for changes` → toast "Up to date with CRM. Nothing has changed since 3 Nov." + note "Edit these in CRM. They update here on their own."
- Card 2 "Yours to set":
  - **Batch name** (text, saves on change; validation `^[letters numbers space -]+$`, error toast "Batch names use letters, numbers, spaces and hyphens"; success "Saved").
  - **Program dates** (read-only) "`${first} to ${last}`", hint "Worked out from your sessions."
  - Setting row: **"Does the client need to sign off the learning journey?"** / "If yes, we send it to `${First}` before launch and track the reply." Segmented Yes/No. Yes → toast "Saved. Sign-off is added to the readiness check."; No resets signoff to none.
  - Setting row: **"Learner access after the program ends"** / "Participants keep their content and reports for this long." Select 3 / 6 / 12 months.
  - Note: "The project type (`${ptype}`) was set when the project was created and decides which steps appear. Fees and invoices are handled in the Finance module. The signed agreement is uploaded on the Agreement step for Finance and Audit approval."

### 9.2 Client contacts (`contacts`) — Done when ≥1 contact
- Card "Client contacts" + `Add contact`. Rows: green avatar, name (+ chip "Main contact" on the first), "`role, dept, email, phone`"; CRM contacts show "From CRM" tag (not deletable); others have a trash button (toast "Contact removed").
- Inline add form (toggle): Name, Email, Mobile, Department (placeholder "e.g. Human Resources"), Designation ("e.g. Admin coordinator"); `Save contact` / `Cancel`. Validation toasts: "Add a name to save this contact"; "That email looks incomplete. Check it and try again." Success "Contact saved"; defaults role "Contact", "No email", "No mobile".
- Note: "The main contact gets venue requests, the sign-off request if you ask for one, and the invitations if you choose that on the Participants step."
- No doneBar (auto-done).

### 9.3 Agreement and approval (`agreement`) — see also §11
Layout: head → stack [state banner, Approvals card (once sent), Upload form (draft only), Scope card] → History.

- **Scope card**: title "What this agreement locks" / subtitle "Built from your setup" (when approved: lock icon "Locked requirements" / "Version `${n}`, approved"). Rows: Client; Program "name, tag"; Seats; Sessions "`${n} (${live} live), ${first} to ${last}`"; Delivery ("In person and virtual" / "In person" / "Virtual" / "Self-paced"); Facilitators ("`${count(+co)}` from BYLD, `${name}`" / "Client’s own trainer" / "None"); Hospitality ("Venue by BYLD|the client|to be decided" + ", facilitator travel and stay" + ", printed workbooks", or "Not needed"); Business developer. Footer: "Once Finance and Audit approve, these are locked. Changes after that need an amendment." / approved: "Changing any of these needs an amendment, approved again by Finance and Audit."
- **Upload form** (status none/draft): title "Upload the agreement" or "Version `${n}`".
  - Document type segmented: Client agreement / Purchase order / Mandate letter / Email approval.
  - Reference number (placeholder "e.g. PO-DI-44817"), Valid from (date), Valid till (date).
  - Validity hint (`agrCover`): empty → "Must cover every session, `${first}` to `${last}`."; errors: "Add the dates this agreement is valid for." / "The end date is before the start date." / "It starts `${from}`, after the first session on `${first}`." / "It ends `${till}`, before the last session on `${last}`."; ok "Covers every session, `${first}` to `${last}`." (green).
  - File: drop zone "Signed document" / "PDF or image, up to 10 MB." + `Choose file`; when attached: file chip "`${file}`" / "PDF, 412 KB, uploaded just now" + `Remove`.
  - Note textarea "Note for Finance and Audit (optional)", placeholder "Anything they should know" (v1) / "What changed since the last version".
  - Primary `Send to Finance and Audit`; while amending also ghost `Cancel amendment`.
  - Submit validation toasts: "Add the reference number" (focus field); the agrCover message; "Attach the signed document". Success: toast "Sent to Finance and Audit. They review at the same time."; history "Version `${v}` sent to Finance and Audit".
- **Approvals card** (after sending): header "Approvals" + "`${type} ${ref}`, version `${ver}`". Two reviewer cards (Finance – Neeraj Gupta, Audit – Kavita Rao): avatar (green approved / red rejected), team, name, pill "Approved" / "Sent back" / "Reviewing". Rejected shows quoted reason. Line: "Approved `${yesterday}`, version `${n}`" / "Sent back …" or "Got it `${today}`. Usually replies within 1 working day." File chip "Valid `${from}` to `${till}`" + `View`.
- **Banners** by agrState:
  - draft (first time): "Venue, trainer travel and stay, and workbooks unlock once Finance and Audit both approve this agreement."
  - draft, version > 1: "Upload the corrected document as version `${ver}`. It goes to both Finance and Audit again, with their earlier comments attached."
  - draft while amending: "You’re preparing amendment version `${ver}`. Version `${approvedVer}` stays in force until this one is approved, so nothing already unlocked is paused."
  - review: **"Finance approved. Waiting for Audit."** / **"Audit approved. Waiting for Finance."** / **"With Finance and Audit."** + "They review at the same time. You’ll be told the moment either replies."
  - one-rejected: **"`${Finance|Audit}` sent it back."** + ("Audit approved, but the document needs fixing first." | "Audit hasn’t replied yet; you don’t need to wait." — mirrored for Finance) + "Read the comment below, then upload a corrected version." + primary `Upload a corrected version`.
  - both-rejected: **"Both Finance and Audit sent it back."** "Fix both comments below in one corrected version." + `Upload a corrected version`.
  - approved: **"Approved by Finance and Audit, and locked."** "Valid `${from}` to `${till}`. Venue, trainer travel and stay, and workbooks are unlocked." + `Request an amendment`. If a session now falls outside validity: warn **"A session is now outside the approved validity."** `${cover msg}` "Request an amendment so Finance and Audit can approve the new dates."
- **History** (collapsible "History (`${n}`)"), newest first: dot by kind, title, "`${date}`: “`${reason}`”".

### 9.4–9.6 Learning journey: Sessions / Content / Assessments (`journeyBuilder`)
All three rail steps render the same builder with a different **lens**; layout is `.wide` (no side column).

**Header**: icon cal, `h1` "Learning journey", why "Design the path participants follow, from their first login to the certificate. Click any step to edit it." Lens switch (each with its own status dot): `Schedule` (sessions) / `Content and e-kits` (content) / `Assessments` (assess) — switching lenses = navigating to that step.

**Sticky summary bar** (`#jsum`): "`${n}` sessions", "`${n}` assessments and check-ins", "`${Xh Ym}` of learning", "`${first}` to `${last}`"; then either warning button "`${n}` step(s) need(s) details" (jumps to first incomplete session) or "✓ Every step has its details". Right: view segmented `Build` / `Journey map` / `Participant view`, and `Full view` / `Exit full view` toggle (toast "Full view. Press Esc or Exit full view to go back.").

**Lens-specific top (Build mode only)**:
- sessions (if any live session): quick bar "Same start time for every live session?" + time input + `Apply to all` (toasts "Pick a time first" / "Start time set for `${n}` live session(s)").
- assess, unanswered: card **"Will participants take any assessments or check-ins?"** / "Add them as steps on the path. If not, this part stays out of your way." Options: **Not for this program** — "No tests, 360s, surveys or check-ins." (→ assess = none/skip) | **Yes, add them** — "Opens the options on the path." (→ assess = yes, opens the add picker in Pre; toast "Pick where assessments go on the path").
- assess = none: note "This program has no assessments or check-ins." + `Add some`.

**Build mode – the path** (`ol.jpath`), vertical timeline with date column + type node + card:
1. Fixed start: "Start" / **Invitation and login** / "Welcome email with login details goes out the day before" (dated first−1; clicking goes to Invites).
2. Three phases: "Before the program" (Pre), "During the program" (During), "After the program" (After), each with "`${n}` step(s)", its stops sorted by date, then an **Add a step here** row.
3. Fixed end: "Finish" / **Certificate** / "Goes to everyone who completes every step" or "Goes out after the last session" (dated last+7; clicks to Feedback).

Stop types (`jStops`): sessions; assessments when ans.assess = yes — multiPre (first During date −3), pre (−1), post (last During date +1), multiPost (+21); check-ins from `plan` (first `checkins` entries).

**Session card** (collapsed): type label (Self-learning / Virtual session / In-person session, colour-coded), name, "`${Thu, 12 Nov}`, `${9:30 am}`, `${dur}`", chips: "`${n}` items for participants", "E-kit, `${n}` items" (not self-learning), "Link ready" / "Needs a link" (virtual), venue name / "Venue pending" (in-person), attached assessment. Chips relevant to the current lens are highlighted. If incomplete: pill "Needs a start time" / "Needs a joining link"; card gets `needs` styling.
Expanded card tabs (default tab follows lens):
- **Details**: Name; Part of the journey (Before/During/After the program); Type; Date; Start time (live only, highlighted if missing) or "Opens: Any time that day"; Length (30 min … 8h 00m); "Platform and link" (Virtual: platform select Zoom/Client link/Teams + `Copy links` if link exists, else `Create link` or for Client link `Add link`) or "Where" (In-person: link to Venue step showing venue name or "Set on the Venue step"; Self-learning: "In LearnNext").
- **Content** ("Content and e-kit" for live sessions): "What participants get" and "Facilitator e-kit" lists; each item has an include checkbox and a "Can download" toggle chip (participant default on for non-kit items; trainer default on). Kit items = names matching deck/guide/slides/cards. `Add from content library` modal ("For `${session}`. Facilitator items go into the e-kit.", items tagged E-kit/Participants, `Add selected`; toasts "Tick at least one item" / "`${n}` item(s) added").
- **Assessment**: "Attach an assessment to this session" / "Opens when the session ends. Scores appear in the assessment reports." select None/Quiz/Knowledge check/Survey/Behavioural assessment; note "For assessments before or after the whole program, use “Add a step” in that part of the journey." Selecting one sets ans.assess = yes; toasts "`${x}` attached to this session" / "Assessment removed from this session".
- Footer: ghost `Remove this step` (modal "Remove “`${name}`”?" — "Its content and reminders are removed too." or after launch "Participants will be told it’s been removed."; `Remove session` / `Keep it`) and `Done` (collapse).

**Assessment card**: label "Assessment" or "360 feedback"; meta "Opens `${date}`, `${dur}` min, pass at `${pass}`%" or ", raters get 7 days". Expanded: type select (ASSESS list: Knowledge assessment, Behavioural assessment, EQ+ assessment, Quiz, Survey, Assessment without score, AFHP assessment, IOC assessment; 360: Managerial Effectiveness 360, Coaching Snapshot 360, Leadership Behaviours 360); for tests: Time limit (minutes), Pass score (%), Attempts allowed, Reports switch "Participants can download", switches "Shuffle questions and answers", "Show the score when finished". 360 note: "Raters get the invitation on this date and have 7 days to respond."

**Check-in card**: "Check-in call" / "Check-in `${i}` with `${First}`" / date, time, length, platform; chip "Host and joining links created". Expanded: Date, Start, Length (30 min / 1h 00m / 1h 30m), Platform (Zoom/Teams/Client link); toast on change "Check-in saved. Links update automatically."

**Add a step picker**: Self-learning module, Virtual session, In-person session; + Assessment and 360 feedback (Pre and After only); + Check-in call (After only). New session defaults: names "New self-learning module" / "New virtual session" / "New in-person day", durations 1h/2h/6h, date = last in phase +1 (Pre) / +2, or defaults relative to program; card opens in Details. Toasts: "Step added. Give it a name and time." / "Step added. Venue and travel were added because it’s in person." / "Step added".

**Journey map mode** (`jMap`): metrics row (Learning time with live/self-paced split bar; Steps ready "`${n} of ${m}`"; Content items + e-kit count; People "`${n} of ${seats}`" participants + facilitator; Messages = active automatic emails, ", paused"). Timeline card ("Hover a stop for details, click to edit.") with Before/During/After bands, two lanes **Learning** (invite, sessions, assessments, check-ins, certificate) and **Operations** (automatic emails, facilitator travel in/back, "Workbooks needed at the venue", "Client sign-off needed by" first−3), weekly axis ticks and a Today marker; legend. Below: 3-column board per phase with tiles (missing details shown as "No start time"/"No joining link"). Actions: `Edit on the path`, `Participant view`, `Copy link to share` (toast "Journey link copied. People with access see it read-only."), `Print or save as PDF`.

**Participant view** (`jPreview`): note "This is what `${First participant}` sees in LearnNext. Steps unlock on their date." Path with lock icons for future stops; lines like "Opens `${date}`, about `${dur}`", "Live on `${date}` at `${time}`, Zoom" + disabled `Join session` "Opens 15 minutes before", "In person on …, `${venue}`"; assessment "Take it any time that day" / "Invite your raters"; end "Your certificate".

**Done bars (Build mode)**: content lens → doneBar "Content and e-kits look right", hint "Checked every session’s content and e-kit?"; assess lens with ans = yes → doneBar "Assessments are set". Sessions has no doneBar (auto-computed).

**Session edits**: changing date/time/type runs `impactOf` (§16). Type → Self learning clears time; → Virtual defaults platform Zoom. Toasts on in-person appearing/disappearing: "Saved. Venue and travel steps were added because this session is in person." / "Saved. Venue and travel are no longer needed." Link actions: `Create link` → "Links created: a host link for the facilitator and a joining link for participants"; Client link modal "Add the client’s meeting link" (validation "That link looks incomplete. Paste the full meeting link.", success "Meeting link saved"); `Copy links` → "Host link and participant link copied".

### 9.7 Facilitators (`facilitators`)
- Question card **"Who delivers this program?"** / "This decides whether trainer travel and the facilitator debrief appear. You can change it any time before launch." Options:
  - **A BYLD facilitator** — "We’ll show who is free on your live dates."
  - **The client’s own trainer** — "No BYLD travel or fees to arrange."
  - **No facilitator** — "Fully self-paced."
  - Non-BYLD answer clears trainers; toast "Saved. Travel and the debrief are no longer needed."
  - Unanswered: link "Not sure yet? Decide later" → toast "Okay. We’ll remind you on `${due or today+2}`."
  - client/no: empty "Nothing to arrange here" + "The client’s trainer delivers this program, so there’s no BYLD facilitator, travel or debrief to manage." / "This program is fully self-paced."
- If BYLD:
  - **What you need**: "Facilitators for this program" / "Most Standard Programs need one." (1/2); "Add a co-facilitator" / "For larger groups or in-person days with breakouts." (switch); "Show certified facilitators only" / "Certified for `${program}`." (switch); "What the client sees on the facilitator profile" / "Shown when you share the profile for approval." chips Personal details, Score, Reviews, Industry, Experience.
  - **Facilitator(s) for this program** (when assigned): avatar, name (+ "Co-facilitator" chip beyond count), "industry, exp, rated X of 6, based in City"; pill "Confirmed" or "Request sent"; ghost `Change` (modal "Change facilitator?" — "`${name}` will be told they’re released." + " Any travel bookings go back to Logistics to cancel." if booked; `Release and choose again` / `Keep ${First}`; toast "Facilitator released"). `Find another` / `Find a co-facilitator` if short. If a confirmed outstation trainer and in-person: note "`${First}` is based outside Delhi NCR, so travel and stay is set up on the Logistics chapter." + `Go to travel`.
  - **Requests** (asks): header "Requests" + "`${n}` open" / "All answered".
    - waiting: pill "Waiting for a reply" + "Asked `${today}` by WhatsApp and email. A reminder goes at 6 pm if there’s no reply." + `Nudge`.
    - yes: pill "Said yes" + "Holding `${dates}` for you until `${hold date}`." + primary `Confirm ${First}` / ghost `Release`.
    - partial: pill "Can do `${n-1}` of `${n}` days" + "Not free on `${date}`. Move that session, add a co-facilitator, or ask someone else." + `Confirm anyway` / `Ask someone else`.
    - no: "Not available" / "Their calendar has been updated for these dates."; released: "Released" / "Told the slot is filled. Thanked for replying."; confirmed pill.
    - Closed asks in collapsible "Answered and released (`${n}`)".
  - **Who’s free for your dates** (finder; shown when fewer confirmed than needed or Find more): live days strip ("Add live sessions on the Learning journey first." if none) + "Outstation facilitators also need the day before for travel." Summary "`${a}` likely free, `${b}` partly free, `${c}` unknown, `${d}` busy. Facilitators are consultants, so this is a best guess until they say yes." Toggle "Hide/Show busy facilitators". Rows (sorted likely → partial → unknown → busy, then rating): checkbox (disabled if busy or already asked), name, "Certified" tag, meta, source line (e.g. "From their Google Calendar, synced 2 hours ago", "Marked by `${First}` in the trainer portal, `${n}` days ago", "Hasn’t shared availability yet", "Noted by you after a call, …"), "Prefers: …", summary label ("Likely free", "Free on 2 of 3 days", "Busy", "Asked"…), per-day chips Free/Busy/Maybe/No info (plane icon for travel day), link `Note availability` (modal "Note `${First}`’s availability" — "For when they told you on a call or a message. It’s saved for every program, marked as noted by you." Free/Maybe/Busy per date; toast "Availability saved"). Empty: "No one matches. Show busy facilitators or turn off “Certified only”." Sticky bar: "Tick one or more facilitators to ask them together." / "`${n}` selected. The first yes gets a 48-hour hold." + primary "Ask `${n}` by WhatsApp and email". Collapsible "How availability is worked out" (BYLD bookings always count incl. travel day; their calendar = free/busy only; what they marked, >30 days = unknown; notes and replies are reused).
  - Monthly check-in note: "Monthly availability check-in went out `${date}` on WhatsApp. `${n}` of `${total}` facilitators replied. The next one goes out 1 Dec." + `Nudge the ${n} who haven’t`.
  - **Brief for the facilitator** (pill "Recommended" if empty): "What the client wants from this program. Shared with the facilitator when they accept." Textarea placeholder "e.g. Managers avoid tough feedback with senior reports. Use sales scenarios. Keep slides light; the CHRO joins the last hour." Toast "Brief saved and shared with the facilitator".
  - Note: "Facilitator fees, the feedback incentive bonus and the client rate are agreed in the Finance module."
- Actions/toasts: ask → "Asked `${A and B}`. The first yes gets a 48-hour hold."; reply yes → "`${First}` said yes. Dates are held for 48 hours."; partial → "`${First}` can do most days. Decide what to do with the one they can’t."; no → "`${First}` isn’t available. Their availability has been updated."; confirm → "`${Name}` confirmed." + " `${n}` other(s) was/were told the slot is filled." (auto-releases open asks once enough are confirmed) + " Travel and stay is ready to set up." (outstation & in-person); release → "`${First}` released and thanked".

### 9.8 Participants (`participants`)
- Card "`${n}` of `${seats}` seats filled" / "Seats come from the CRM opportunity." + buttons `Add from client list`, `Import from Excel`, `Sign-up link`; progress bar.
- **Before you add people**: "Who receives the invitation?" / "Participants get their own login, or the client contact forwards it." (Participants / Client contact); "Email is required" / "Needed for login details and reminders." (switch); "Mobile number is required" / "Turn on if you’ll send WhatsApp reminders." (switch).
- Inline add row: Full name, Work email (" (optional)" if not required), Mobile (optional unless required), `More fields` → Department, Designation, Employee code; dark `Add`. Validation toasts: "Add a name first"; "Email is required for this program. Check the address and try again."; "Mobile is required for this program. Enter a 10-digit number."; "`${email}` is already on the list". Success "`${name}` added".
- Search (when > 6): "Search `${n}` participants by name, email, team or code"; no match "No one matches “`${q}`”."
- Table: Person (name, designation or "No designation"), Contact (email, phone or "No mobile"), Team (dept or "No department", code or "No employee code"), Invitation ("Goes out `${first−1}`" / after launch "Welcome email sent"), actions copy login link (toast "Login link for `${First}` copied") and archive (toast "`${name}` archived. Restore them from the Archived list."; also clears the manual done flag). Shows 8, `Show all ${n}` / `Show fewer`. Collapsible "Archived (`${n}`)" with `Restore`.
- Empty: "No participants yet" / "Pick people from the client’s list, import their Excel sheet, add people one by one, or share the sign-up link."
- **Add from client list** modal: "Add from `${client}`’s list" / "People from this client’s earlier programs. Tick who joins this one."; empty "Everyone on the client’s list is already in this program."; toasts "Tick at least one person" / "`${n}` added from the client list".
- **Import from Excel** modal "Check before importing" / "participants_`${tag}`.xlsx, `${n}` rows"; per-row status Ready / Missing email / Already on the list; "Rows with problems are skipped. Fix them in the sheet and import again, or add them by hand."; `Import ${n} people`; link `Download the sample sheet`. Toast "`${n}` participants imported. 2 rows skipped."
- Sign-up link toast: "Sign-up link copied. Anyone with it can join until the program starts."
- **Send a reminder** card ("For a session, to everyone or only people who haven’t started.") → modal: About (session select), Send to Everyone / Not started yet, message prefilled "Hi {{Participant name}}, a quick reminder to complete your pre-work before the session. It takes about 20 minutes." Toast "Reminder sent to all `${n}` participants" / "…people who haven’t started", or if paused "Emails are paused for this program. The reminder will go when you resume."
- Footer when not done: "Fewer people than seats? Mark the list complete and we’ll stop reminding you." + dark `That’s everyone`; when done, standard doneBar (Reopen).

### 9.9 Venue and room (`venue`) — gated
- locked → lockedView. skip → "No venue to arrange" / "Every session is virtual or self-paced. If you change a session to in person, this step comes back on its own."
- Question **"Who arranges the venue for `${first in-person session name}`, `${date}`?"** / "If the client arranges it, we send `${First}` a short form and remind them until it’s filled." Options **The client** — "Usually their office or training room." | **BYLD** — "Logistics books a hotel or training centre."
- Client, not yet requested: "`${Contact}` gets a form for the address, room, contact and setup time." + dark "Ask `${First}` for details" → status waiting; toast "Request sent to `${name}`".
- Client, requested: wait note **"Waiting on `${name}`"** "since `${date}`. A reminder goes out tomorrow at 10:00. You’ll be told when they reply." + `Nudge now` + link "I have the details, I’ll enter them" (switches to manual form).
- Details form (BYLD, confirmed, or manual): Venue name ("e.g. Demo International, Tower B"), Room ("e.g. Training room 4"), Address, City/State/Pincode/Country, Venue phone, On-site contact ("e.g. Reception, Tower B"), Room ready by (time; hint "Session starts at `${time}`" or "a time you haven’t set yet"). `Save venue` (validation "Add the venue name to save"; toast "Venue saved and shared"). When confirmed: good note "Shared with the facilitator and Logistics. They see changes as soon as you save." and edits toast "Saved and shared with the facilitator and Logistics".
- Room setup card ("Sent to whoever arranges the room"): switches Projector with HDMI; Sound system or speakers; 8 to 10 ft screen; Lapel microphone; Round tables for 5 to 6 people; Two flip charts with markers.
- Client reply (simulated) toast: "Venue details received and shared with the facilitator and Logistics".

### 9.10 Trainer travel and stay (`travel`) — gated
- locked → lockedView. skip "Nothing to book" with reason: "Every session is virtual or self-paced, so no one needs to travel." / "There’s no BYLD facilitator for this program." / "The facilitator is local to the venue, so there’s no travel or hotel to book." todo "Starts when a facilitator confirms" / "Once someone accepts, you’ll brief them here and Logistics books against their preferences." + `Go to Facilitators`.
- Intro note: "You send a brief, the facilitator adds preferences, Logistics books and uploads tickets. Once you share it, everyone sees the same itinerary. Expense amounts and reimbursements are settled in Finance."
- One card per travelling confirmed trainer: avatar, name, "Travelling from `${city}` to `${venue city}`", status pill; 5-step stepper **Brief · Preferences · Booking · Your review · Shared**.
  - Stage 0 (you): "Intercity trip, `${from}` to `${to}`."; Arrive by (default day before first in-person; hint "Day before `${session}`"), Return on (default session day); "Hotel needed" / "Off if the facilitator stays with family or flies back the same day." switch; if hotel: Hotel budget (₹2,000 to ₹5,000 / ₹5,000 to ₹8,000 / ₹8,000 to ₹10,000 a night), Cancellation charges paid by (BYLD/Facilitator), Check-in time, Check-out time; Who books ("BYLD books everything" / "Facilitator books, BYLD reimburses"). Primary "Send brief to `${First}`" + "By WhatsApp and email". Toast "Brief sent to `${First}`".
  - Stage 1 (waiting on facilitator): **"Waiting on `${First}`"** "for flight or train, seat, meal, boarding time and ground travel preferences. Asked `${date}`. An automatic reminder goes out tomorrow at 10:00." Summary Arrive/Return/Hotel. `Nudge now`. On reply toast "`${First}`’s preferences are in. Logistics has been asked to book."
  - Stage 2 (waiting on Logistics): preferences grid (Flight, Seat, Meal, Return, Hotel, Ground travel) + **"With Priya Nair (Logistics)"** "to book within one working day. You’ll be asked to review once tickets and vouchers are uploaded." `Nudge Logistics`. On booking toast "Bookings uploaded. Review and share them."
  - Stage 3 (you): "Bookings to review" itinerary list (flight / cab / hotel / return with E-ticket / Voucher tags) + primary `Approve and share itinerary` (toast "Itinerary shared") / ghost `Ask Logistics to change something` (back to stage 2, toast "Sent back to Logistics").
  - Stage 4 (done): "Shared itinerary" + good note "Visible to you, `${First}`, Logistics and `${client First}`. If a session date moves, Logistics is asked to rebook automatically."
- Moving an in-person session date resets any trainer at stage ≥ 2 back to stage 2 with no booking (rebook).

### 9.11 Workbooks (`workbooks`) — gated
- locked → lockedView.
- Question **"Does this program need printed workbooks?"** / "Usually yes for in-person days. Digital workbooks are already in Content and kits." Options **Yes, print them** — "Logistics prints and ships them." | **No** — "Digital only." (toast "Saved. Workbooks are marked not needed.")
- If yes: Deliver to (Venue / Facilitator), Spare copies (number), Total workbooks (read-only = participants + spares; hint "`${n}` participants plus spares"); line "Needed by `${day before first in-person}` at `${venue}`" / "at `${First}`’s address on file".
  - todo: dark `Request dispatch from Logistics` → waiting, toast "Request sent to Logistics".
  - waiting: **"With Priya Nair (Logistics)."** "The count updates for them if you add more participants." + `Nudge Logistics`.
  - done: "Dispatched by courier, tracking ID BD 7712 3409 88. Expected `${in-person −3}`."
  - Leftover copies: "Send leftovers to" (BYLD office / Keep with client); "Who handles the return" (Facilitator carries them / Logistics collects).

### 9.12 Invites and reminders (`invites`)
- "Pause all emails for this program" / "Use it for demos, or while the participant list is still changing." switch; when paused warn "Nothing will be sent until you turn this off. Scheduled messages wait and go out when you resume." Toasts "All emails paused" / "Emails resumed".
- **What participants get, and when** ("Dates follow your sessions") — each row date (or "Auto"), name, audience, on/off switch (`COMMS`):
  - Welcome and login details — first−1 — Participants (or "Client contact" if inviteTo = spoc)
  - Pre-work reminder — first+2 — Participants who haven’t started
  - Reminder with venue and timing for `${in-person session}` — that date −1 — Participants and facilitator (only if in-person)
  - Joining link for `${virtual session}` — that date −1 — Participants and facilitator (only if virtual)
  - Feedback request — Auto — After each live session
  - Certificate — last+7 — Participants who complete
- **Welcome email**: Subject field (default "Welcome to `${program}`"); preview with merge fields: "Hi [Participant name], You’re enrolled in **`${program}`**, starting [Start date]. Your pre-work opens that day in LearnNext. Username: [Username] Set your password: [Activation link] See you there, The BYLD team". Caption "Only the highlighted parts change per person".
- **Who gets notified** ("In-app and email alerts for the people running the program"): matrix events × roles (You, Facilitator, Client, Logistics, Brand head) as toggle chips. Defaults: Program created → You, Brand head; Participants added or removed → You, Client; Learning journey ready → You, Facilitator, Client; Facilitator assigned or changed → You, Facilitator, Client; Travel, stay or venue updated → You, Facilitator, Logistics; Workbooks dispatched → You, Logistics, Facilitator; Feedback submitted → You, Facilitator; Program finished → You, Brand head, Client, Facilitator.
- doneBar "Messages and alerts look right", hint "Check this once and everything runs on its own."

### 9.13 Feedback and certificate (`feedback`)
- Feedback card: "Feedback form" / "Sent after each live session." (BYLD standard / Client’s own); "Facilitators participants rate" / "Each gets their own scores in the report." (chip per confirmed trainer, default on); "Ask for written comments" / "Adds an open question at the end."; "Ask the client contact for feedback too" / "A short form for `${contact}` after the last session." → "Client rating scale" (1 to 5 / 1 to 7 / 1 to 10); "Feedback link and QR code" / "For the facilitator to show on screen." `Copy link` (toast "Feedback link copied").
- Certificate card: template tiles Classic / Modern / Minimal; "What’s printed on it" / "Name and program are always included." chips Certificate ID, Completion date, Designation, Facilitator signature, Author signature, CHO signature (defaults: ID, date, facilitator sig, CHO sig on); "Only after all sessions are complete" / "Otherwise it goes out after the last session to everyone who attended." switch; "See it with a sample participant" `Preview certificate` (modal "Certificate of completion", sample name Aditi Sharma, "has completed **`${program}`**", date, signatures, "Certificate ID LN-2026-004812", `Close preview`).
- doneBar "Feedback and certificate are set".

### 9.14 Readiness check (`golive`) — see §12
### 9.15 Attendance and debrief (`delivery`) — see §13

---

## 10. Hand-offs, nudges and reminders

- Every waiting state names **who** holds it and **since when**; shown in rail subline ("Waiting on `${First}`"), side "Waiting on", Overview "With other people" ("Reminded every morning at 10:00"), and the global Reminders page ("LearnNext reminds them every morning until they reply").
- **Nudge** (`nudge` action) anywhere: logs "Nudged `${who}`" and toasts "Reminder sent to `${who}` by WhatsApp and email". Buttons: "Nudge now", "Nudge", "Nudge Logistics", "Nudge `${First}`".
- Automatic reminder copy: venue/travel "A reminder goes out tomorrow at 10:00."; facilitator asks "A reminder goes at 6 pm if there’s no reply."; sign-off "Reminded daily until they reply."
- Owner reminders: tasks surface on Home/Reminders from 7 days before due (`kind:'you'`); can be snoozed "Remind me tomorrow" (toast "Snoozed until tomorrow" / "Brought back"). Reminders page lede: "Due dates are worked out from each program’s session dates. Tasks show up here a week before they’re due, so you never have to keep them in your head."
- "Decide later" (facilitators): "Okay. We’ll remind you on `${date}`."
- Preview/simulation buttons (class `sim`, labelled "Preview: …") stand in for the other party's reply in the prototype; in production these are real events from other roles.

---

## 11. Approval gating (agreement)

- `agrState`: draft (status none/draft) → review → approved, or one-rejected / both-rejected (from reviewer states). Finance and Audit review **in parallel**.
- **Gate**: venue, travel, workbooks show `locked` until the agreement has been approved at least once (`approvedVer > 0`). Everything else proceeds normally. Locked steps count as blockers for launch, and are skipped by "Up next".
- Approval: when both approve → status approved, approvedVer = ver, history "Version `${v}` approved and locked", celebration **"Agreement approved"** / "Venue, trainer travel and stay, and workbooks are now unlocked." One approval: toast "`${Team}` approved. Waiting for `${Other}`."
- Rejection: reason stored and shown; toast "`${Team}` sent it back. Read the comment and upload a corrected version." Sample reasons: Finance "The PO value doesn’t match the opportunity value in CRM. Please attach the revised PO."; Audit "The document isn’t signed by the client’s authorised signatory." / seed "The PO is valid till 20 Nov, but the last session is on 26 Nov. Upload an extended PO or a validity extension letter."
- **Revise** (`Upload a corrected version`): ver+1, back to draft, file and note cleared; history keeps comments.
- **Amendment** (`Request an amendment`): snapshot previous approved values, ver+1, draft; toast "Amendment started. Version `${approvedVer}` stays in force meanwhile." Unlocked steps stay unlocked and agreement counts as done while amending. `Cancel amendment` restores snapshot (toast "Amendment cancelled").
- Validity watch: if session dates move outside an approved agreement's validity, the agreement step flips to `you` ("Amend the agreement: a session is outside its validity") with the warn banner.

---

## 12. Launch / readiness check (`golive`)

- Not launched: head (who "You") → card titled "`${n}` thing(s) before you can launch" or "Everything is ready". One row per REQ step: dot, name, sub ("Unlocks after agreement approval" / "Not needed for this program" / "Done" / "Waiting on `${who}`" / youTitle) + `Go` unless done.
- If client sign-off required: row **"Client sign-off on the learning journey"** — none: "Send the sessions, dates and facilitator to the client to approve." + dark `Send for sign-off` (toast "Sent for sign-off"); requested: "Sent to `${contact}`. Reminded daily until they reply." (waiting dot); done: "Signed off by `${contact}`" (toast on approval "Client signed off the learning journey").
- **Recommended** card ("Won’t stop the launch"): "Write a brief for the facilitator" (BYLD fac, empty brief), "Decide on assessments" (assess unanswered — note: unanswered assess is still a blocker as it's `todo`).
- Footer: "Launch unlocks when every item above is done or not needed." / "Launching sends invitations on their scheduled date and opens the program in LearnNext." + primary `🚀 Launch program` (disabled while blockers).
- Launch: launched = true, log "Launched the program", celebration "**`${name}` is live**" / "Invitations go out on schedule. Nicely done."
- Launched view: good note "`${name}` is live. Invitations, reminders and feedback run on schedule." + card "Changing things after launch" / "You can still edit any step. If a change affects someone (a date, a venue, a facilitator), we show who before saving and notify them. Commercial changes go to Finance in their module."

---

## 13. After delivery (`delivery`)

- Before launch: status `later`; empty "Opens once the program is live" / "Here you’ll see attendance for each session, collect the facilitator’s debrief, open reports and close the program out."
- After launch:
  - If completed: good note "Program closed. Reports stay available for `${access}`."
  - **Sessions**: each with dot (done if past), name, "date, type", "`${n-1} of ${n}` attended" or "Upcoming".
  - **`${First}`’s debrief** (if a trainer) with Done/Waiting pill; three questions: "What challenge is the client facing that came up in the room?", "Did anyone show interest in other BYLD programs or services?", "Who should Sales follow up with, and why?" — answers or "Not answered yet". Switch "Send answers to BYLD CRM as leads" / "Goes to `${bd}` as a follow-up on `${client}`." `Nudge ${First}`. On receipt toast "Debrief received and sent to `${bd}` in CRM" / "Debrief received".
  - **Reports** ("Live while the program runs"): chips Link access, Participant growth, Attendance, Assessment progress, Assessment scores, Knowledge, Behavioural, EQ+, Survey, Quiz, Feedback, Leads from debrief, Program manager, AFHP, IOC, Certificates issued (toast "Opening the `${name}` report").
  - **Testimonials**: "Photos and short videos from the sessions, for marketing." / "`${n}` photos or videos added." + `Add photos or videos`.
  - Footer (not completed): "You can close the program after the last session." / "You can close the program now or wait for the debrief." / "Sessions are over and the debrief is in." + dark `Mark program completed` (enabled only after last session). Completing marks debrief received; celebration "Program completed" / "`${name}` is closed. Reports stay open for `${access}`."
  - Note "Invoices, credit notes and PO updates for this program are in the Finance module."

---

## 14. Celebrations and toasts

- Toast: dark pill bottom-centre, check icon + message, 2.8s.
- Celebration card (`#cel`): confetti (16 bits in accent/done/wait colours), check badge, bold title + line, 4s.
- `checkCelebrate()` after every commit: compares the set of complete chapters (first 5 groups) with the previous snapshot (snapshot taken on opening the program, so no celebration on load). Newly completed chapter → "**`${Chapter}` is complete**" / "`${n}` of 5 chapters done. `${One more | N more}` and you’re ready to launch." or when all 5: "Every chapter is done. Run the readiness check and launch."
- Also celebrate: agreement approved, launch, program completed.

---

## 15. Program menu and cross-cutting actions

`⋯ Program` menu (in breadcrumbs row):
- **Duplicate program** — opens duplicate modal (copy options: Content and kits; Assessments and check-ins; Facilitator — "We ask them about the new dates as soon as you copy"; Venue and room; Messages, feedback and certificate; Participants — off by default, "as each batch is usually a new group"). Batch name auto-increments (Cohort A → Cohort B, Batch 1 → Batch 2); validation "Give this batch a name, like Cohort B." / "Use letters, numbers, spaces and hyphens only." / "“`${tag}`” is already used in this project. Try another name." / ok "This name is free to use."
- **Program calendar** — modal listing sessions, dated emails and check-ins grouped by month.
- **View as client** — read-only modal: "Read-only preview of `${contact}`’s view", sessions, "`${n}` participants enrolled, facilitated by `${name}`.", note "You see what the client sees without signing in as them, so nothing can be changed by mistake on their behalf."
- **Copy link** — toast "Program link copied".
- **Cancel program** (danger) — modal "Cancel `${name}`?" / "Reminders and emails stop. The facilitator and Logistics are told, and bookings go back to Logistics to cancel. Refunds and invoices are handled in Finance." Reason select: Client postponed, Client cancelled, Not enough participants, Facilitator unavailable, Other. Toast "Program cancelled. Everyone affected has been told." Cancelled programs produce no tasks, no nextBar, no journey map. **Restore program** → "Program restored".

---

## 16. Change impact (edits that affect others)

On change of a session's date, time or type (`impactOf`) — ignored for self-learning sessions unless type changes or program launched:
- each confirmed trainer (non-self-learning): "`${name}` is asked to confirm the new `${date|time|format}`"
- in-person date change and trainer travel stage ≥ 2: "Priya Nair (Logistics) is asked to rebook travel and the hotel"
- launched: "`${n}` participants get an updated calendar invite"
- in-person date change and venue confirmed: "`${contact}` is asked to hold the room on the new date"

If any impact: modal **"This change affects other people"** / "Moving “`${session}`” to `${new value}`. When you save, we’ll let them know:" + list + `Save and notify` / `Cancel`. Saved toast "Saved, and everyone affected has been told".

---

## 17. Visual summary (CSS)

- Palette (`:root`): ink/navy `#1C2B5E`, text `#2B3456`, muted `#646E90`, faint `#9AA1B9`, bg `#F4F6FA`, surface `#FFF`, surface-2 `#EEF1F7`, line `#E2E6EF`, line-strong `#C9D0E0`; accent orange `#F26522` (ink `#B5420B`, soft `#FEECE1`); done green `#2E8862` / `#E1F2E9`; wait blue `#4660C4` / `#E7EBFA`; bad red `#BF3838` / `#FBE7E7`. Journey type colours: virtual teal `#0B8A86`/`#DDF3F2`, assessment purple `#7C4DDB`/`#EFE8FC`. Dark-mode variants exist.
- Fonts: Inter (body), Poppins (display headings, ring %).
- Radii: cards 16px (padding 20px, 1px line border, no heavy shadow); buttons 10px, height 38px; pills 12px (height 24px, 12.5px text, soft-tint backgrounds per status); notes 12px; donebar/nextbar 14–16px; segmented controls `surface-2` track, radius 10px; option cards 12px with 1.5px border; empty states dashed 1.5px border, radius 16px; toggle chips (`chipt`) 16px radius outline; switches 42×24.
- Buttons: default outline; `primary` = accent orange fill; `dark` = ink fill (used for "Mark done", "Save", "Add", request actions); `ghost`; `sm`.
- Notes: neutral (surface-2), `wait` (blue soft), `warn` (orange soft), `good` (green soft), `bad` (red soft) — icon tinted.
- Rail: white panel, 1px right border, group headings 12.5px muted, items 14px/12px two-line with 24px status dots on a 2px vertical connector; active item surface-2 background + bold.
- Side: 13.5px headings, 13px activity rows, faint timestamps.
- Section heading: 46px icon tile (radius 14) + h1 + why (max 64ch) + pills row.
- nextBar: white card with 4px accent left border.
- Journey map: 46px circular chapter dots on a 4px track; done = green fill, current = accent ring with 6px soft halo.
- Print: rail/side/nav/menus hidden.

(Portal note: map these to the portal's existing tokens/components — see AGENTS.md and user memory on soft tints, halo-dot StatusBadge, no nested boxes, no page title blocks.)

---

## 18. Principles (PRIN) and field coverage (COVER)

### PRIN — "Why the flow works this way" (10 principles, each with the pain point it fixes)
1. **Start from the opportunity** — one CRM ID fills client, program, entity, seats, BD and contact. Fixes: same data entered in up to three places; Setup gear dead until OpportunityId verified.
2. **One workspace with a visible spine** — every step on one page, grouped, status always showing. Fixes: project list and program module split; 14+ tabs that appear and vanish.
3. **Ask each question where it matters** — "Who delivers this?" on Facilitators, "Who arranges the venue?" on Venue; the 30-setting pop-up is gone. Fixes: dense Program Setting form.
4. **Nothing locks without warning** — editable until launch; after that a change shows who it affects before saving and notifies them. Fixes: Program Setting locking at approval, read-only forms.
5. **Always know whose turn it is** — Needs you / Waiting on someone / Done / Not needed; hand-offs show who and since when. Fixes: Share buttons, phone calls, all 16 alerts off.
6. **The system remembers, not you** — due dates from session dates; others get daily reminders; home lists only what needs you today.
7. **Patterns and bulk edits** — programs start from a pattern; sessions edited in one place with bulk date/time. Fixes: four clicks per date, per-session modals.
8. **Steps that don’t apply step aside** — virtual-only has no venue/travel; adding an in-person session brings them back. Fixes: dead tabs.
9. **Approval gates spending, not setup** — agreement uploaded on the Agreement step, approved by Finance and Audit together; until both approve only venue, travel and workbooks wait. Fees/invoices stay in Finance.
10. **Plain-language messages** — errors say what clashed and how to fix; batch names accept numbers. Fixes: “Program already exists!”, “Please enter valid tag name”.

### COVER — "Field check" page
A table of ~95 fields from the current Standard Program setup, each mapped to where it lives in the new flow, with a status: **In setup** (in, done-green), **Finance module** (fin, wait-blue), **Other project type** (type), **Retired** (gone), **Open question** (q). Areas: Program row, Session, Content, Participants, Client contacts, Facilitators, Program setting, Agreement, Assessment, Check-in, Venue, Travel, Accommodation, Workbook, Alerts, Close-out, Client level. Notable mappings: trainer fees / incentive / client rate / SEZ / customisation charges / expense amounts / invoices / PO update → Finance; coaching and "Map trainers" → other project types; "Participant added by" and "Discussion allowed" retired; "NMP content" and assessment performer bands are open questions; "Is travel required" is worked out from facilitator city vs venue; "Client approval required" → Program basics + sign-off in Readiness check; TTT agreement → Agreement document type. Page has a filter row of status counts.

---

## 19. Builder notes / gotchas

1. **Statuses are computed, not stored** — only explicit "mark done" flags (`manual`) are stored for content, assess, participants, invites, feedback. Everything else derives from data (contacts present, sessions complete, trainer/ask states, travel stage, agreement state…).
2. **Agreement gate is "ever approved"**, not "currently approved": amendments don't re-lock venue/travel/workbooks. Locked steps are blockers and are skipped by Up next.
3. **Steps auto-skip**: venue/travel disappear (skip) with no in-person session; travel also skips for client/no facilitator or local (Gurugram/Delhi/Noida) trainers; assess skips on "Not for this program"; workbooks skip on "No". Skip counts as done for readiness.
4. **Due dates anchor to three dates**: first session, first in-person ("live") session, last session (DUE table). Tasks only surface as "Needs you" from 7 days before due; overdue turns rail sublines red.
5. **Sessions / Content / Assessments are one builder** with three lenses (and Build / Journey map / Participant view modes); the workspace goes wide (no side column) on these steps, with optional full view.
6. **Readiness = 13 REQ steps**; launch also requires client sign-off when "client needs to sign off" = Yes. Journey map shows 6 chapters (incl. Go live); celebrations count 5.
7. **Hand-offs always name a person and a date** and offer Nudge; other parties get automatic daily reminders (10:00), facilitator asks at 6 pm.
8. **Edits that affect people** (session date/time/type) show an impact modal before saving and notify them; in-person date moves send booked travel back to Logistics.
9. Commercial items (fees, invoices, expenses, POs) are deliberately out of the workspace — a Finance-module note appears on Basics, Facilitators, Travel and Delivery.
10. Everything in the prototype labelled "Preview: …" is a simulation of another role's action.
