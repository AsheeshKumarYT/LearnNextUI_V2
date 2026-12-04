import { useState } from 'react';
import { ChevronDown, Pencil, Plus, Presentation } from 'lucide-react';
import { formatDate } from '@/utils/formatDate';
import { useAsync } from '@/hooks/useAsync';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { useRetained } from '@/hooks/useRetained';
import { trainerKitApi } from '@/services/api';
import { cn } from '@/utils/cn';
import { versionName, versionNameLower } from '@/utils/kitVersion';
import { Button, Dropdown, FormField, IconButton, Modal, Radio, SearchableSelect, Select, Switch } from '@/components/ui';
import { Skeleton } from '@/components/feedback';
import { ProgramLogo } from '@/portals/training-partner/content/components/ProgramLogo';

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const first = (name = '') => name.split(' ')[0];
/** A version from the list, or just its number if it's gone */
const find = (versions, no) => versions?.find((v) => v.no === no) ?? { no };
const versionLabel = (v, newest) => `${versionName(v)} · ${plural(v.items, 'item')}${v.no === newest ? ' · newest' : ''}${v.enabled ? '' : ' · disabled'}`;
/** The access settings that are on, in words ("Direct access · Program access"), or null */
const accessLine = (a) => [a.direct && directWords(a), a.full && 'Program access'].filter(Boolean).join(' · ') || null;
/** "Direct access until 19 Dec 2026" / "… ended 2 Dec 2026" / "Direct access, no limit" */
const directWords = (a) =>
  !a.directUntil ? 'Direct access, no limit' : new Date(a.directUntil) < new Date() ? `Direct access ended ${formatDate(a.directUntil)}` : `Direct access until ${formatDate(a.directUntil)}`;
/** How long direct access lasts (the old system's choices); 0 = no limit */
const DAY_OPTIONS = [1, 3, 5, 7, 15, 30].map((d) => ({ value: String(d), label: `${d} day${d === 1 ? '' : 's'}` })).concat({ value: '0', label: 'No limit' });

/**
 * Facilitator details › Trainer content (picked from previews: "Assigned list"). The programs' trainer kits this
 * facilitator delivers from, each at one fixed version (it stays there when the kit gets a newer version — a quiet
 * "Version n is newer" line says so; switch it from the version menu), or the standard version (version 1, the
 * original). Plus the old system's two access settings: Direct access (temporary) and Program access (complete).
 * Assign content = a small modal: program, version, settings; the pencil reopens it to change them. Nothing is
 * deleted: a switch per row enables or disables an assignment (disabled ones stay listed, faded). Versions
 * themselves are made on Manage Content › program › Trainer content; this is where they're assigned.
 * `card` = the page's tab card (icon, title, action, body).
 */
