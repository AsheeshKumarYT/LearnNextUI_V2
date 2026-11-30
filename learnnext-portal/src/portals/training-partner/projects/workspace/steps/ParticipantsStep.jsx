import { useRef, useState } from 'react';
import { Archive, ArchiveRestore, Check, Download, FileSpreadsheet, Search, SlidersHorizontal, Upload, UserPlus, Users } from 'lucide-react';
import { cn } from '@/utils/cn';
import { Avatar, Button, Checkbox, FormField, IconButton, Input, Modal, SegmentedControl, Switch } from '@/components/ui';
import { shortDate } from '../../components/projectMeta';
import { Panel } from './Panel';
import { DoneBar, SettingRow, StepBody, useStepSave } from './stepKit';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const BLANK = { name: '', email: '', mobile: '', department: '', designation: '', employeeCode: '' };
const PAGE = 8;
const strip = (list) => list.map(({ id, name, email, mobile, department, designation, employeeCode }) => ({ id, name, email, mobile, department, designation, employeeCode }));

/** Add one participant: name, email and mobile (required or optional per the program's settings), team details */
function AddParticipantModal({ open, p, busy, onClose, onAdd }) {
  const [v, setV] = useState(BLANK);
  const [tried, setTried] = useState(false);
  const set = (k, x) => setV((s) => ({ ...s, [k]: x }));
  const email = v.email.trim().toLowerCase();
  const mobile = v.mobile.replace(/\D/g, '');
  const errors = {
    ...(!v.name.trim() && { name: 'Enter their name' }),
    ...(p.emailReq && !email && { email: 'Enter their email' }),
    ...(email && !EMAIL.test(email) && { email: 'Check the email address' }),
    ...(email && p.list.some((x) => x.email?.toLowerCase() === email) && { email: 'Already on the list' }),
    ...(p.mobileReq && !mobile && { mobile: 'Enter their mobile number' }),
    ...(mobile && mobile.length !== 10 && { mobile: 'Enter a 10-digit number' }),
  };
  const err = (k) => (tried ? errors[k] : undefined);
  const submit = (e) => {
    e.preventDefault();
    setTried(true);
    if (Object.keys(errors).length) return;
    onAdd({ ...v, id: `pt-${Date.now().toString(36)}`, name: v.name.trim(), email, mobile: mobile ? `+91 ${mobile.slice(0, 5)} ${mobile.slice(5)}` : '' });
  };
  return (
    <Modal
      open={open}
      onClose={onClose}
      icon={UserPlus}
      title="Add participant"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="add-participant-form" loading={busy}>
            Add participant
          </Button>
        </>
      }
    >
      <form id="add-participant-form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
        <FormField label="Full name" required error={err('name')} className="sm:col-span-2">
          <Input value={v.name} onChange={(e) => set('name', e.target.value)} placeholder="Full name" maxLength={60} />
        </FormField>
        <FormField label="Work email" required={p.emailReq} optional={!p.emailReq} error={err('email')}>
          <Input type="email" value={v.email} onChange={(e) => set('email', e.target.value)} placeholder="name@company.com" />
        </FormField>
        <FormField label="Mobile number" required={p.mobileReq} optional={!p.mobileReq} error={err('mobile')}>
          <Input type="tel" inputMode="numeric" value={v.mobile} onChange={(e) => set('mobile', e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="98765 43210" />
        </FormField>
        <FormField label="Department" optional>
          <Input value={v.department} onChange={(e) => set('department', e.target.value)} />
        </FormField>
        <FormField label="Designation" optional>
          <Input value={v.designation} onChange={(e) => set('designation', e.target.value)} />
        </FormField>
        <FormField label="Employee code" optional>
          <Input value={v.employeeCode} onChange={(e) => set('employeeCode', e.target.value)} />
        </FormField>
      </form>
    </Modal>
  );
}

/** Pick people from the client's earlier programs */
function ClientListModal({ open, people, client, onClose, onAdd }) {
  const [sel, setSel] = useState([]);
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      icon={Users}
      title={`Add from ${client}’s list`}
      description="From the client’s earlier programs"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={!sel.length} onClick={() => onAdd(people.filter((p) => sel.includes(p.id)))}>
            {sel.length ? `Add ${sel.length}` : 'Add selected'}
          </Button>
        </>
      }
    >
      {people.length === 0 ? (
        <p className="py-6 text-center text-[13px] text-text-muted">Everyone is already in this program</p>
      ) : (
        <ul className="-mx-1 max-h-[50vh] divide-y divide-border overflow-y-auto">
          {people.map((p) => (
            <li key={p.id} className="px-1 py-2.5">
              <Checkbox
                checked={sel.includes(p.id)}
                onChange={(e) => setSel((s) => (e.target.checked ? [...s, p.id] : s.filter((x) => x !== p.id)))}
                label={p.name}
                description={[p.designation, p.department, p.email].filter(Boolean).join(' · ')}
              />
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}

/** CSV text → rows of cells (handles quoted cells with commas, quotes and line breaks) */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += ch;
  }
  if (cell || row.length) rows.push([...row, cell]);
  return rows.filter((r) => r.some((c) => c.trim()));
}

const COLUMNS = [
  ['name', 'Name'],
  ['email', 'Email'],
  ['mobile', 'Mobile'],
  ['department', 'Department'],
  ['designation', 'Designation'],
  ['employeeCode', 'Employee code'],
];
const HEADER_KEY = { name: 'name', 'full name': 'name', email: 'email', 'work email': 'email', mobile: 'mobile', 'mobile number': 'mobile', phone: 'mobile', department: 'department', designation: 'designation', 'employee code': 'employeeCode', 'emp code': 'employeeCode' };

/** A blank sheet to fill in */
function downloadTemplate() {
  const csv = `${COLUMNS.map(([, h]) => h).join(',')}\nAditi Sharma,aditi.sharma@company.com,9876543210,Sales,Area Manager,EMP101\n`;
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: 'participants-template.csv' });
  a.click();
  URL.revokeObjectURL(url);
}

/** Check each row of the file against the program's rules and the current list */
function checkRows(cells, p) {
  const [head, ...body] = cells;
  const keys = head.map((h) => HEADER_KEY[h.trim().toLowerCase()] ?? null);
  if (!keys.includes('name')) return { error: 'The file needs a Name column. Download the template to see the layout.' };
  const seen = new Set(p.list.map((x) => x.email?.toLowerCase()).filter(Boolean));
  const inFile = new Set();
  const rows = body.map((r) => {
    const v = Object.fromEntries(COLUMNS.map(([k]) => [k, (r[keys.indexOf(k)] ?? '').trim()]));
    const email = v.email.toLowerCase();
    const mobile = v.mobile.replace(/\D/g, '').slice(-10);
    let status = 'Ready';
    if (!v.name) status = 'Missing name';
    else if (p.emailReq && !email) status = 'Missing email';
    else if (email && !EMAIL.test(email)) status = 'Email looks wrong';
    else if (p.mobileReq && mobile.length !== 10) status = 'Missing mobile';
    else if (email && seen.has(email)) status = 'Already on the list';
    else if (email && inFile.has(email)) status = 'Twice in the file';
    if (email) inFile.add(email);
    return { ...v, email, mobile: mobile.length === 10 ? `+91 ${mobile.slice(0, 5)} ${mobile.slice(5)}` : '', status };
  });
  return { rows };
}

/** Import participants from a CSV file: choose it, see each row's check, import the ready ones */
function ImportModal({ open, p, onClose, onImport }) {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null); // { name, rows } | { name, error }
  const ready = file?.rows?.filter((r) => r.status === 'Ready') ?? [];

  const pick = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (!/\.csv$/i.test(f.name)) {
      setFile({ name: f.name, error: 'Choose a .csv file. In Excel: File › Save As › CSV.' });
      return;
    }
    const cells = parseCsv(await f.text());
    if (cells.length < 2) {
      setFile({ name: f.name, error: 'The file has no rows to import.' });
      return;
    }
    setFile({ name: f.name, ...checkRows(cells, p) });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      icon={FileSpreadsheet}
      title="Import participants"
      description={file?.rows ? `${file.name} · ${file.rows.length} rows` : 'A CSV file with one person per row'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          {file?.rows && (
            <Button disabled={!ready.length} onClick={() => onImport(ready.map(({ status, ...x }) => ({ ...x, id: `pt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}` })), file.rows.length - ready.length)}>
              Import {ready.length} {ready.length === 1 ? 'person' : 'people'}
            </Button>
          )}
        </>
      }
    >
      <input ref={inputRef} type="file" accept=".csv,text/csv" className="hidden" onChange={pick} />
      {file?.rows ? (
        <>
          <ul className="max-h-[50vh] divide-y divide-border overflow-y-auto">
            {file.rows.map((r, i) => (
              <li key={i} className="flex items-center gap-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-text">{r.name || 'No name'}</p>
                  <p className="truncate text-xs text-text-muted">{r.email || 'No email'}</p>
                </div>
                <span className={cn('text-xs font-medium', r.status === 'Ready' ? 'text-success' : 'text-warning')}>{r.status}</span>
              </li>
            ))}
          </ul>
          <button type="button" className="mt-3 text-xs font-medium text-primary-text hover:underline" onClick={() => inputRef.current?.click()}>
            Choose another file
          </button>
        </>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border-strong px-4 py-8 text-center">
          <FileSpreadsheet className="size-6 text-text-muted" aria-hidden="true" />
          {file?.error && <p className="text-[13px] font-medium text-danger">{file.error}</p>}
          <div className="flex flex-wrap justify-center gap-2">
            <Button size="sm" leftIcon={Upload} onClick={() => inputRef.current?.click()}>
              Choose CSV file
            </Button>
            <Button size="sm" variant="ghost" leftIcon={Download} onClick={downloadTemplate}>
              Download template
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}

/**
 * People › Participants: seats filled (from the CRM), how invitations go out, adding people (one by one, from the
 * client's list, or a CSV file), the list with search / archive, and "That's everyone".
 */
export function ParticipantsStep({ ws, onChange }) {
  const { update, busy } = useStepSave(ws, onChange);
  const p = ws.participants;
  const seats = ws.basics.seats;
  const firstDay = ws.journey.find((s) => s.type !== 'assessment')?.date ?? ws.program.start;
  const [q, setQ] = useState('');
  const [all, setAll] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [modal, setModal] = useState(null); // 'add' | 'client' | 'import'
  const [addKey, setAddKey] = useState(0);
  const [importKey, setImportKey] = useState(0);

  const save = (list, patch, message) => {
    const complete = patch?.complete ?? (p.complete || list.length >= seats);
    update('participants', { list: strip(list), ...patch, complete }, message);
  };
  const openAdd = () => {
    setAddKey((k) => k + 1);
    setModal('add');
  };

  const shown = p.list.filter((x) => !q || [x.name, x.email, x.department, x.employeeCode].some((v) => v?.toLowerCase().includes(q.toLowerCase())));
  const visible = all || q ? shown : shown.slice(0, PAGE);
  const pct = Math.min(100, Math.round((p.list.length / seats) * 100));

  return (
    <div className="flex flex-1 flex-col">
      <StepBody>
        {/* Seats */}
        <section className="rounded-xl border border-border-strong bg-surface/70 p-4 dark:bg-surface-sunken/40">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-text">
                {p.list.length} of {seats} seats filled
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" leftIcon={Users} onClick={() => setModal('client')}>
                Add from client list
              </Button>
              <Button
                size="sm"
                variant="secondary"
                leftIcon={FileSpreadsheet}
                onClick={() => {
                  setImportKey((k) => k + 1);
                  setModal('import');
                }}
              >
                Import CSV
              </Button>
            </div>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-sunken">
            <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${pct}%` }} />
          </div>
        </section>

        {/* Before you add people */}
        <Panel icon={SlidersHorizontal} title="Settings" bodyClassName="divide-y divide-border">
          <SettingRow label="Invitation goes to">
            <SegmentedControl
              tabs={[
                { value: 'participants', label: 'Participants' },
                { value: 'spoc', label: 'Client contact' },
              ]}
              value={p.inviteTo}
              onChange={(v) => update('participants', { inviteTo: v })}
              ariaLabel="Who receives the invitation"
              fullWidth
            />
          </SettingRow>
          <SettingRow label="Email required">
            <div className="flex sm:justify-end">
              <Switch checked={p.emailReq} onChange={(v) => update('participants', { emailReq: v })} aria-label="Email is required" />
            </div>
          </SettingRow>
          <SettingRow label="Mobile required">
            <div className="flex sm:justify-end">
              <Switch checked={p.mobileReq} onChange={(v) => update('participants', { mobileReq: v })} aria-label="Mobile number is required" />
            </div>
          </SettingRow>
        </Panel>

        {/* The list */}
        <Panel
          icon={Users}
          title="Participants"
          extra={<span className="text-xs text-text-muted">{p.list.length}</span>}
          // Empty list: the button sits in the middle instead (one Add, not two)
          action={
            p.list.length > 0 && (
              <Button size="sm" variant="secondary" leftIcon={UserPlus} onClick={openAdd}>
                Add participant
              </Button>
            )
          }
          bodyClassName="p-0"
        >

          {p.list.length > 6 && (
            <div className="border-b border-border px-4 py-2.5">
              <Input size="sm" leftIcon={Search} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search participants" aria-label="Search participants" />
            </div>
          )}

          {p.list.length === 0 ? (
            <div className="flex flex-col items-center gap-3 px-4 py-8 text-center">
              <p className="text-[13px] font-medium text-text">No participants yet</p>
              <Button size="sm" variant="secondary" leftIcon={UserPlus} onClick={openAdd}>
                Add participant
              </Button>
            </div>
          ) : shown.length === 0 ? (
            <p className="px-4 py-6 text-center text-[13px] text-text-muted">No one matches “{q}”.</p>
          ) : (
            <ul className="divide-y divide-border">
              {visible.map((x) => (
                <li key={x.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-2.5 sm:grid-cols-[auto_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,0.9fr)_auto]">
                  <Avatar name={x.name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-text">{x.name}</p>
                    <p className="truncate text-xs text-text-muted">{x.designation || 'No designation'}</p>
                  </div>
                  <div className="min-w-0 max-sm:hidden">
                    <p className="truncate text-xs text-text-secondary">{x.email || 'No email'}</p>
                    <p className="truncate text-xs text-text-muted">{x.mobile || 'No mobile'}</p>
                  </div>
                  <div className="min-w-0 max-sm:hidden">
                    <p className="truncate text-xs text-text-secondary">{x.department || 'No department'}</p>
                    <p className="truncate text-xs text-text-muted">{ws.launched ? 'Invited' : `Invite ${shortDate(new Date(new Date(firstDay).getTime() - 86400000))}`}</p>
                  </div>
                  <div className="flex items-center">
                    <IconButton
                      icon={Archive}
                      label={`Archive ${x.name}`}
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        const list = p.list.filter((y) => y.id !== x.id);
                        save(list, { archived: strip([...p.archived, x]), complete: false }, [`${x.name} archived`, { description: 'Restore them from the Archived list.' }]);
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
          {!q && shown.length > PAGE && (
            <div className="border-t border-border px-4 py-2.5">
              <button type="button" className="text-xs font-medium text-primary-text hover:underline" onClick={() => setAll((s) => !s)}>
                {all ? 'Show fewer' : `Show all ${shown.length}`}
              </button>
            </div>
          )}
          {p.archived.length > 0 && (
            <div className="border-t border-border px-4 py-2.5">
              <button type="button" className="text-xs font-medium text-text-secondary hover:text-text" onClick={() => setShowArchived((s) => !s)} aria-expanded={showArchived}>
                Archived ({p.archived.length})
              </button>
              {showArchived && (
                <ul className="mt-2 flex flex-col gap-1.5">
                  {p.archived.map((x) => (
                    <li key={x.id} className="flex items-center gap-2 text-xs text-text-secondary">
                      <span className="min-w-0 flex-1 truncate">{x.name}</span>
                      <Button size="xs" variant="ghost" leftIcon={ArchiveRestore} onClick={() => save([...p.list, x], { archived: strip(p.archived.filter((y) => y.id !== x.id)) }, `${x.name} restored`)}>
                        Restore
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </Panel>
      </StepBody>

      {p.complete ? (
        <DoneBar done onReopen={() => update('participants', { complete: false })} busy={busy} />
      ) : (
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3.5 sm:px-6">
          <span className="text-[13px] text-text-muted">List complete?</span>
          <Button size="sm" leftIcon={Check} disabled={!p.list.length || busy} onClick={() => update('participants', { complete: true }, 'Participant list marked complete')}>
            That’s everyone
          </Button>
        </div>
      )}

      <AddParticipantModal
        key={addKey}
        open={modal === 'add'}
        p={p}
        busy={busy}
        onClose={() => setModal(null)}
        onAdd={(person) => {
          save([...p.list, person], undefined, `${person.name} added`);
          setModal(null);
        }}
      />
      <ClientListModal
        key={modal === 'client' ? 'c-open' : 'c'}
        open={modal === 'client'}
        people={ws.clientPeople}
        client={ws.project.client.name}
        onClose={() => setModal(null)}
        onAdd={(people) => {
          save([...p.list, ...people], undefined, `${people.length} added from the client list`);
          setModal(null);
        }}
      />
      <ImportModal
        key={importKey}
        open={modal === 'import'}
        p={p}
        onClose={() => setModal(null)}
        onImport={(rows, skipped) => {
          save([...p.list, ...rows], undefined, `${rows.length} participants imported${skipped ? `. ${skipped} row${skipped === 1 ? '' : 's'} skipped.` : ''}`);
          setModal(null);
        }}
      />
    </div>
  );
}
