/**
 * The Facilitator (trainer) portal's data: the SAME projects and program workspaces as the Training Partner
 * (projectsApi / programWorkspaceApi), narrowed to one trainer — the projects and programs they're on (confirmed, or
 * asked and not yet answered) — and seen from their side: each workspace step gets the trainer's own state (what they
 * have to do, or "With the Training Partner"), and the few things a trainer does write go back into that one
 * workspace, so the Training Partner and Logistics see them straight away:
 *   - answering a request to facilitate (accept / decline),
 *   - sharing travel preferences (→ Logistics can book),
 *   - the attendance-and-debrief answers after delivery.
 * Demo: the signed-in trainer is Lakshmi Narayanan.
 */
import { allProjects, programWorkspaceApi } from './projectsApi';
import { ensureShowcase } from './logisticsApi';
import { facilitatorStore, facilitatorsApi } from './facilitatorsApi';
import { trainerKitApi } from './contentApi';

export const TRAINER_ID = facilitatorStore.find((f) => f.name === 'Lakshmi Narayanan')?.id ?? facilitatorStore[0]?.id;
/** The signed-in trainer */
export const trainerMe = () => facilitatorStore.find((f) => f.id === TRAINER_ID);

/** The demo program with every step filled in (pinned first in the trainer's Projects) — { projectId, programId } */
let featured = null;

/**
 * Demo: the trainer's upcoming program that has Logistics' showcase (venue, bookings, co-trainer, charges) gets every
 * other step filled in too — brief, client contacts, sessions with times and links, the approval, participants,
 * invites, feedback, certificate and all bookings — so one program shows the whole trainer side.
 */
async function fillShowcase(ws) {
  const [pid, gid] = [ws.project.id, ws.program.id];
  const at = new Date(Date.now() - 3 * 864e5).toISOString();
  const domain = `${ws.project.client.name.toLowerCase().split(' ')[0]}.com`;
  // One save for every section (each separate save reloads the workspace, which made the first load slow)
  await programWorkspaceApi.updateMany(pid, gid, {
    facilitators: {
      brief: `Managers at ${ws.project.client.name} avoid tough conversations with senior reports. Use real scenarios from their plants and keep the slides light — lots of practice, little lecture.`,
    },
    ...(ws.contacts.length < 2 && {
      contacts: [
        { id: `${gid}-c1`, name: 'Ritu Malhotra', email: `ritu.malhotra@${domain}`, mobile: '9820012345', department: 'Learning & Development', designation: 'L&D Manager', main: true, source: 'crm' },
        { id: `${gid}-c2`, name: 'Sanjay Kulkarni', email: `sanjay.kulkarni@${domain}`, mobile: '9819912340', department: 'Human Resource', designation: 'HR Business Partner', main: false, source: 'crm' },
      ],
    }),
    agreement: { approvals: ws.agreement.approvals.map((a) => ({ ...a, status: 'approved', at })) },
    journey: ws.journey.map((s) => (s.type === 'virtual' ? { ...s, time: s.time ?? '10:00', link: s.link ?? `https://meet.learnnext.in/${ws.program.oppId}-204` } : s.type === 'inperson' ? { ...s, time: s.time ?? '09:30', venueSet: true } : s)),
    ...(ws.participants.list.length < 8 && { participants: { list: [...ws.participants.list, ...ws.clientPeople].slice(0, Math.min(ws.basics.seats, 18)), complete: true } }),
    assess: { answer: 'yes', done: true },
    invites: { done: true },
    feedback: { done: true, rateFacs: true },
    certificate: { done: true },
    signOff: 'done',
    launched: true,
  });
  // Everything for this trainer booked (going, return, hotel) → the trip is with the Training Partner to review
  const trip = ws.travel.find((t) => t.person.id === TRAINER_ID).trip;
  await programWorkspaceApi.updateTrip(pid, gid, TRAINER_ID, {
    stage: 3,
    booking: true,
    prefs: { going: 'Morning', back: 'Evening', airline: 'IndiGo or Vistara', seat: 'Aisle', meal: 'Vegetarian', arrival: 'Cab from the airport', departure: 'Cab to the airport', hotel: 'Close to the venue' },
    travelBooked: trip.travelBooked ?? { ref: 'IndiGo 6E 512 · K7QX2M' },
    returnBooked: { ref: 'IndiGo 6E 917 · P3LM8D' },
    stayBooked: trip.stayBooked ?? { ref: 'Trident BKC · 48213' },
  });
  featured = { projectId: pid, programId: gid };
}