export function TrainerContentTab({ facilitator: f, card: TabCard }) {
  const toast = useToast();
  const { user } = useAuth();
  const { data: list, loading, setData } = useAsync(() => trainerKitApi.assignments(f.id), [f.id]);
  const [busy, setBusy] = useState(false);
  const [modal, setModal] = useState(null); // { assignment? } — none = a new one
  const [modalKey, setModalKey] = useState(0);
  const shownModal = useRetained(modal);
  const name = first(f.name);
  const by = user?.name ?? 'You';

  const save = async (call, ...message) => {
    setBusy(true);
    try {
      setData(await call());
      toast.success(...message);
      return true;
    } catch (e) {
      toast.error('Couldn’t save that', { description: e.message });
      return false;
    } finally {
      setBusy(false);
    }
  };
  const openModal = (assignment) => {
    setModalKey((k) => k + 1);
    setModal({ assignment });
  };

  return (
    <>
      <TabCard
        icon={Presentation}
        tone="violet"
        title="Trainer content"
        description={`The program kits ${name} delivers from, and which version of each.`}
        action={
          list?.length > 0 && (
            <Button size="sm" leftIcon={Plus} onClick={() => openModal()}>
              Assign content
            </Button>
          )
        }
      >
        {loading && !list ? (
          <div className="p-5 sm:px-7">
            <Skeleton className="h-28 w-full rounded-lg" />
          </div>
        ) : !list?.length ? (
          <div className="flex flex-col items-center gap-3 px-5 py-10 text-center">
            <span className="inline-flex size-10 items-center justify-center rounded-xl bg-[#f3eefe] text-[#6d4fc2] dark:bg-[#6d4fc2]/20 dark:text-[#c4b2f5]">
              <Presentation className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-medium text-text">No trainer content yet</p>
              <p className="text-xs text-text-muted">Assign a program’s trainer kit so {name} can deliver from it.</p>
            </div>
            <Button size="sm" leftIcon={Plus} onClick={() => openModal()}>
              Assign content
            </Button>
          </div>
        ) : (
          <ul>
            {list.map((a) => (
              <li key={a.programId} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border px-5 py-3.5 first:border-t-0 sm:px-7">
                {/* A disabled assignment stays listed (with its version and settings), just quiet: faded logo and text */}
                <ProgramLogo program={a.program} className={cn(!a.enabled && 'opacity-45 grayscale')} />
                <div className={cn('min-w-0 flex-1', !a.enabled && 'opacity-60')}>
                  <p className="truncate text-sm font-medium text-text">
                    {a.program.name}
                    {!a.enabled && <span className="ml-1.5 text-xs font-normal text-text-muted">· Disabled</span>}
                  </p>
                  <p className="truncate text-xs text-text-muted">
                    {a.program.entity} · assigned {formatDate(a.assignedAt)} by {first(a.assignedBy)}
                  </p>
                  {accessLine(a) && <p className="mt-0.5 truncate text-xs text-text-secondary">{accessLine(a)}</p>}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {a.enabled && a.version && !a.standard && a.no !== a.newest && <span className="mr-1 text-xs text-text-muted max-sm:hidden">{versionName(find(a.versions, a.newest))} is newer</span>}
                  {!a.version && <span className="mr-1 text-xs text-danger">{versionName({ no: a.no })} was deleted</span>}
                  {a.version && !a.version.enabled && <span className="mr-1 text-xs text-warning">{a.versions.length < 2 ? 'Kit' : versionName(a.version)} is disabled</span>}
                  {/* A kit that was never copied has no versions to choose from — just its size */}
                  {a.versions.length < 2 ? (
                    <span className="text-xs text-text-muted">{plural(a.version?.items ?? 0, 'item')}</span>
                  ) : (
                  <Dropdown
                    placement="bottom-end"
                    items={a.versions.map((v) => ({
                      key: `v${v.no}`,
                      label: `${versionName(v)}${v.no === a.newest ? ' · newest' : ''}`,
                      description: v.enabled ? `${plural(v.items, 'item')} · ${formatDate(v.createdAt)}` : 'Disabled',
                      checked: v.no === a.no,
                      disabled: !v.items || !v.enabled,
                      onSelect: () => v.no !== a.no && save(() => trainerKitApi.assign(f.id, a.programId, { no: v.no }, by), `${name} now delivers ${versionNameLower(v)}`, { description: a.program.name }),
                    }))}
                    trigger={
                      <Button size="sm" variant="secondary" rightIcon={ChevronDown} aria-label={`${a.program.name}: ${versionNameLower(find(a.versions, a.no))}, change version`}>
                        {versionName(find(a.versions, a.no))}
                        <span className="font-normal text-text-muted">· {plural(a.version?.items ?? 0, 'item')}</span>
                      </Button>
                    }
                  />
                  )}
                  <IconButton icon={Pencil} label={`Edit ${a.program.name}`} size="sm" variant="ghost" onClick={() => openModal(a)} />
                  <Switch
                    size="sm"
                    checked={a.enabled}
                    disabled={busy}
                    onChange={(on) =>
                      save(() => trainerKitApi.setEnabled(f.id, a.programId, on), on ? 'Content enabled' : 'Content disabled', {
                        description: on ? `${name} can deliver from ${a.program.name} again.` : `${name} can’t see ${a.program.name} until it’s enabled.`,
                      })
                    }
                    aria-label={`${a.program.name} enabled`}
                    className="ml-2"
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </TabCard>

      <AssignModal
        key={modalKey}
        open={Boolean(modal)}
        assignment={shownModal?.assignment}
        taken={(list ?? []).map((a) => a.programId)}
        busy={busy}
        name={name}
        onClose={() => setModal(null)}
        onSave={async (program, set) => {
          const editing = Boolean(modal?.assignment);
          const what = set.standard ? 'Standard version' : versionName(find(program.versions, set.no));
          if (await save(() => trainerKitApi.assign(f.id, program.id, set, by), editing ? 'Assignment saved' : 'Content assigned', { description: `${program.name} · ${what}` })) setModal(null);
        }}
      />
    </>
  );
}

/**
 * Assign content (or edit an assignment — then the program is fixed): the program (ones already assigned are left out),
 * which version — the standard one (version 1, the original) or a picked one, newest by default — and the two access
 * settings.
 */
function AssignModal({ open, assignment: a, taken, busy, name, onClose, onSave }) {
  const { data: programs } = useAsync(() => (open ? trainerKitApi.assignable() : Promise.resolve(null)), [open]);
  const [programId, setProgramId] = useState(a?.programId ?? '');
  const [no, setNo] = useState(a && !a.standard ? a.no : null);
  const [standard, setStandard] = useState(a?.standard ?? false);
  const [direct, setDirect] = useState(a?.direct ?? false);
  const [days, setDays] = useState(a?.direct ? String(a.directDays ?? 0) : '');
  const [full, setFull] = useState(a?.full ?? false);
  const [tried, setTried] = useState(false);
  const options = (programs ?? []).filter((p) => p.id === a?.programId || !taken.includes(p.id));
  const program = options.find((p) => p.id === programId);
  // Disabled versions can't be picked (the one already assigned stays listed, so editing access still works)
  const versions = program?.versions.filter((v) => v.items && (v.enabled || v.no === a?.no)) ?? [];
  const pick = no ?? versions.find((v) => v.enabled)?.no ?? versions[0]?.no ?? null;
  const standardOff = program ? !program.versions.find((v) => v.no === 1)?.enabled && !a?.standard : false;

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      icon={a ? Pencil : Plus}
      title={a ? 'Edit assignment' : 'Assign trainer content'}
      description={a ? a.program.name : `A program’s trainer kit for ${name} to deliver from`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            loading={busy}
            onClick={() => {
              setTried(true);
              if (program && (standard || pick) && (!direct || days !== '')) onSave(program, { ...(standard ? { standard: true } : { no: pick }), direct, ...(direct && { directDays: Number(days) }), full });
            }}
          >
            {a ? 'Save' : 'Assign'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {!a && (
          <FormField label="Program" required error={tried && !program ? 'Choose a program' : undefined}>
            <SearchableSelect
              options={options.map((p) => ({ value: p.id, label: p.name, description: `${p.entity} · ${plural(p.versions.length, 'version')}` }))}
              value={programId}
              onChange={(v) => {
                setProgramId(v);
                setNo(null);
              }}
              placeholder={programs && !options.length ? 'Every program with a kit is already assigned' : 'Choose a program'}
              searchPlaceholder="Search programs"
              disabled={programs && !options.length}
            />
          </FormField>
        )}
        {/* Picked from previews: "Two labelled groups" — Version (standard or a picked one), a hairline, then Access */}
        {/* A kit that was never copied has just the one version — nothing to choose, so no Version group */}
        {program && (
          <>
            {program.versions.length > 1 && (
            <div role="group" aria-label="Version" className={cn('flex flex-col gap-3', !a && 'border-t border-text-muted/25 pt-4')}>
              <p className="text-[13px] font-semibold text-text">Version</p>
              <Radio
                name="kit-version"
                checked={standard}
                disabled={standardOff}
                onChange={() => setStandard(true)}
                label="Allocate standard version"
                description={standardOff ? 'The Standard version is disabled' : 'The program’s original kit'}
              />
              <Radio name="kit-version" checked={!standard} onChange={() => setStandard(false)} label="Pick a version" description="It stays on this version, even when a newer one is made" />
              {!standard && (
                <Select
                  value={String(pick)}
                  onChange={(e) => setNo(Number(e.target.value))}
                  options={versions.map((v) => ({ value: String(v.no), label: versionLabel(v, versions[0].no) }))}
                  aria-label="Version"
                  className="pl-[26px]"
                />
              )}
            </div>
            )}
            <div role="group" aria-label="Access" className={cn('flex flex-col gap-4', (program.versions.length > 1 || !a) && 'border-t border-text-muted/25 pt-4')}>
              <p className="-mb-1 text-[13px] font-semibold text-text">Access</p>
              <div className="flex flex-col gap-3">
                <Switch label="Direct access" description="Allow direct temporary access" checked={direct} onChange={setDirect} />
                {direct && (
                  <FormField label="Days" required error={tried && days === '' ? 'Choose how many days' : undefined} helper={days && days !== '0' ? `From today, until ${formatDate(new Date(Date.now() + Number(days) * 864e5).toISOString())}` : undefined}>
                    <Select value={days} onChange={(e) => setDays(e.target.value)} placeholder="Select no. of days" options={DAY_OPTIONS} />
                  </FormField>
                )}
              </div>
              <Switch label="Program access" description="Allow complete program access" checked={full} onChange={setFull} />
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
