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

**My Learnings** (`src/portals/participant/learnings/MyLearnings.jsx`)
- "Your projects" + Step-wise | Timeline toggle.
- Step-wise project cards:
  - plain white, no per-project glow;
  - neutral grey folder tile (size-9), name text-base, px-5 py-3.5, 44px ring, gap-3;
  - on xl screens folded projects sit two to a row; an open project spans the row;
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
  - "Materials · N of M opened" rows with a soft COLOURED icon tile per file type, name, "Type · size", tick once opened; rows have a 6px gap.
- Top-right action:
  - in-person = Directions;
  - virtual = Join meeting (secondary, like Directions), then "Joined";
  - self-paced etc. = Start / Continue, then "Completed".
- Self-learning completes ONLY when every file is opened. Opened files are tracked per file (`fileKey` in learnerApi, localStorage `ln.learner.viewed`).
- On phones the details open under the tapped step.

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