/**
 * Demo set-up, once: the Logistics showcase (so the Hindalco program has its bookings and a co-trainer), plus one open
 * request for this trainer — an upcoming program that has no trainer yet now asks them.
 */
let demo;
/*
 * Speed: every workspace read / save waits a mock network delay (~0.5 s), so the set-up reads everything it needs in
 * ONE parallel round, then makes its independent saves (each on a different program) in a second parallel round —
 * the same end state as doing them one after another, in about a third of the time (the first load took ~5 s).
 */
const ensureDemo = () =>
  (demo ??= (async () => {
    await ensureShowcase();
    const mineNow = allProjects().flatMap((p) => p.programs.filter((g) => g.facilitator?.id === TRAINER_ID).map((g) => [p.id, g]));
    const lastDone = mineNow.filter(([, g]) => g.status === 'completed').sort(([, a], [, b]) => new Date(b.end) - new Date(a.end))[0];
    const target = allProjects()
      .flatMap((p) => p.programs.filter((g) => g.status === 'upcoming' && !g.facilitator).map((g) => [p.id, g.id]))
      .find(Boolean);

    // Round 1 — read: this trainer's upcoming programs, their latest delivered one, and the program that will ask them
    const [upcoming, doneWs, targetWs] = await Promise.all([
      Promise.all(mineNow.filter(([, g]) => g.status === 'upcoming').map(([pid, g]) => programWorkspaceApi.get(pid, g.id))),
      lastDone ? programWorkspaceApi.get(lastDone[0], lastDone[1].id) : null,
      target ? programWorkspaceApi.get(...target) : null,
    ]);
    // The program with Logistics' showcase gets every step filled; another upcoming trip waits for the trainer's travel
    // preferences (if that would be the showcase itself, the showcase's bookings win — as before)
    const show = upcoming.find((w) => w && w.charges?.length && w.travel.some((t) => t.person.id === TRAINER_ID));
    const asked = upcoming.find((ws) => ws && !ws.travelSkip && ws.travel.some((t) => t.person.id === TRAINER_ID && t.trip.stage >= 3));

    // Round 2 — save, side by side (each on its own program)
    await Promise.all([
      // One upcoming trip waiting for this trainer's travel preferences (brief sent yesterday, nothing booked yet)
      asked && asked !== show && programWorkspaceApi.updateTrip(asked.project.id, asked.program.id, TRAINER_ID, { stage: 1, askedAt: new Date(Date.now() - 864e5).toISOString(), prefs: null, booking: null, travelBooked: null, returnBooked: null, stayBooked: null }),
      // The latest delivered program's debrief still to send
      doneWs && programWorkspaceApi.update(lastDone[0], lastDone[1].id, 'debrief', { answers: null }),
      show && fillShowcase(show),
      // One open request: an upcoming program with no trainer yet asks this trainer
      targetWs &&
        !targetWs.facilitators.trainers.some((x) => x.id === TRAINER_ID) &&
        programWorkspaceApi.update(...target, 'facilitators', {
          who: 'byld',
          trainers: [...targetWs.facilitators.trainers.filter((x) => x.state !== 'asked').map(({ id, state, at }) => ({ id, state, at })), { id: TRAINER_ID, state: 'asked', at: new Date(Date.now() - 864e5).toISOString() }],
        }),
    ]);
  })());

/** This trainer on a workspace: { state: 'confirmed' | 'asked' | …, role } or null */
function seat(ws) {
  const confirmed = ws.facilitators.trainers.filter((x) => x.state === 'confirmed');
  const mine = ws.facilitators.trainers.find((x) => x.id === TRAINER_ID);
  if (!mine || mine.state === 'declined') return null;
  const i = confirmed.findIndex((x) => x.id === TRAINER_ID);
  return { state: mine.state, role: i > 0 ? 'Co-trainer' : 'Trainer' };
}

