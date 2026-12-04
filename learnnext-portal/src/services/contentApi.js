/** Manage Content (programs and their uploaded content) and the Program & Content masters (program categories, modules). (Split from services/api.js — import from '@/services/api', which re-exports everything.) */
import * as demo from '@/data/demoData';
import { uid } from '@/utils/helpers';
import { versionName } from '@/utils/kitVersion';
import { mock } from './coreApi';
import { entityStore, subEntityStore } from './financeMastersApi';

/* --------------------------------------------------------------- Program Category master */
// Seeded from the categories programs already use; [created days ago, created by] per category, in list order
const CATEGORY_SEED = [[420, 'Atul Kumar'], [395, 'Priya Sharma'], [310, 'Atul Kumar'], [240, 'Rohan Kapoor'], [96, 'Priya Sharma'], [12, 'Atul Kumar']];
const programCategoryStore = demo.programCategories.map((name, i) => {
  const [days, createdBy] = CATEGORY_SEED[i % CATEGORY_SEED.length];
  return { id: `pcat-${i + 1}`, name, createdBy, createdAt: new Date(Date.now() - days * 864e5).toISOString() };
});
export const sameName = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

export const programCategoriesApi = {
  /** Every category with how many programs use it and their names (A–Z), newest first */
  list: () =>
    mock(
      programCategoryStore
        .map((c) => {
          const names = programStore.filter((p) => p.category === c.name).map((p) => p.name).sort((a, b) => a.localeCompare(b));
          return { ...c, programs: names.length, programNames: names };
        })
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    ),

  /** True if another category already has this name (names are unique, any case) */
  nameTaken: (name, exceptId) => programCategoryStore.some((c) => c.id !== exceptId && sameName(c.name, name)),

  async create(form, createdBy) {
    if (programCategoriesApi.nameTaken(form.name)) throw new Error('A category with this name already exists.');
    const row = { id: uid('pcat'), name: form.name.trim(), createdBy, createdAt: new Date().toISOString() };
    programCategoryStore.unshift(row);
    return mock(row, 500);
  },

  /** Rename — programs in the category move with it */
  async update(id, form) {
    const c = programCategoryStore.find((x) => x.id === id);
    if (!c) throw new Error('This category no longer exists.');
    if (programCategoriesApi.nameTaken(form.name, id)) throw new Error('A category with this name already exists.');
    const name = form.name.trim();
    programStore.forEach((p) => {
      if (p.category === c.name) p.category = name;
    });
    c.name = name;
    return mock(c, 500);
  },

  /** Only when no program uses it */
  async remove(id) {
    const c = programCategoryStore.find((x) => x.id === id);
    const used = c ? programStore.filter((p) => p.category === c.name).length : 0;
    if (used) throw new Error(`${used} ${used === 1 ? 'program is' : 'programs are'} in this category — move ${used === 1 ? 'it' : 'them'} to another category first.`);
    const i = programCategoryStore.findIndex((x) => x.id === id);
    if (i >= 0) programCategoryStore.splice(i, 1);
    return mock(true, 400);
  },
};

/* --------------------------------------------------------------- Modules master */
// The program phases, as in the old list (all created 14 Jul 2022, all enabled)
const moduleStore = ['Pre', 'During', 'Post'].map((name, i) => ({ id: `mod-${i + 1}`, name, enabled: true, createdBy: 'Atul Kumar', createdAt: new Date(2022, 6, 14, 10, i).toISOString() }));

export const modulesApi = {
  /** Every module, oldest first (the phase order) */
  list: () => mock([...moduleStore].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))),

  /** True if another module already has this name (names are unique, any case) */
  nameTaken: (name, exceptId) => moduleStore.some((m) => m.id !== exceptId && sameName(m.name, name)),

  async create(form, createdBy) {
    if (modulesApi.nameTaken(form.name)) throw new Error('A module with this name already exists.');
    const row = { id: uid('mod'), name: form.name.trim(), enabled: form.enabled, createdBy, createdAt: new Date().toISOString() };
    moduleStore.push(row);
    return mock(row, 500);
  },

  async update(id, form) {
    const m = moduleStore.find((x) => x.id === id);
    if (!m) throw new Error('This module no longer exists.');
    if (modulesApi.nameTaken(form.name, id)) throw new Error('A module with this name already exists.');
    Object.assign(m, { name: form.name.trim(), enabled: form.enabled });
    return mock(m, 500);
  },

  async remove(id) {
    const i = moduleStore.findIndex((x) => x.id === id);
    if (i >= 0) moduleStore.splice(i, 1);
    return mock(true, 400);
  },
};

