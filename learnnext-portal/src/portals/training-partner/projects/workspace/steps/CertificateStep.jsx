import { useMemo, useState } from 'react';
import { Award, Eye, Palette } from 'lucide-react';
import { cn } from '@/utils/cn';
import { Button, ConfirmDialog, Modal, Switch } from '@/components/ui';
import { longDate } from '../../components/projectMeta';
import { sampleCertData } from '../certificate/certModel';
import { CERT_TEMPLATES, designFrom, templateById } from '../certificate/certTemplates';
import { FitCertificate } from '../certificate/CertificateCanvas';
import { CertificateDesigner } from '../certificate/CertificateDesigner';
import { Panel } from './Panel';
import { DoneBar, SettingRow, StepBody, useStepSave } from './stepKit';

/** The certificate with a sample participant */
function CertificatePreview({ open, onClose, design, data }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      title="Certificate preview"
      description="Shown with a sample participant"
    >
      {/* No footer (the X closes) and no grey frame — the certificate itself fills the dialog. Sized by the screen
          height too, so it all shows without scrolling (A4 landscape = 1.414 : 1). */}
      <FitCertificate design={design} data={data} className="mx-auto max-w-[min(100%,calc((100dvh-170px)*1.414))]" />
    </Modal>
  );
}

/**
 * Communication › Certificate: pick a template (8 built in, or your own uploaded design), open the designer to move and
 * style everything, and choose when it goes out. (Split from Feedback once the designer made it a job of its own.)
 */
export function CertificateStep({ ws, onChange }) {
  const { update, busy } = useStepSave(ws, onChange);
  const c = ws.certificate;
  const [preview, setPreview] = useState(false);
  const [designing, setDesigning] = useState(false);
  const [switchTo, setSwitchTo] = useState(null); // a template waiting for "replace my design?"

  const facilitator = ws.facilitators.trainers.find((x) => x.state === 'confirmed')?.person.name;
  // Kept stable between renders so the (memoised) certificate thumbnails don't all redraw on every change
  const program = ws.program.program;
  const end = ws.program.end;
  const client = ws.project.client?.name;
  const data = useMemo(() => sampleCertData({ program, end, facilitator, client, longDate }), [program, end, facilitator, client]);
  // The saved design, or the chosen template's starting layout
  const design = useMemo(() => c.design ?? designFrom(c.template), [c.design, c.template]);
  const uploads = useMemo(() => c.uploads ?? [], [c.uploads]);
  const tiles = useMemo(
    () => [...CERT_TEMPLATES.map((t) => ({ id: t.id, label: t.label, design: designFrom(t.id) })), ...uploads.map((u) => ({ ...u, design: designFrom(u), upload: u }))],
    [uploads],
  );

  const applyTile = (tile) => update('certificate', { template: tile.id, design: designFrom(tile.upload ?? tile.id) }, `${tile.label} template applied`);
  const choose = (tile) => {
    if (tile.id === design.base) return;
    if (c.design?.edited) setSwitchTo(tile);
    else applyTile(tile);
  };

  return (
    <div className="flex flex-1 flex-col">
      <StepBody>
        <Panel
          icon={Award}
          title="Design"
          bodyClassName="divide-y divide-border"
          action={
            <Button size="sm" variant="secondary" leftIcon={Palette} onClick={() => setDesigning(true)}>
              Open designer
            </Button>
          }
        >
          <div className="pb-3.5">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-4" role="radiogroup" aria-label="Certificate template">
              {tiles.map((t) => {
                const on = design.base === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={t.label}
                    onClick={() => choose(t)}
                    className={cn('rounded-lg border p-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus', on ? 'border-primary/60 bg-primary-soft/60' : 'border-border-strong hover:border-primary/40')}
                  >
                    <span className="block rounded bg-surface-sunken/70 p-2 dark:bg-black/20">
                      {/* The chosen tile shows your actual design (with your changes); the others their starting layout */}
                      <FitCertificate design={on ? design : t.design} data={data} plain className="shadow-[0_1px_3px_rgb(0_0_0/0.12)]" />
                    </span>
                    <span className={cn('mt-1.5 block truncate text-xs font-medium', on ? 'text-primary-text' : 'text-text')}>
                      {t.label}
                      {on && c.design?.edited && <span className="font-normal text-text-muted"> · customised</span>}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2.5 text-xs text-text-muted">Open the designer to move anything, restyle text, add signatures or upload your own design.</p>
          </div>
          <SettingRow label="Only after all sessions are complete">
            <div className="flex sm:justify-end">
              <Switch checked={c.afterAll} onChange={(v) => update('certificate', { afterAll: v })} aria-label="Only after all sessions are complete" />
            </div>
          </SettingRow>
          <SettingRow label="Preview">
            <div className="flex sm:justify-end">
              <Button size="sm" variant="secondary" leftIcon={Eye} onClick={() => setPreview(true)}>
                Preview certificate
              </Button>
            </div>
          </SettingRow>
        </Panel>
      </StepBody>

      <DoneBar
        done={c.done}
        label="The certificate is ready"
        busy={busy}
        onMark={() => update('certificate', { done: true }, 'Certificate marked done')}
        onReopen={() => update('certificate', { done: false })}
      />
      <CertificatePreview open={preview} onClose={() => setPreview(false)} design={design} data={data} />
      <CertificateDesigner
        open={designing}
        onClose={() => setDesigning(false)}
        initial={design}
        uploads={uploads}
        data={data}
        programName={ws.program.program}
        saving={busy}
        onSave={async (next, nextUploads) => {
          await update('certificate', { design: next, uploads: nextUploads, template: next.base }, 'Certificate design saved');
          setDesigning(false);
        }}
      />
      <ConfirmDialog
        open={Boolean(switchTo)}
        onClose={() => setSwitchTo(null)}
        tone="info"
        title={`Switch to ${switchTo?.label ?? ''}?`}
        description={`Your customised ${templateById(design.base)?.label ?? 'design'} layout is replaced by the new template’s.`}
        confirmLabel="Switch template"
        onConfirm={() => {
          applyTile(switchTo);
          setSwitchTo(null);
        }}
      />
    </div>
  );
}