/**
 * Each step as the trainer sees it. Steps the trainer acts on carry their own state; every other step is the
 * Training Partner's (or Logistics') work, shown as done or "With the Training Partner".
 */
function trainerSteps(ws, me) {
  const myTrip = ws.travel.find((t) => t.person.id === TRAINER_ID)?.trip;
  const delivered = ws.program.status === 'completed';
  const own = {
    facilitators: me.state === 'asked' ? { state: 'due', note: 'Your answer is needed', mine: true } : { state: 'done', note: me.role === 'Co-trainer' ? 'You’re the co-trainer' : 'You’re confirmed', mine: true },
    travel: !myTrip
      ? null
      : myTrip.stage === 1
        ? { state: 'due', note: 'Share your preferences', mine: true }
        : myTrip.stage === 0
          ? { state: 'todo', note: 'Brief not sent yet', custom: true }
          : myTrip.stage >= 3
            ? { state: 'done', note: myTrip.stage === 4 ? 'Itinerary shared' : 'Booked', mine: true }
            : { state: 'todo', note: 'With Logistics', custom: true },
    debrief: delivered ? (ws.debrief?.answers?.length ? { state: 'done', note: 'Debrief sent', mine: true } : { state: 'due', note: 'Your debrief is due', mine: true }) : { state: 'locked', note: 'Opens after delivery' },
  };
  const shots = ws.testimonials.images.length + ws.testimonials.videos.length;
  // Trainer-only steps from the old trainer portal, slotted in after a Training Partner step (only in this view —
  // the Training Partner's chapters and data are untouched): [after, key, label, state]
  const extras = [
    ['sessions', 'calendar', 'Program calendar', null],
    ['assessments', 'checkin', 'Check-in sessions', null],
    ['debrief', 'testimonials', 'Training testimonial', shots ? { state: 'done', note: `${shots} uploaded` } : { state: 'todo', note: 'Add photos or videos', custom: true }],
  ];
  const asTrainer = (s) => {
    if (own[s.key]) return { ...s, ...own[s.key], due: s.due };
    if (s.state === 'done') return { ...s, note: 'Done' };
    if (s.state === 'locked') return s;
    return { ...s, state: 'todo', note: 'With the Training Partner', custom: true, waiting: true };
  };
  return ws.chapters.map((c) => ({
    ...c,
    steps: c.steps.flatMap((s) => {
      const mine = asTrainer(s);
      // The calendar and check-in list follow the sessions they show
      const added = extras
        .filter(([after]) => after === s.key)
        .map(([, key, label, state]) => ({ ...(state ?? asTrainer(c.steps.find((x) => x.key === 'sessions') ?? s)), key, label, due: s.due, mine: false }));
      return [mine, ...added];
    }),
  }));
}

/** Training testimonials (the old portal's 5 photos + 5 videos per program), kept on the trainer's side by program id */
const testimonialStore = new Map();
const testimonialsOf = (programId) => testimonialStore.get(programId) ?? { images: [], videos: [] };

/** The trainer's other programs (the Program calendar's "Your other programs") */
const otherTrainings = (programId) =>
  allProjects().flatMap((p) =>
    p.programs.filter((g) => g.facilitator?.id === TRAINER_ID && g.id !== programId && g.start).map((g) => ({ id: g.id, name: g.program, client: p.client.name, start: g.start, end: g.end ?? g.start })),
  );

/** The workspace as the trainer sees it (or null if they aren't on it) */
function view(raw) {
  if (!raw) return null;
  const me = seat(raw);
  if (!me) return null;
  const ws = { ...raw, testimonials: testimonialsOf(raw.program.id) };
  const chapters = trainerSteps(ws, me);
  const flat = chapters.flatMap((c) => c.steps.map((s) => ({ ...s, chapter: { key: c.key, label: c.label } })));
  const mineOpen = flat.filter((s) => s.mine && s.state !== 'done');
  // The Training Partner's pick list of every facilitator isn't the trainer's business
  return { ...ws, facilitators: { ...ws.facilitators, pool: [] }, chapters, me, meId: TRAINER_ID, next: mineOpen[0] ?? null, todo: mineOpen.length, otherTrainings: otherTrainings(ws.program.id) };
}

