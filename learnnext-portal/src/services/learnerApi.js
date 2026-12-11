/**
 * The Participant portal's data: my projects → their programs → each program's sessions (Before / During / After) → content, as a learner sees them. Built from what
 * the Training Partner sets up in a program's workspace (journey steps, the content on each step, venue, join links,
 * certificate) — nothing here is a second copy of it.
 *
 * Demo stand-ins (no participant records can sign in yet, PRD OQ-PTP-002):
 *  - "My" projects = three real projects from the projects store (one live, one starting soon, one delivered); you take
 *    part in every program of them.
 *  - Progress comes from the dates (a step whose day has passed is done) plus what you open: opening a file on a
 *    self-learning step marks it read (kept in this browser), and the step is done once everything on it is read.
 * Import from '@/services/api', which re-exports this.
 */
import * as demo from '@/data/demoData';
import { startOfDay } from '@/utils/formatDate';
import { mock } from './coreApi';
import { programStore } from './contentApi';
import { allProjects, programWorkspaceApi } from './projectsApi';

const VIEWED_KEY = 'ln.learner.viewed';
const SAMPLE_PDF = '/samples/sample-document.pdf';
const DAY = 86400000;
/** Self-learning opens this many days before its date */
const SELF_OPENS = 7;

/** The key a single opened file is remembered by (each file counts on its own, not its whole material) */
export const fileKey = (elementId, fileId) => `${elementId}/${fileId}`;

function readViewed() {
  try {
    return new Set(JSON.parse(localStorage.getItem(VIEWED_KEY) || '[]'));
  } catch {
    return new Set();
  }
}

/**
 * The signed-in participant's projects (demo: one live, one starting soon, one delivered, plus two more of the same company's — each with two or more
 * programs where possible, so the drill-down has something to show). You take part in every program of your project.
 */
function myProjectIds() {
  const t = startOfDay(new Date());
  // A participant works for one company: every project comes from one client — the one with the most going on
  // (a live project, plus others before / after it)
  const clients = new Map();
  allProjects().forEach((p) => clients.set(p.client.id, [...(clients.get(p.client.id) ?? []), p]));
  // Demo: only some courses have content uploaded in Manage Content — prefer projects whose programs do
  const withContent = (p) => p.programs.filter((g) => {
    const c = programStore.find((x) => x.name === g.program);
    return c && Object.values(demo.programContent[c.id] ?? {}).some((l) => l.length);
  }).length;
  const score = (list) =>
    list.reduce((n, p) => n + withContent(p), 0) * 3 +
    (list.some((p) => p.programs.some((g) => g.status === 'in-progress')) ? 4 : 0) +
    (list.some((p) => p.programs.every((g) => g.status === 'completed')) ? 2 : 0) +
    (list.some((p) => p.programs.every((g) => g.status === 'upcoming')) ? 2 : 0) +
    Math.min(list.length, 3) / 10;
  const all = [...clients.values()].sort((a, b) => score(b) - score(a))[0] ?? [];
  const many = (p) => p.programs.length > 1;
  const pick = (list) => [...list].sort((a, b) => withContent(b) - withContent(a) || Number(many(b)) - Number(many(a)))[0];
  const live = pick(all.filter((p) => p.programs.some((g) => g.status === 'in-progress')));
  const soon = pick(all.filter((p) => p !== live && p.programs.every((g) => g.status === 'upcoming')));
  // Delivered long enough ago that its follow-ups (reflection, 360 feedback) are over too
  const delivered = all.filter((p) => p.programs.every((g) => g.status === 'completed'));
  const done = pick(delivered.filter((p) => p.programs.every((g) => t - new Date(g.end) > 21 * DAY))) ?? pick(delivered);
  const picked = [live, soon, done].filter(Boolean);
  // Two more of the same company's projects (the most recent first), so the lists and the schedule have more to show
  const extra = all
    .filter((p) => !picked.includes(p))
    .sort((a, b) => new Date(b.programs[0]?.start ?? 0) - new Date(a.programs[0]?.start ?? 0))
    .slice(0, 2);
  // Live first, then coming up, then delivered
  const rank = (p) => (p.programs.some((g) => g.status === 'in-progress') ? 0 : p.programs.every((g) => g.status === 'completed') ? 2 : 1);
  return [...picked, ...extra].sort((a, b) => rank(a) - rank(b)).map((p) => p.id);
}

/** A content file as the learner opens it. Demo PDFs without a stored file open the sample PDF. */
const fileView = (f) => ({ ...f, url: f.url ?? (/\.pdf$/i.test(f.name) ? SAMPLE_PDF : null) });

/**
 * A journey step's state for the learner:
 *  done     — its day has passed; self-learning only once everything on it has been opened
 *  today    — a session / assessment happening today
 *  open     — self-learning that can be done now (from a week before its date)
 *  upcoming — later (sessions, assessments and feedback open on their day)
 */
function stepState(s, t, viewed) {
  const day = startOfDay(new Date(s.date));
  // Self-learning is done only once every file on it has been opened — even after its date (then it stays open)
  if (s.type === 'self') {
    if (s.items.length ? s.items.every((e) => e.files.every((f) => viewed.has(fileKey(e.id, f.id)))) : day < t) return 'done'; // nothing to open: by date
    return day <= t || day - t <= SELF_OPENS * DAY ? 'open' : 'upcoming';
  }
  if (day < t) return 'done';
  return +day === +t ? 'today' : 'upcoming';
}