/* --------------------------------------------------------------- Manage Content (programs) */
export const programStore = structuredClone(demo.programs);
export const entityName = (id) => entityStore.find((e) => e.id === id)?.name ?? 'Removed entity';
const subName = (id) => subEntityStore.find((s) => s.id === id)?.name ?? 'Removed sub-entity';
const mappingLabel = (p) => `${subName(p.sub)} · ${entityName(p.entity)}`;
// A program with its entity / sub-entity names filled in (the store keeps ids, so renames in the masters show up)
const programView = (p) => ({ ...structuredClone(p), entityName: entityName(p.entity), subName: subName(p.sub) });

export const programsApi = {
  /** Every program, newest first, each with its history of changes (newest first) */
  list: () => mock(programStore.map(programView).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))),

  /** One program for the edit form / details (null if not found) */
  get: (id) => {
    const p = programStore.find((x) => x.id === id);
    return p ? programView(p) : null;
  },

  /** Options for the program form: categories (from the Program Category master), active entities and their active sub-entities */
  lookups: () => ({
    categories: [...programCategoryStore].map((c) => c.name).sort((a, b) => a.localeCompare(b)),
    entities: entityStore.filter((e) => e.status === 'active').map((e) => ({ id: e.id, name: e.name, prefix: e.invoicePrefix })),
    subEntities: subEntityStore.filter((s) => s.status === 'active').map((s) => ({ id: s.id, name: s.name, entity: s.entity })),
  }),

  /** True if another program already has this name (names are unique) */
  nameTaken: (name, exceptId) => programStore.some((p) => p.id !== exceptId && p.name.trim().toLowerCase() === name.trim().toLowerCase()),

  async create(form, by) {
    if (programsApi.nameTaken(form.name)) throw new Error('Another program already has this name.');
    const at = new Date().toISOString();
    const program = { ...structuredClone(form), id: uid('prg'), name: form.name.trim(), fee: Number(form.fee), createdBy: by, createdAt: at };
    program.history = [{ id: uid('h'), kind: 'created', by, at }];
    programStore.unshift(program);
    return mock(programView(program), 700);
  },

  /** Saves changes and records one history entry per changed field (fee / mapping keep the before → after values) */
  async update(id, form, by) {
    const p = programStore.find((x) => x.id === id);
    if (!p) throw new Error('This program no longer exists.');
    if (programsApi.nameTaken(form.name, id)) throw new Error('Another program already has this name.');
    const next = { ...p, ...structuredClone(form), name: form.name.trim(), fee: Number(form.fee) };
    const at = new Date().toISOString();
    const entry = (kind, from, to) => ({ id: uid('h'), kind, from, to, by, at });
    const changes = [
      next.name !== p.name && entry('name', p.name, next.name),
      next.category !== p.category && entry('category', p.category, next.category),
      next.logo !== p.logo && entry('logo', null, null),
      (next.entity !== p.entity || next.sub !== p.sub) && entry('mapping', mappingLabel(p), mappingLabel(next)),
      next.fee !== p.fee && entry('fee', p.fee, next.fee),
      next.overview?.name !== p.overview?.name && entry('overview', p.overview?.name ?? null, next.overview?.name ?? null),
    ].filter(Boolean);
    Object.assign(p, next, { history: [...changes, ...p.history] });
    return mock(programView(p), 700);
  },

  /** A program's own modules (its content lanes), in order — [{ key, name, hint }]; Pre / During / Post unless it has more */
  stages: (id) => mock(modulesOf(id), 200),

  /** A program's content: { [module key]: elements } (pre, during, post, …) — each a list of elements { id, name, description, files[], createdBy, createdAt } */
  content: (id) => mock(contentFor(id)),

  /**
   * Adds an element to a bucket (stage = a module's key: pre | during | post | …). files = [{ kind: document | video | url, title (the name participants see), name (file name / link label), size?, type?, url? }].
   * Noted in the program's history.
   */
  async addElement(id, stage, form, by) {
    const p = programStore.find((x) => x.id === id);
    if (!p) throw new Error('This program no longer exists.');
    const at = new Date().toISOString();
    const el = {
      id: uid('el'),
      name: form.name.trim(),
      description: form.description.trim(),
      files: form.files.map(({ _k, ...f }) => ({ ...f, title: f.title?.trim() || f.name, id: uid('f') })),
      createdBy: by,
      createdAt: at,
    };
    const buckets = (contentStore[id] ??= {});
    (buckets[stage] ??= []).push(el);
    p.history.unshift({ id: uid('h'), kind: 'element', to: el.name, note: stageName(id, stage), by, at });
    return mock(structuredClone(el), 600);
  },

  /** Saves an element's new name, description and files (kept files keep their ids, new ones get one); noted in the history */
  async updateElement(id, stage, elementId, form, by) {
    const p = programStore.find((x) => x.id === id);
    const el = contentStore[id]?.[stage]?.find((e) => e.id === elementId);
    if (!el) throw new Error('This element no longer exists.');
    Object.assign(el, {
      name: form.name.trim(),
      description: form.description.trim(),
      files: form.files.map(({ _k, ...f }) => ({ ...f, title: f.title?.trim() || f.name, id: f.id ?? uid('f') })),
      updatedBy: by,
      updatedAt: new Date().toISOString(),
    });
    p?.history.unshift({ id: uid('h'), kind: 'element-edited', to: el.name, note: stageName(id, stage), by, at: el.updatedAt });
    return mock(structuredClone(el), 600);
  },

  /** Removes an element (and its files) from a bucket; noted in the program's history */
  async removeElement(id, stage, elementId, by) {
    const p = programStore.find((x) => x.id === id);
    const list = contentStore[id]?.[stage] ?? [];
    const i = list.findIndex((e) => e.id === elementId);
    if (i < 0) throw new Error('This element no longer exists.');
    const [el] = list.splice(i, 1);
    p?.history.unshift({ id: uid('h'), kind: 'element-removed', to: el.name, note: stageName(id, stage), by, at: new Date().toISOString() });
    return mock(true, 400);
  },

  /**
   * Moves an element to position `toIndex` of bucket `toStage` (the same bucket = reorder). Moving to another bucket
   * is noted in the history; reordering isn't. Returns the program's content.
   */
  async moveElement(id, fromStage, elementId, toStage, toIndex, by) {
    const p = programStore.find((x) => x.id === id);
    const buckets = (contentStore[id] ??= {});
    const from = buckets[fromStage] ?? [];
    const i = from.findIndex((e) => e.id === elementId);
    if (i < 0) throw new Error('This element no longer exists.');
    const [el] = from.splice(i, 1);
    const to = (buckets[toStage] ??= []);
    to.splice(Math.max(0, Math.min(toIndex, to.length)), 0, el);
    if (fromStage !== toStage) {
      p?.history.unshift({ id: uid('h'), kind: 'element-moved', to: el.name, note: `${stageName(id, fromStage)} → ${stageName(id, toStage)}`, by, at: new Date().toISOString() });
    }
    return mock(contentFor(id), 300);
  },

  /**
   * Saves content permissions: `changes` = { [elementId]: { trainer, participant } }, each 'read' | 'download' | 'both'
   * (Read only = view in the app, Download = save the files, Both). Noted in the history as one entry.
   */
  async savePermissions(id, changes, by) {
    const p = programStore.find((x) => x.id === id);
    const buckets = contentStore[id] ?? {};
    let n = 0;
    for (const list of Object.values(buckets)) {
      for (const el of list) {
        if (changes[el.id]) {
          el.permissions = { ...permissionsOf(el), ...changes[el.id] };
          n++;
        }
      }
    }
    if (n) p?.history.unshift({ id: uid('h'), kind: 'permissions', to: `${n} element${n === 1 ? '' : 's'}`, by, at: new Date().toISOString() });
    return mock(contentFor(id), 500);
  },
};