export const trainerApi = {
  me: trainerMe,

  /**
   * The trainer's projects (same order as the Training Partner's list), each with only the programs they're on:
   * [{ ...project, programs: [{ ...program, me: { state, role } }] }]
   */
  async projects() {
    await ensureDemo();
    const projects = allProjects();
    // Only programs this trainer could be on: assigned to them, or still without a trainer (an open request may ask them)
    const maybe = projects.flatMap((p) => p.programs.filter((g) => !g.facilitator || g.facilitator.id === TRAINER_ID).map((g) => [p, g]));
    const seen = await Promise.all(maybe.map(([p, g]) => programWorkspaceApi.get(p.id, g.id).then((ws) => [p, g, ws])));
    const byProject = new Map();
    for (const [p, g, ws] of seen) {
      const me = ws && seat(ws);
      if (!me) continue;
      if (!byProject.has(p.id)) byProject.set(p.id, { ...p, programs: [], featured: false });
      const isFeatured = featured?.programId === g.id;
      byProject.get(p.id).programs.push({ ...g, me, todo: view(ws).todo, featured: isFeatured });
      if (isFeatured) byProject.get(p.id).featured = true;
    }
    return projects.filter((p) => byProject.has(p.id)).map((p) => byProject.get(p.id));
  },

  /** One program's workspace from the trainer's side (null if they aren't on it) */
  async program(projectId, programId) {
    await ensureDemo();
    return view(await programWorkspaceApi.get(projectId, programId));
  },

  /** Answer a request to facilitate: accept (→ confirmed) or decline */
  async answer(projectId, programId, accept) {
    const ws = await programWorkspaceApi.get(projectId, programId);
    const trainers = ws.facilitators.trainers.map(({ id, state, at }) => (id === TRAINER_ID ? { id, state: accept ? 'confirmed' : 'declined', at: new Date().toISOString() } : { id, state, at }));
    return view(await programWorkspaceApi.update(projectId, programId, 'facilitators', { trainers }));
  },

  /** Share travel preferences ({ going, back, airline, seat, meal, arrival, departure, hotel }) → with Logistics to book */
  async sharePrefs(projectId, programId, prefs) {
    return view(await programWorkspaceApi.updateTrip(projectId, programId, TRAINER_ID, { prefs, stage: 2, prefsAt: new Date().toISOString() }));
  },

  /** The debrief after delivery: the three answers (+ attendance note) */
  async saveDebrief(projectId, programId, answers) {
    return view(await programWorkspaceApi.update(projectId, programId, 'debrief', { answers }));
  },

  /** Training testimonial: the program's photos and videos, 5 of each ({ images?, videos? } — [{ id, name, size, type }]) */
  async saveTestimonials(projectId, programId, patch) {
    testimonialStore.set(programId, { ...testimonialsOf(programId), ...patch });
    return view(await programWorkspaceApi.get(projectId, programId));
  },

  /**
   * The trainer's kit library (the old portal's Program Kit): the program kits the Training Partner has assigned to
   * them (Facilitator details › Trainer content — the version, full or time-limited access), switched-off ones left
   * out, plus what they're certified for
   */
  async programKit() {
    const me = trainerMe();
    const kits = (await trainerKitApi.assignments(TRAINER_ID)).filter((a) => a.enabled && a.version);
    return { certifications: me?.certifications ?? [], kits };
  },

  /** One assigned kit's files (its version's Training material and Other resources) */
  async kit(programId, no) {
    const res = await trainerKitApi.get(programId, no);
    return res?.kit ?? null;
  },

  /**
   * Account details (the old portal's "My Account Details"): their approved KYC (facilitatorsApi.kyc) plus
   *   agreement — the terms the Training Partner set in Payment setup: effective date, day fee, feedback incentive,
   *     days to expire, flight classes and hotel stars allowed (demo: an active trainer's 12-month agreement ending on
   *     their agreement end date, on the usual terms),
   *   coachProfile — the coach profile PDF they uploaded (or null).
   */
  async account() {
    const f = await facilitatorsApi.kyc(TRAINER_ID);
    if (!f) return null;
    const lookups = facilitatorsApi.paymentSetupLookups();
    const end = f.agreementEnd ? new Date(f.agreementEnd) : null;
    const t = f.paymentSetup ?? { startDate: end ? new Date(end.getFullYear() - 1, end.getMonth(), end.getDate() + 1).toISOString() : null, dayFee: '15000', feedbackSlab: '5.40-6.00', flights: ['economy', 'premium'], hotels: ['3', '4'] };
    const slab = lookups.feedbackSlabs.find((s) => s.value === t.feedbackSlab);
    const agreement = {
      start: t.startDate,
      end: f.agreementEnd,
      dayFee: Number(t.dayFee),
      incentive: slab ? { range: slab.label, bonus: slab.bonus } : null,
      flights: lookups.flights.map((o) => ({ ...o, allowed: t.flights.includes(o.value) })),
      hotels: lookups.hotels.map((o) => ({ ...o, allowed: t.hotels.includes(o.value) })),
      file: { name: 'Facilitator-agreement.pdf', size: 248_000, type: 'application/pdf', url: '/samples/sample-document.pdf' },
    };
    return { ...f, agreement, coachProfile };
  },

  /** Changes part of their KYC (Account details' edit icons / row deletes) — see facilitatorsApi.updateKyc */
  saveKyc: (patch) => facilitatorsApi.updateKyc(TRAINER_ID, patch),

  /** Uploads (or replaces) their coach profile PDF */
  async saveCoachProfile(file) {
    coachProfile = file;
    await new Promise((r) => setTimeout(r, 400));
    return true;
  },
};

