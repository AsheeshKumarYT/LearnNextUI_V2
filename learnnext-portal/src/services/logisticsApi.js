/**
 * Logistics: what the Logistics team arranges for every upcoming program — the venue details, trainers' travel and
 * stay, printed workbooks — plus extra charges (cabs, courier, meals…). As in the old portal, it's all simply Logistics'
 * job (no per-item "Company / Client" choice). It reads and saves the SAME program workspace the Training Partner uses
 * (programWorkspaceApi), so both sides always see the same thing:
 *   - the Training Partner decides what's needed and sends briefs / dispatch requests;
 *   - Logistics records and books it here, and the Training Partner sees it done in the program's workspace.
 */
import { TRAINER_BOOKS, allProjects, programWorkspaceApi } from './projectsApi';

/** The trainer books their own travel and stay (the TP's brief said so) — Logistics books nothing for them */
export const trainerBooks = (trip) => trip.booker === TRAINER_BOOKS;
/** The trainer's travel preferences are in (the TP marked them received) — Logistics can book */
export const prefsIn = (trip) => trip.stage >= 2;

/**
 * One area's status for the list and the page: tone = done | todo | wait | none, plus the word(s) shown.
 *   done  added / booked / dispatched      (green)
 *   todo  Logistics has something to do    (amber)
 *   wait  someone else first               (grey)
 *   none  not needed                       (grey, faint)
 */
const S = (tone, label) => ({ tone, label });

const stepOf = (ws, key) => ws.chapters.flatMap((c) => c.steps).find((s) => s.key === key);

function venueStatus(ws) {
  if (!ws.journey.some((s) => s.type === 'inperson')) return S('none', 'Not needed');
  return ws.venue.details ? S('done', 'Added') : S('todo', 'To add');
}

/** Travel or stay over every travelling trainer */
function tripsStatus(ws, part) {
  if (ws.travelSkip) return S('none', 'Not needed');
  if (!ws.travel.length) return S('wait', 'No trainer yet');
  const all = ws.travel.map((t) => t.trip).filter((t) => part !== 'stay' || t.hotel);
  if (!all.length) return S('none', 'Not needed');
  // Trainers who book their own travel and stay leave nothing for Logistics
  const trips = all.filter((t) => !trainerBooks(t));
  if (!trips.length) return S('done', 'Trainer books');
  // Two tickets per trainer, as in the old portal: the journey there (travelBooked) and back (returnBooked)
  const legs = (t) => (part === 'travel' ? [t.travelBooked, t.returnBooked] : [t.stayBooked]);
  const total = trips.reduce((n, t) => n + legs(t).length, 0);
  const done = trips.reduce((n, t) => n + legs(t).filter(Boolean).length, 0);
  if (done === total) return S('done', 'Booked');
  if (done > 0) return S('todo', `${done} of ${total} ${part === 'travel' ? 'tickets ' : ''}booked`);
  // Nothing booked and no trainer's preferences in yet → waiting on the trainer
  if (!trips.some(prefsIn)) return S('wait', 'Waiting for trainer');
  return S('todo', 'To book');
}

function workbooksStatus(ws) {
  const w = ws.workbooks;
  if (w.need === 'no') return S('none', 'Not needed');
  if (!w.need) return S('wait', 'Not decided');
  if (w.status === 'done') return S('done', 'Dispatched');
  return S('todo', 'To dispatch');
}

/** The four areas' statuses (everything waits until the Training Partner's agreement is approved) */
function areasOf(ws) {
  if (stepOf(ws, 'venue')?.state === 'locked') {
    const wait = S('wait', 'Not open yet');
    return { locked: true, venue: wait, travel: wait, stay: wait, workbooks: wait };
  }
  return { locked: false, venue: venueStatus(ws), travel: tripsStatus(ws, 'travel'), stay: tripsStatus(ws, 'stay'), workbooks: workbooksStatus(ws) };
}

const AREAS = ['venue', 'travel', 'stay', 'workbooks'];

/**
 * Trips the Training Partner already has as booked (stage 3+ with bookings in — e.g. older or completed programs,
 * booked before Logistics recorded each ticket) count every part as booked, with no reference number
 */
const fillTrip = (t) => (t.stage >= 3 && t.booking ? { ...t, travelBooked: t.travelBooked ?? { ref: null }, returnBooked: t.returnBooked ?? { ref: null }, stayBooked: t.hotel ? t.stayBooked ?? { ref: null } : t.stayBooked } : t);
function withBookings(ws) {
  return { ...ws, travel: ws.travel.map((x) => ({ ...x, trip: fillTrip(x.trip) })) };
}