/** One program, as the learner's page shows it */
function learnerView(ws, viewed) {
  const t = startOfDay(new Date());
  const pg = ws.program;
  const elements = new Map(Object.values(ws.library?.stages ?? {}).flat().map((e) => [e.id, e]));
  const steps = ws.journey.map((s) => {
    const items = s.items
      .map((id) => elements.get(id))
      .filter(Boolean)
      .map((e) => ({
        id: e.id,
        name: e.name,
        description: e.description,
        files: e.files.map(fileView),
        // What the Training Partner allows participants: read (view only), download, or both
        canDownload: ['download', 'both'].includes(e.permissions?.participant),
      }));
    const step = { id: s.id, type: s.type, name: s.name, module: s.module, date: s.date, time: s.time, minutes: s.minutes, platform: s.platform ?? null, link: s.link ?? null, closesAfter: s.closesAfter ?? null, assessment: s.assessment ?? null, items };
    return { ...step, state: stepState(step, t, viewed), viewed: items.filter((e) => e.files.every((f) => viewed.has(fileKey(e.id, f.id)))).length };
  });
  const done = steps.filter((s) => s.state === 'done').length;
  // What to do next: the first step not done yet, in date order
  // Pre / During / Post, in the workspace's order; a step without a module joins the first
  const modules = ws.modules
    .map((m) => ({ ...m, steps: steps.filter((s) => (s.module ?? ws.modules[0]?.id) === m.id) }))
    .filter((m) => m.steps.length);
  const content = programStore.find((p) => p.name === pg.program);
  const trainer = ws.facilitators.trainers.find((x) => x.state === 'confirmed')?.person ?? pg.facilitator;
  const v = ws.venue.details;
  return {
    id: pg.id,
    projectId: ws.project.id,
    name: pg.program,
    type: pg.type,
    client: ws.project.client.name,
    cohort: pg.cohort,
    start: pg.start,
    end: pg.end,
    status: pg.status,
    brand: content ? { name: content.name, category: content.category, logo: content.logo } : { name: pg.program },
    facilitator: trainer ? { id: trainer.id, name: trainer.name, photo: trainer.photo } : null,
    venue: v ? { name: v.name, room: v.room, address: [v.address, v.city, v.pin].filter(Boolean).join(', ') } : null,
    certificate: { template: ws.certificate.template, design: ws.certificate.design ?? null, ready: pg.status === 'completed' },
    modules,
    steps,
    next: steps.find((s) => s.state !== 'done') ?? null,
    progress: { done, total: steps.length, pct: steps.length ? Math.round((done / steps.length) * 100) : 0 },
  };
}

async function loadProgram(projectId, programId, viewed) {
  const ws = await programWorkspaceApi.get(projectId, programId);
  return ws ? learnerView(ws, viewed) : null;
}

/** A project with its programs, as the learner's pages show it */
async function loadProject(project, viewed) {
  const programs = (await Promise.all(project.programs.map((g) => loadProgram(project.id, g.id, viewed)))).filter(Boolean).sort((a, b) => new Date(a.start) - new Date(b.start));
  const done = programs.reduce((n, g) => n + g.progress.done, 0);
  const total = programs.reduce((n, g) => n + g.progress.total, 0);
  const status = programs.some((g) => g.status === 'in-progress') ? 'in-progress' : programs.every((g) => g.status === 'completed') ? 'completed' : programs.every((g) => g.status === 'upcoming') ? 'upcoming' : 'in-progress';
  // The next session across the project: the earliest not-done step of any program
  const next = programs
    .filter((g) => g.next)
    .map((g) => ({ program: g, step: g.next }))
    .sort((a, b) => new Date(a.step.date) - new Date(b.step.date))[0] ?? null;
  return {
    id: project.id,
    name: project.name,
    client: project.client,
    start: programs[0]?.start ?? null,
    end: programs.reduce((m, g) => (!m || new Date(g.end) > new Date(m) ? g.end : m), null),
    status,
    programs,
    next,
    progress: { done, total, pct: total ? Math.round((done / total) * 100) : 0 },
  };
}

const mine = (projectId) => (myProjectIds().includes(projectId) ? allProjects().find((p) => p.id === projectId) : null);

export const learnerApi = {
  /** Your projects: live first, then starting soon, then delivered */
  async projects() {
    const viewed = readViewed();
    const all = allProjects();
    const list = await Promise.all(myProjectIds().map((id) => loadProject(all.find((p) => p.id === id), viewed)));
    return mock(list, 300);
  },

  /** One of your projects with its programs (null if it isn't yours) */
  async project(projectId) {
    const p = mine(projectId);
    return mock(p ? await loadProject(p, readViewed()) : null, 250);
  },

  /** One program of one of your projects, with its project's name (null if it isn't yours) */
  async program(projectId, programId) {
    const p = mine(projectId);
    if (!p?.programs.some((g) => g.id === programId)) return mock(null, 200);
    const g = await loadProgram(projectId, programId, readViewed());
    return mock(g && { ...g, project: { id: p.id, name: p.name, client: p.client } }, 250);
  },

  /** Marks one file as opened (kept in this browser); key = fileKey(element, file) */
  markViewed(key) {
    const viewed = readViewed();
    if (viewed.has(key)) return;
    viewed.add(key);
    try {
      localStorage.setItem(VIEWED_KEY, JSON.stringify([...viewed]));
    } catch {
      /* private mode: it just isn't remembered */
    }
  },
};