/** The trainer's uploaded coach profile (Account details › Coach Profile) */
let coachProfile = null;

/*
 * The trainer's own activity (Account details › Activity): what they did in this session (logged as they do it) on top
 * of a history drawn from their real demo data — requests accepted, programs delivered, debriefs sent, KYC approved,
 * sign-ins. Tickets they raised are added by the page (they live in the support store). Same entry shape as My
 * Profile's feed: { id, module, kind, verb, entity, detail, at }.
 */
const sessionLog = [];
// This visit's sign-in (Account details › Security shows it; the activity feed lists it)
const SIGNED_IN_AT = new Date(Date.now() - 25 * 60e3).toISOString();
// Demo sign-in history (this visit first) — Account details › Security lists it, the activity feed too
const signIns = () => {
  const home = trainerMe()?.address?.city ?? '';
  return [
    { device: 'Chrome · Windows', kind: 'laptop', place: home, at: SIGNED_IN_AT, current: true },
    { device: 'Safari · iPhone', kind: 'phone', place: home, at: at(new Date(), -3, 8, 15) },
    { device: 'Chrome · Windows', kind: 'laptop', place: 'Mumbai', at: at(new Date(), -7, 19, 40) },
    { device: 'Edge · Windows', kind: 'laptop', place: home, at: at(new Date(), -19, 9, 5) },
  ];
};
let logN = 0;
const logIt = (entry) => sessionLog.unshift({ id: `ta-${++logN}`, at: new Date().toISOString(), ...entry });
const KYC_NAMES = { personal: 'Personal detail', address: 'Address', tax: 'Tax detail', banks: 'Bank detail', qualifications: 'Qualifications', experience: 'Experience', certifications: 'BYLD program certifications', firm: 'Partner firm details', social: 'Social media' };
const at = (d, days = 0, h = 10, m = 0) => {
  const x = new Date(d);
  x.setDate(x.getDate() + days);
  x.setHours(h, m, 0, 0);
  return x.toISOString();
};