const contentStore = structuredClone(demo.programContent);
// Each program's modules (its content lanes). Most use the standard three; a few demo programs have more. Which modules
// a program has will be managed from the Projects page later — independent of the Modules master.
const STANDARD_MODULES = { pre: 'Pre-program', during: 'During', post: 'Post-program' };
const modulesOf = (id) =>
  (demo.programModules[id] ?? Object.keys(STANDARD_MODULES).map((k) => [k])).map(([key, name, hint]) => ({ key, name: name ?? STANDARD_MODULES[key] ?? key, hint }));
const stageName = (id, key) => modulesOf(id).find((m) => m.key === key)?.name ?? STANDARD_MODULES[key] ?? key;
// Who can do what with an element's files, until set: trainers both view and download, participants view only
const DEFAULT_PERMISSIONS = { trainer: 'both', participant: 'read' };
const permissionsOf = (el) => ({ ...DEFAULT_PERMISSIONS, ...el.permissions });
const contentFor = (id) => {
  // A bucket per module of the program (empty until it gets an element)
  const c = { ...Object.fromEntries(modulesOf(id).map((m) => [m.key, []])), ...structuredClone(contentStore[id] ?? {}) };
  for (const k of Object.keys(c)) c[k] = c[k].map((el) => ({ ...el, permissions: permissionsOf(el) }));
  return c;
};