/** A list row: the program, its client, city and dates, and the four areas */
function row(raw) {
  const ws = withBookings(raw);
  const areas = areasOf(ws);
  const todo = AREAS.filter((k) => areas[k].tone === 'todo').length;
  const ready = !areas.locked && AREAS.every((k) => ['done', 'none'].includes(areas[k].tone));
  return {
    id: ws.program.id,
    projectId: ws.project.id,
    program: ws.program.program,
    project: ws.project.name,
    client: ws.project.client,
    city: ws.venueCity,
    start: ws.program.start,
    end: ws.program.end,
    areas,
    todo,
    ready,
  };
}

/** The program's page: the workspace plus the areas and the extra charges */
function page(raw) {
  const ws = withBookings(raw);
  return { ...ws, areas: areasOf(ws), charges: ws.charges ?? [], chargesMeta: ws.chargesMeta ?? {} };
}

/** Programs with an in-person day: upcoming ones soonest first, or completed ones (the old portal's Logistics Status
 *  filter: Upcoming / Completed) latest first */
async function inPerson(when = 'upcoming') {
  const programs = allProjects().flatMap((p) => p.programs.filter((g) => g.status === when).map((g) => [p.id, g.id]));
  const all = await Promise.all(programs.map(([p, g]) => programWorkspaceApi.get(p, g)));
  const dir = when === 'completed' ? -1 : 1;
  return all.filter((ws) => ws && ws.journey.some((s) => s.type === 'inperson')).sort((a, b) => dir * (new Date(a.program.start) - new Date(b.program.start)));
}
const upcomingInPerson = () => inPerson('upcoming');

/**
 * Demo: the first two programs in the list show every part of the page filled in (venue, a travelling trainer with
 * their preferences, hotel, workbooks, a charge) — the first with everything still to book, the second part-booked.
 */
let showcase;
export const ensureShowcase = () =>
  (showcase ??= (async () => {
    const [a, b] = await upcomingInPerson();
    const first = a && (await programWorkspaceApi.showcaseLogistics(a.project.id, a.program.id));
    if (b) await programWorkspaceApi.showcaseLogistics(b.project.id, b.program.id, { someBooked: true, skip: first ? [first] : [] });
  })());

/** One part of a trainer's trip, as a status: done (booked, or the trainer books it) / todo / wait (no preferences yet) */
function partStatus(trip, key) {
  if (trainerBooks(trip)) return S('done', 'Trainer books');
  if (trip[key]) return S('done', 'Booked');
  return prefsIn(trip) ? S('todo', 'To book') : S('wait', 'Waiting for trainer');
}

/** Every travelling trainer on an upcoming program, as rows for the Trips page and events for This week */
async function allTrips() {
  const list = (await upcomingInPerson()).map(withBookings).filter((ws) => !ws.travelSkip);
  return list.flatMap((ws) =>
    ws.travel.map(({ person, trip }, i) => ({
      id: `${ws.program.id}:${person.id}`,
      projectId: ws.project.id,
      programId: ws.program.id,
      program: ws.program.program,
      client: ws.project.client,
      venueCity: ws.venueCity,
      venue: ws.venue.details?.name ?? null,
      person,
      role: i === 0 ? 'Trainer' : 'Co-trainer',
      from: person.city,
      arrive: trip.arrive,
      ret: trip.ret,
      hotel: trip.hotel,
      going: partStatus(trip, 'travelBooked'),
      back: partStatus(trip, 'returnBooked'),
      stay: trip.hotel ? partStatus(trip, 'stayBooked') : S('none', 'Not needed'),
    })),
  );
}

const DAY_MS = 86400000;
/** "08:45" → "8:45 am" */
const clock12 = (t) => {
  const [h, m] = t.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
};
const dayStart = (d) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