async function historyOf() {
  const me = trainerMe();
  const projects = await trainerApi.projects();
  const now = Date.now();
  const out = [];
  for (const p of projects) {
    for (const g of p.programs) {
      if (!g.start) continue;
      const where = `${p.client?.name ?? p.name}`;
      if (g.me.state === 'confirmed' && new Date(at(g.start, -21)).getTime() < now) {
        out.push({ module: 'programs', kind: 'approve', verb: 'Accepted the request for', entity: g.program, detail: where, at: at(g.start, -21, 11, 20) });
      }
      if (g.status === 'completed') {
        out.push({ module: 'programs', kind: 'complete', verb: 'Delivered', entity: g.program, detail: where, at: at(g.end ?? g.start, 0, 17, 30) });
        if (!g.todo) out.push({ module: 'programs', kind: 'survey', verb: 'Sent the debrief for', entity: g.program, detail: where, at: at(g.end ?? g.start, 1, 9, 45) });
      }
    }
  }
  if (me?.kycDoneAt) out.push({ module: 'account', kind: 'approve', verb: 'Your KYC was approved', entity: '', detail: 'By the Training Partner', at: me.kycDoneAt });
  // A few sign-ins on the days they were busiest, plus today's
  for (const s of signIns()) out.push({ module: 'security', kind: 'signin', verb: 'Signed in on', entity: s.device, detail: s.place, at: s.at });
  return out.filter((e) => new Date(e.at).getTime() <= now).map((e, i) => ({ id: `th-${i}`, ...e }));
}

/** { entries newest first, heat: [{ date, count }] for the last 84 days } — `extra` = entries from elsewhere (tickets) */
trainerApi.activity = async (extra = []) => {
  const entries = [...sessionLog, ...(await historyOf()), ...extra].sort((a, b) => new Date(b.at) - new Date(a.at));
  const days = new Map();
  for (const e of entries) {
    const k = new Date(e.at).toDateString();
    days.set(k, (days.get(k) ?? 0) + 1);
  }
  const heat = Array.from({ length: 84 }, (_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (83 - i));
    return { date: d.toISOString(), count: days.get(d.toDateString()) ?? 0 };
  });
  return { entries, heat };
};
/** Their latest sign-in: { device, place, at } */
trainerApi.lastSignIn = () => signIns()[0];
/** Their recent sign-ins, newest first: [{ device, kind: 'laptop' | 'phone', place, at, current }] */
trainerApi.recentSignIns = () => signIns();
/** Logs something the trainer did on a page (photo, password) */
trainerApi.log = logIt;

// What the trainer does through this API is logged as they do it
const wrap = (name, entryOf) => {
  const fn = trainerApi[name];
  trainerApi[name] = async (...args) => {
    const res = await fn(...args);
    const entry = await entryOf(res, ...args);
    if (entry) logIt(entry);
    return res;
  };
};
// The program and client by id (a declined program's workspace isn't the trainer's to see any more)
const named = (projectId, programId) => {
  const p = allProjects().find((x) => x.id === projectId);
  return { entity: p?.programs.find((g) => g.id === programId)?.program ?? 'a program', client: p?.client?.name ?? '' };
};
wrap('answer', (_ws, projectId, programId, accept) => {
  const n = named(projectId, programId);
  return { module: 'programs', kind: accept ? 'approve' : 'status', verb: accept ? 'Accepted the request for' : 'Declined the request for', entity: n.entity, detail: n.client };
});
wrap('sharePrefs', (_ws, projectId, programId) => ({ module: 'travel', kind: 'settings', verb: 'Shared travel preferences for', entity: named(projectId, programId).entity, detail: 'With Logistics to book' }));
wrap('saveDebrief', (_ws, projectId, programId) => {
  const n = named(projectId, programId);
  return { module: 'programs', kind: 'survey', verb: 'Sent the debrief for', entity: n.entity, detail: n.client };
});
wrap('saveTestimonials', (_ws, projectId, programId) => {
  const n = named(projectId, programId);
  return { module: 'programs', kind: 'upload', verb: 'Updated the training testimonials for', entity: n.entity, detail: n.client };
});
wrap('saveKyc', (_r, patch) => ({ module: 'account', kind: 'profile', verb: 'Updated', entity: Object.keys(patch).map((k) => KYC_NAMES[k] ?? k).join(', '), detail: 'Account details' }));
wrap('saveCoachProfile', (_r, file) => ({ module: 'account', kind: 'upload', verb: 'Uploaded your coach profile', entity: file?.name ?? '', detail: 'Account details › Portfolio' }));