/* --------------------------------------------------------------- Trainer content (each program's facilitator kit) */
// Per program: whether facilitators can see it, and its items in two sections — Training material and Other resources —
// in the order facilitators see them. An item is a presentation (the old system's "content"):
// { id, title, fileName, kind: pdf|ppt|doc|xls|video|zip, size, url, pages (slides only), editable: [page numbers
//   facilitators may edit], notes: { [page]: description }, videos: [{ id, page, source: upload|link, name, url }],
//   addedBy, addedAt, modifiedBy, modifiedAt (last edit; null until it's edited) }
const KIT_PEOPLE = ['Atul Kumar', 'Priya Sharma', 'Rohan Kapoor', 'Neha Verma'];
const KIT_VIDEO = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';
const kitSeed = (p, i) => {
  const slug = p.name.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '');
  const at = (days) => new Date(Date.now() - days * 864e5).toISOString();
  const item = (title, code, kind, mb, days, extra = {}) => ({
    id: `${p.id}-k${code}`,
    title,
    fileName: `${slug}_${code}.${{ pdf: 'pdf', ppt: 'pptx', doc: 'docx', xls: 'xlsx', video: 'mp4', zip: 'zip' }[kind]}`,
    kind,
    size: Math.round(mb * 1024 * 1024),
    url: kind === 'pdf' ? '/samples/sample-document.pdf' : null,
    pages: null,
    editable: [],
    notes: {},
    videos: [],
    addedBy: KIT_PEOPLE[(i + days) % KIT_PEOPLE.length],
    addedAt: at(days),
    modifiedBy: null,
    modifiedAt: null,
    ...extra,
  });
  // Every 5th program has no kit yet (just an empty version 1)
  if (i % 5 === 4) return { versions: [version(1, KIT_PEOPLE[i % 4], at(2), null, [], [])] };
  const material = [
    item('Facilitator guide', 'FG', 'pdf', 2.4, 40 + i, { modifiedBy: KIT_PEOPLE[(i + 2) % 4], modifiedAt: at(3 + (i % 7)), pages: 24, notes: { 1: 'Welcome the group and set the ground rules.', 3: 'Walk through the agenda for the day.' } }),
    item('Participant guide', 'PG', 'pdf', 1.8, 38 + i, { pages: 18, editable: [2, 5], notes: { 2: 'Participants fill in their own goals here.' } }),
    item('Slide deck', 'PPT', 'ppt', 12.6, 12 + (i % 9), {
      modifiedBy: KIT_PEOPLE[(i + 3) % 4],
      modifiedAt: at(1 + (i % 5)),
      pages: 32,
      editable: [1],
      notes: { 1: 'Add the client logo and the date on the title slide.', 4: 'Pause after the video and ask what stood out.' },
      videos: [{ id: `${p.id}-v1`, page: 4, source: 'link', name: 'Opening role play', url: KIT_VIDEO }],
    }),
  ];
  const resources = i % 3 === 0 ? [item('Activity cards', 'Cards', 'pdf', 0.9, 20 + i, { pages: 6 }), item('Session plan', 'Plan', 'xls', 0.2, 8 + (i % 6))] : [];
  // Every 4th kit was never copied: just the one version (the page shows no versions for it)
  if (i % 4 === 1) return { versions: [version(1, KIT_PEOPLE[i % 4], at(30 + i), null, material, resources)] };
  // History: version 1 had only the two guides; version 2 (a copy of it) added the deck and the rest
  const v1 = structuredClone(material.slice(0, 2)).map((f) => ({ ...f, id: `${f.id}-1`, editable: [], notes: {}, modifiedBy: null, modifiedAt: null }));
  return {
    versions: [version(1, KIT_PEOPLE[(i + 1) % 4], at(60 + i), null, v1, []), version(2, KIT_PEOPLE[i % 4], at(12 + (i % 9)), 1, material, resources)],
  };
};
/**
 * A numbered version of a kit. Versions are only made and managed here — which version a program run uses is
 * assigned elsewhere, so there's no "current" or publishing on this page. `from` = the version it was copied from;
 */