export const logisticsApi = {
  /** Every travelling trainer's trip on upcoming programs (soonest first): going, return and hotel, each with a status */
  async trips() {
    await ensureShowcase();
    return (await allTrips()).sort((a, b) => new Date(a.arrive) - new Date(b.arrive));
  },

  /**
   * What happens over the next `days` days, as dated events (each linking to the program tab it belongs to): trainers
   * flying in and back, hotel check-ins, workbooks to be at the venue, and the in-person session days
   */
  async week(days = 7) {
    await ensureShowcase();
    const from = dayStart(new Date());
    const to = new Date(from.getTime() + days * DAY_MS);
    const within = (d) => {
      const x = dayStart(d);
      return x >= from && x < to;
    };
    const events = [];
    for (const t of await allTrips()) {
      const at = { projectId: t.projectId, programId: t.programId, program: t.program, client: t.client };
      const who = t.person.name.split(' ')[0];
      if (within(t.arrive)) {
        events.push({ ...at, id: `${t.id}:go`, date: t.arrive, kind: 'going', tab: 'travel', trainer: t.person.id, person: t.person, title: `${who} flies in`, detail: `${t.from} → ${t.venueCity}`, status: t.going });
        if (t.hotel) events.push({ ...at, id: `${t.id}:in`, date: t.arrive, kind: 'stay', tab: 'stay', trainer: t.person.id, person: t.person, title: `${who} checks in`, detail: `Hotel in ${t.venueCity}`, status: t.stay });
      }
      if (within(t.ret)) events.push({ ...at, id: `${t.id}:back`, date: t.ret, kind: 'return', tab: 'travel', trainer: t.person.id, person: t.person, title: `${who} flies back`, detail: `${t.venueCity} → ${t.from}`, status: t.back });
    }
    for (const ws of (await upcomingInPerson()).map(withBookings)) {
      const at = { projectId: ws.project.id, programId: ws.program.id, program: ws.program.program, client: ws.project.client };
      const areas = areasOf(ws);
      const days = ws.journey.filter((s) => s.type === 'inperson');
      days.forEach((s, i) => {
        if (within(s.date)) events.push({ ...at, id: `${ws.program.id}:day:${i}`, date: s.date, kind: 'session', tab: 'venue', title: s.name || `Day ${i + 1}`, detail: [ws.venue.details?.name ?? ws.venueCity, ws.venue.details?.readyBy && `room set up by ${clock12(ws.venue.details.readyBy)}`].filter(Boolean).join(' · '), status: areas.venue });
      });
      // Workbooks have to be at the venue the day before the first in-person day
      if (days.length && ws.workbooks.need === 'yes') {
        const by = new Date(dayStart(days[0].date).getTime() - DAY_MS);
        if (within(by)) events.push({ ...at, id: `${ws.program.id}:wb`, date: by.toISOString(), kind: 'workbooks', tab: 'workbooks', title: 'Workbooks due at the venue', detail: ws.venue.details?.name ?? ws.venueCity, status: areas.workbooks });
      }
    }
    const order = { going: 0, stay: 1, workbooks: 2, session: 3, return: 4 };
    return events.sort((a, b) => dayStart(a.date) - dayStart(b.date) || order[a.kind] - order[b.kind]);
  },

  /** Programs with an in-person day — 'upcoming' (soonest first) or 'completed' (latest first) */
  async list(when = 'upcoming') {
    await ensureShowcase();
    return (await inPerson(when)).map(row);
  },

  /** One program as Logistics sees it (null if it's gone) */
  async get(projectId, programId) {
    await ensureShowcase();
    const ws = await programWorkspaceApi.get(projectId, programId);
    return ws ? page(ws) : null;
  },

  /** The venue's details */
  async saveVenue(projectId, programId, details) {
    return page(await programWorkspaceApi.update(projectId, programId, 'venue', { details }));
  },

  /**
   * A trainer's trip: travelBooked { ref } (going) / returnBooked { ref } (coming back) / stayBooked { ref }. Once
   * everything for that trainer is booked, the trip moves on to the Training Partner's review.
   */
  async saveTrip(projectId, programId, facilitatorId, patch) {
    const ws = await programWorkspaceApi.get(projectId, programId);
    const raw = ws?.travel.find((t) => t.person.id === facilitatorId)?.trip;
    if (!raw) throw new Error('This trainer is no longer travelling for the program.');
    // Keep the bookings the Training Partner already had (undoing one ticket mustn't drop the others)
    const cur = fillTrip(raw);
    patch = { travelBooked: cur.travelBooked, returnBooked: cur.returnBooked, stayBooked: cur.stayBooked, ...patch };
    const next = { ...cur, ...patch };
    const allBooked = Boolean(next.travelBooked) && Boolean(next.returnBooked) && (!next.hotel || Boolean(next.stayBooked));
    // Everything booked → the Training Partner reviews and shares the itinerary (stage 3), even if Logistics booked it
    // before the brief went out; undoing a booking sends it back to Logistics (stage 2)
    if (allBooked && next.stage < 3) Object.assign(patch, { stage: 3, booking: true });
    else if (!allBooked && next.stage === 3) Object.assign(patch, { stage: 2, booking: null });
    return page(await programWorkspaceApi.updateTrip(projectId, programId, facilitatorId, patch));
  },

  /** Workbooks: status ('done' once dispatched), tracking */
  async saveWorkbooks(projectId, programId, patch) {
    return page(await programWorkspaceApi.update(projectId, programId, 'workbooks', patch));
  },

  /** Extra charges (the old portal's Miscellaneous, per trainer) — the whole list: [{ id, trainerId, what, amount }] */
  async saveCharges(projectId, programId, charges) {
    return page(await programWorkspaceApi.update(projectId, programId, 'charges', charges));
  },

  /** A trainer's charges settings: { reimburseBy: 'BYLD' | 'Client', shared: { at, via: ['sms' | 'email' | 'whatsapp'] } } */
  async saveChargesMeta(projectId, programId, trainerId, patch) {
    const ws = await programWorkspaceApi.get(projectId, programId);
    const cur = ws?.chargesMeta?.[trainerId] ?? {};
    return page(await programWorkspaceApi.update(projectId, programId, 'chargesMeta', { [trainerId]: { ...cur, ...patch } }));
  },
};