function version(no, by, at, from, material, resources, name = null) {
  return { no, name, from, enabled: true, createdBy: by, createdAt: at, material, resources };
}
/** A copy's own name (optional; blank = "Version n") — trimmed, unique within the kit, and never "Standard version" */
const cleanName = (s, name, except) => {
  const n = String(name ?? '').replace(/\s+/g, ' ').trim().slice(0, 40);
  if (!n) return null;
  const taken = s.versions.filter((v) => v.no !== except).map((v) => versionName(v).toLowerCase());
  if (taken.includes(n.toLowerCase())) throw new Error(`There’s already a version called “${n}”.`);
  return n;
};
const kitStore = Object.fromEntries(programStore.map((p, i) => [p.id, kitSeed(p, i)]));
const storeOf = (id) => {
  if (!kitStore[id]) kitStore[id] = { versions: [version(1, 'You', new Date().toISOString(), null, [], [])] };
  return kitStore[id];
};
const kitOf = (id, no) => {
  const v = storeOf(id).versions.find((x) => x.no === no);
  if (!v) throw new Error('That version no longer exists.');
  return v;
};
/** What the page shows: one version's items (default: the newest) and every version (newest first) */
const viewOf = (id, no) => {
  const s = storeOf(id);
  const v = s.versions.find((x) => x.no === no) ?? s.versions.at(-1);
  return structuredClone({
    no: v.no,
    name: v.name,
    enabled: v.enabled,
    from: v.from,
    createdBy: v.createdBy,
    createdAt: v.createdAt,
    material: v.material,
    resources: v.resources,
    versions: [...s.versions].reverse().map(({ material, resources, ...meta }) => ({ ...meta, items: material.length + resources.length })),
  });
};
/*
 * Who delivers from which kit version — assigned on a facilitator's page (Facilitator details › Trainer content), one
 * fixed version per program (it doesn't follow newer versions on its own). { [facilitatorId]: [{ programId, no,
 * assignedBy, assignedAt }] }; demo facilitators get one to three programs the first time they're read.
 */
const assignStore = {};
/** "Standard version" = the program's original kit, version 1 (it can't be deleted) */
const standardNo = (programId) => Math.min(...storeOf(programId).versions.map((v) => v.no));
const kitPrograms = () => programStore.filter((p) => storeOf(p.id).versions.some((v) => v.enabled && v.material.length + v.resources.length));
const assignmentsOf = (facId) => {
  if (!assignStore[facId]) {
    const seed = [...String(facId)].reduce((n, c) => n + c.charCodeAt(0), 0);
    const pool = kitPrograms();
    const count = pool.length ? 1 + (seed % 3) : 0;
    assignStore[facId] = Array.from({ length: count }, (_, k) => pool[(seed + k * 5) % pool.length])
      .filter((p, k, all) => all.indexOf(p) === k)
      .map((p, k) => {
        const versions = storeOf(p.id).versions;
        return { programId: p.id, enabled: true, no: versions.at(k === 1 ? 0 : -1).no, standard: k === 1, direct: k === 2, directDays: k === 2 ? 15 : null, directUntil: k === 2 ? new Date(Date.now() + 9 * 864e5).toISOString() : null, full: k !== 2, assignedBy: KIT_PEOPLE[(seed + k) % 4], assignedAt: new Date(Date.now() - (6 + k * 17 + (seed % 9)) * 864e5).toISOString() };
      });
  }
  return assignStore[facId];
};
/** The facilitator's assignments with what the page shows: program, its versions, and the assigned version's details */
const assignmentView = (facId) =>
  structuredClone(
    assignmentsOf(facId)
      .map((a) => {
        const p = programStore.find((x) => x.id === a.programId);
        if (!p) return null;
        const versions = [...storeOf(p.id).versions].reverse().map((v) => ({ no: v.no, name: v.name, enabled: v.enabled, items: v.material.length + v.resources.length, createdAt: v.createdAt }));
        if (a.standard) a.no = standardNo(p.id); // the standard version follows the original if it's ever removed
        return { ...a, program: { id: p.id, name: p.name, category: p.category, logo: p.logo, entity: entityName(p.entity) }, versions, newest: versions[0].no, version: versions.find((v) => v.no === a.no) ?? null };
      })
      .filter(Boolean)
      .sort((x, y) => x.program.name.localeCompare(y.program.name)),
  );
const sectionOf = (kit, itemId) => (kit.material.some((f) => f.id === itemId) ? 'material' : kit.resources.some((f) => f.id === itemId) ? 'resources' : null);

export const trainerKitApi = {
  /** One program's kit at version `no` (default: the newest) — null if the program is gone */
  get(id, no) {
    const p = programStore.find((x) => x.id === id);
    return mock(p ? { kit: viewOf(id, no) } : null);
  },

  /** A new version: a copy of version `fromNo`, optionally named (items get new ids, so changing one version never touches another) */
  async copyVersion(id, fromNo, by, name) {
    const s = storeOf(id);
    const src = kitOf(id, fromNo);
    const no = Math.max(...s.versions.map((v) => v.no)) + 1;
    const copy = (list) => structuredClone(list).map((f) => ({ ...f, id: uid('kf') }));
    s.versions.push(version(no, by, new Date().toISOString(), fromNo, copy(src.material), copy(src.resources), cleanName(s, name)));
    return mock(viewOf(id, no), 400);
  },

  /** Renames a copy (blank = back to "Version n"); the Standard version keeps its name */
  async renameVersion(id, no, name) {
    if (no === 1) throw new Error('The Standard version keeps its name.');
    const s = storeOf(id);
    kitOf(id, no).name = cleanName(s, name, no);
    return mock(viewOf(id, no), 250);
  },

  /** Deletes a version (never the last one); the page opens the newest that's left */
  async deleteVersion(id, no) {
    const s = storeOf(id);
    if (s.versions.length < 2) throw new Error('A kit keeps at least one version.');
    if (no === standardNo(id)) throw new Error('The Standard version (the original kit) can’t be deleted.');
    const using = Object.values(assignStore).filter((list) => list.some((a) => a.programId === id && a.no === no)).length;
    if (using) throw new Error(`${versionName(kitOf(id, no))} is assigned to ${using} facilitator${using === 1 ? '' : 's'}. Move them to another version first.`);
    s.versions = s.versions.filter((v) => v.no !== no);
    return mock(viewOf(id), 300);
  },

  /**
   * Adds (no id) or saves an item in version `no`. `section` is where it belongs — an item moved to the other section
   * goes to the end there; a new one is added at the end of its section.
   */
  async saveItem(id, no, section, item, by) {
    const kit = kitOf(id, no);
    const clean = { ...item, title: item.title.trim(), editable: [...(item.editable ?? [])].sort((a, b) => a - b) };
    if (!clean.id) {
      kit[section].push({ ...clean, id: uid('kf'), addedBy: by, addedAt: new Date().toISOString() });
      return mock(viewOf(id, no), 400);
    }
    const from = sectionOf(kit, clean.id);
    if (!from) throw new Error('This content no longer exists.');
    const i = kit[from].findIndex((f) => f.id === clean.id);
    const merged = { ...kit[from][i], ...clean, modifiedBy: by, modifiedAt: new Date().toISOString() };
    if (from !== section) {
      kit[from].splice(i, 1);
      kit[section].push(merged);
    } else kit[from][i] = merged;
    return mock(viewOf(id, no), 400);
  },

  /** Move an item to the other section (it goes to the end there) */
  async moveItem(id, no, itemId, section) {
    const kit = kitOf(id, no);
    const from = sectionOf(kit, itemId);
    if (!from || from === section) return mock(viewOf(id, no), 150);
    const [it] = kit[from].splice(kit[from].findIndex((f) => f.id === itemId), 1);
    kit[section].push(it);
    return mock(viewOf(id, no), 300);
  },

  async removeItem(id, no, itemId) {
    const kit = kitOf(id, no);
    kit.material = kit.material.filter((f) => f.id !== itemId);
    kit.resources = kit.resources.filter((f) => f.id !== itemId);
    return mock(viewOf(id, no), 300);
  },

  /** The new order of a section in version `no` (item ids, first to last) */
  async reorder(id, no, section, ids) {
    const kit = kitOf(id, no);
    kit[section] = ids.map((x) => kit[section].find((f) => f.id === x)).filter(Boolean);
    return mock(viewOf(id, no), 150);
  },

  /* ---- Assigning kits to a facilitator (Facilitator details › Trainer content) ---- */

  /** A facilitator's assigned kits, A–Z by program */
  assignments(facId) {
    return mock(assignmentView(facId));
  },

  /** Programs that have a kit with content, for the Assign picker: id, name, category, logo, entity, versions (newest first) */
  assignable() {
    return mock(
      structuredClone(
        kitPrograms()
          .map((p) => ({
            id: p.id,
            name: p.name,
            category: p.category,
            logo: p.logo,
            entity: entityName(p.entity),
            versions: [...storeOf(p.id).versions].reverse().map((v) => ({ no: v.no, name: v.name, enabled: v.enabled, items: v.material.length + v.resources.length, createdAt: v.createdAt, createdBy: v.createdBy })),
          }))
          .sort((a, b) => a.name.localeCompare(b.name)),
      ),
    );
  },

  /**
   * Assigns a program's kit, or changes an assignment. `set` = { no, standard, direct, full } (any of them):
   * standard = allocate the standard version (version 1, the original) instead of a picked one; direct = direct
   * temporary access, for directDays (1, 3, 5, 7, 15, 30, or 0 = no limit); full = complete program access — the old
   * system's assignment settings.
   */
  async assign(facId, programId, set, by) {
    const list = assignmentsOf(facId);
    const had = list.find((a) => a.programId === programId);
    const next = { ...(had ?? { standard: false, direct: false, full: false }), ...set };
    if (set.no !== undefined && !set.standard) next.standard = false; // picking a version leaves the standard one
    if (next.standard) next.no = standardNo(programId);
    // Direct access lasts `directDays` days (0 = no limit) from when it's set; changing the days restarts the count
    if (!next.direct) Object.assign(next, { directDays: null, directUntil: null });
    else if (set.directDays !== undefined && (set.directDays !== had?.directDays || !had?.direct)) {
      if (![0, 1, 3, 5, 7, 15, 30].includes(set.directDays)) throw new Error('Choose how many days direct access lasts.');
      next.directUntil = set.directDays ? new Date(Date.now() + set.directDays * 864e5).toISOString() : null;
    }
    const target = kitOf(programId, next.no); // throws if the version is gone
    if (!target.enabled && next.no !== had?.no) throw new Error(`${versionName(target)} is disabled. Enable it on the program’s Trainer content first.`);
    if (had) Object.assign(had, next);
    else list.push({ programId, ...next, enabled: true, assignedBy: by, assignedAt: new Date().toISOString() });
    return mock(assignmentView(facId), 350);
  },

  /** Assignments aren't deleted — they're switched off (and back on), keeping their version and settings */
  async setEnabled(facId, programId, enabled) {
    const a = assignmentsOf(facId).find((x) => x.programId === programId);
    if (!a) throw new Error('This assignment no longer exists.');
    a.enabled = enabled;
    return mock(assignmentView(facId), 250);
  },

  /** Enables / disables version `no` — only enabled versions can be assigned to facilitators */
  async setVersionEnabled(id, no, enabled) {
    kitOf(id, no).enabled = enabled;
    return mock(viewOf(id, no), 250);
  },
};