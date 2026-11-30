import { useState } from 'react';
import { Award, Eye, MessageSquareHeart } from 'lucide-react';
import { cn } from '@/utils/cn';
import { Button, Modal, SegmentedControl, Select, Switch } from '@/components/ui';
import { longDate } from '../../components/projectMeta';
import { Panel } from './Panel';
import { ChipToggles, DoneBar, SettingRow, StepBody, first, useStepSave } from './stepKit';

const FIELDS = ['Certificate ID', 'Completion date', 'Designation', 'Facilitator signature', 'Author signature', 'CHO signature'];
const TEMPLATES = [
  ['classic', 'Classic'],
  ['modern', 'Modern'],
  ['minimal', 'Minimal'],
];
const SCALES = ['1 to 5', '1 to 7', '1 to 10'].map((v) => ({ value: v, label: v }));

/*
 * The certificate itself — printed paper, so its colours are fixed (same in light and dark mode). Three designs
 * (picked from previews): Classic = cream paper, navy double frame, serif name, gold seal; Modern = navy side band
 * with logo and check badge; Minimal = white, fine inset border, monogram. Drawn at 640×452 (A4 landscape ratio);
 * the template tiles show the same thing shrunk.
 */
const CERT_W = 640;
const CERT_H = 452;
const SERIF = { fontFamily: 'Georgia, "Times New Roman", serif' };

function Signatures({ list, align = 'center', ink = '#44403c', line = '#a8a29e' }) {
  if (!list.length) return null;
  return (
    <div className="flex gap-10" style={{ justifyContent: align }}>
      {list.map((s) => (
        <div key={s.role} className="min-w-28 text-center">
          <p className="text-[17px] italic leading-none" style={{ ...SERIF, color: ink }}>
            {s.name}
          </p>
          <div className="mt-1.5 h-px" style={{ background: line }} />
          <p className="mt-1 text-[10px] uppercase tracking-[0.12em]" style={{ color: line }}>
            {s.role}
          </p>
        </div>
      ))}
    </div>
  );
}

export function Certificate({ template, data }) {
  const { name, designation, program, date, id, signatures } = data;
  if (template === 'modern') {
    return (
      <div className="flex overflow-hidden rounded-sm bg-white text-left shadow-[0_1px_2px_rgb(0_0_0/0.08)]" style={{ width: CERT_W, height: CERT_H }}>
        <div className="flex w-[180px] shrink-0 flex-col justify-between p-7 text-white" style={{ background: 'linear-gradient(160deg,#0c447c,#042c53)' }}>
          <div>
            <p className="text-lg font-semibold tracking-tight">LearnNext</p>
            <p className="mt-0.5 text-[11px] text-white/60">by BYLD Group</p>
          </div>
          <div className="flex size-16 items-center justify-center rounded-full border-2 border-[#85b7eb]/70">
            <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="#b5d4f4" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </div>
        </div>
        <div className="flex flex-1 flex-col justify-center px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#185fa5]">Certificate of completion</p>
          <p className="mt-6 text-[34px] font-semibold leading-tight tracking-tight text-[#1c1917]">{name}</p>
          {designation && <p className="text-sm text-[#78716c]">{designation}</p>}
          <div className="mt-4 h-1 w-14 rounded-full bg-[#378add]" />
          <p className="mt-4 text-sm leading-6 text-[#57534e]">
            has successfully completed <span className="font-semibold text-[#1c1917]">{program}</span>
            {date && <> on {date}</>}
          </p>
          <div className="mt-9">
            <Signatures list={signatures} align="flex-start" />
          </div>
          {id && <p className="mt-6 font-mono text-[10px] text-[#a8a29e]">{id}</p>}
        </div>
      </div>
    );
  }
  if (template === 'minimal') {
    return (
      <div className="relative bg-white p-4 text-center shadow-[0_1px_2px_rgb(0_0_0/0.08)]" style={{ width: CERT_W, height: CERT_H }}>
        <div className="flex h-full flex-col items-center justify-center border border-[#d6d3d1] px-10">
          <span className="flex size-12 items-center justify-center rounded-full border border-[#a8a29e] text-sm font-medium tracking-wider text-[#44403c]">LN</span>
          <p className="mt-5 text-[11px] uppercase tracking-[0.3em] text-[#a8a29e]">Certificate of completion</p>
          <p className="mt-4 text-[32px] font-light tracking-tight text-[#1c1917]">{name}</p>
          {designation && <p className="text-xs text-[#a8a29e]">{designation}</p>}
          <p className="mt-3 text-sm text-[#78716c]">
            {program}
            {date && <span className="text-[#a8a29e]"> · {date}</span>}
          </p>
          <div className="mt-10">
            <Signatures list={signatures} ink="#57534e" line="#d6d3d1" />
          </div>
          {id && <p className="absolute bottom-7 right-8 font-mono text-[10px] text-[#d6d3d1]">{id}</p>}
        </div>
      </div>
    );
  }
  // Classic
  return (
    <div className="relative rounded-sm p-3 text-center shadow-[0_1px_2px_rgb(0_0_0/0.08)]" style={{ width: CERT_W, height: CERT_H, background: '#fdfaf3' }}>
      <div className="h-full border-[5px] border-[#0c447c] p-1.5">
        <div className="relative flex h-full flex-col items-center justify-center border border-[#b5a46a]/70 px-12">
          {/* Corner flourishes */}
          {['left-2 top-2', 'right-2 top-2 rotate-90', 'bottom-2 right-2 rotate-180', 'bottom-2 left-2 -rotate-90'].map((pos) => (
            <svg key={pos} viewBox="0 0 24 24" className={`absolute size-6 ${pos}`} fill="none" stroke="#b5a46a" strokeWidth="1.2" aria-hidden="true">
              <path d="M2 14V2h12M2 8c4 0 6-2 6-6" />
            </svg>
          ))}
          <p className="text-[13px] font-semibold uppercase tracking-[0.35em] text-[#0c447c]">Certificate</p>
          <p className="mt-1 text-sm italic text-[#78716c]" style={SERIF}>
            of completion
          </p>
          <p className="mt-6 text-[11px] uppercase tracking-[0.2em] text-[#a8a29e]">This is to certify that</p>
          <p className="mt-2 text-[40px] leading-tight text-[#042c53]" style={SERIF}>
            {name}
          </p>
          {designation && <p className="text-xs text-[#78716c]">{designation}</p>}
          <div className="mt-2 h-px w-72 bg-[#b5a46a]/60" />
          <p className="mt-3 text-sm text-[#57534e]">
            has successfully completed <span className="font-semibold text-[#1c1917]">{program}</span>
          </p>
          {date && <p className="mt-0.5 text-xs text-[#78716c]">{date}</p>}
          <div className="mt-8">
            <Signatures list={signatures} ink="#042c53" line="#b5a46a" />
          </div>
          {id && <p className="mt-5 font-mono text-[10px] text-[#a8a29e]">{id}</p>}
          {/* Gold seal */}
          <div className="absolute bottom-6 right-7 flex size-[74px] items-center justify-center rounded-full shadow-[0_2px_6px_rgb(120_80_0/0.35)]" style={{ background: 'radial-gradient(circle at 35% 30%,#f7d27a,#d49b26 60%,#a8740f)' }}>
            <div className="flex size-[60px] flex-col items-center justify-center rounded-full border border-dashed border-[#fff3cf]/80 text-[#fffaf0]">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="9" r="6" />
                <path d="M8.5 14.5L7 22l5-3 5 3-1.5-7.5" />
              </svg>
              <span className="mt-0.5 text-[7px] font-bold uppercase tracking-[0.15em]">Certified</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** A certificate shrunk to fit its box (template tiles, the preview on small screens) */
export function CertificateThumb({ template, data, width }) {
  const scale = width / CERT_W;
  return (
    <div className="relative overflow-hidden" style={{ width, height: CERT_H * scale }} aria-hidden="true">
      <div className="pointer-events-none absolute left-0 top-0 origin-top-left" style={{ transform: `scale(${scale})` }}>
        <Certificate template={template} data={data} />
      </div>
    </div>
  );
}

/** The sample participant's certificate data for this program */
function sampleData(ws, f) {
  const fac = ws.facilitators.trainers.find((x) => x.state === 'confirmed')?.person;
  const has = (x) => f.fields.includes(x);
  return {
    name: 'Aditi Sharma',
    designation: has('Designation') ? 'Area Manager' : null,
    program: ws.program.program,
    date: has('Completion date') ? longDate(ws.program.end) : null,
    id: has('Certificate ID') ? 'Certificate ID LN-2026-004812' : null,
    signatures: [
      has('Facilitator signature') && { name: fac?.name ?? 'Facilitator', role: 'Facilitator' },
      has('Author signature') && { name: 'Ken Blanchard', role: 'Program author' },
      has('CHO signature') && { name: 'Rohit Malhotra', role: 'CHO' },
    ].filter(Boolean),
  };
}

/** The certificate with a sample participant */
function CertificatePreview({ open, onClose, ws, f }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      title="Certificate preview"
      description="Shown with a sample participant"
      footer={
        <Button variant="secondary" onClick={onClose}>
          Close preview
        </Button>
      }
    >
      <div className="flex justify-center overflow-x-auto rounded-xl bg-surface-sunken p-6 dark:bg-black/30">
        <div className="max-sm:hidden">
          <Certificate template={f.template} data={sampleData(ws, f)} />
        </div>
        <div className="sm:hidden">
          <CertificateThumb template={f.template} data={sampleData(ws, f)} width={300} />
        </div>
      </div>
    </Modal>
  );
}

/**
 * Communication › Feedback and certificate: the feedback form after each live session (which facilitators are rated,
 * written comments, an optional client form), then the certificate — template, what's printed, when it goes out.
 */
export function FeedbackStep({ ws, onChange }) {
  const { update, busy } = useStepSave(ws, onChange);
  const f = ws.feedback;
  const [preview, setPreview] = useState(false);
  const trainers = ws.facilitators.trainers.filter((x) => x.state === 'confirmed');
  const set = (patch) => update('feedback', patch);
  const sample = sampleData(ws, f);

  return (
    <div className="flex flex-1 flex-col">
      <StepBody>
        <Panel icon={MessageSquareHeart} title="Feedback" bodyClassName="divide-y divide-border">
          <SettingRow label="Feedback form">
            <SegmentedControl
              tabs={[
                { value: 'byld', label: 'BYLD standard' },
                { value: 'client', label: 'Client’s own' },
              ]}
              value={f.form}
              onChange={(v) => set({ form: v })}
              ariaLabel="Feedback form"
              fullWidth
            />
          </SettingRow>
          <SettingRow label="Facilitators rated">
            {trainers.length ? (
              <div className="flex flex-wrap gap-2 sm:justify-end">
                {trainers.map((x) => (
                  <span key={x.id} className="inline-flex h-7 items-center rounded-full border border-primary/40 bg-primary-soft px-2.5 text-xs font-medium text-primary-text">
                    {first(x.person.name)}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-text-muted sm:text-right">None confirmed yet</p>
            )}
          </SettingRow>
          <SettingRow label="Written comments">
            <div className="flex sm:justify-end">
              <Switch checked={f.comments} onChange={(v) => set({ comments: v })} aria-label="Ask for written comments" />
            </div>
          </SettingRow>
          <SettingRow label="Client feedback">
            <div className="flex sm:justify-end">
              <Switch checked={f.client} onChange={(v) => set({ client: v })} aria-label="Ask the client contact for feedback too" />
            </div>
          </SettingRow>
          {f.client && (
            <SettingRow label="Client rating scale">
              <Select options={SCALES} value={f.scale} onChange={(e) => set({ scale: e.target.value })} aria-label="Client rating scale" />
            </SettingRow>
          )}
        </Panel>

        <Panel icon={Award} title="Certificate" bodyClassName="divide-y divide-border">
          <div className="pb-3.5">
            <p className="mb-2 text-[13px] font-medium text-text">Template</p>
            <div className="grid grid-cols-3 gap-2.5" role="radiogroup" aria-label="Certificate template">
              {TEMPLATES.map(([value, label]) => {
                const on = f.template === value;
                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => set({ template: value })}
                    className={cn('rounded-lg border p-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus', on ? 'border-primary/60 bg-primary-soft/60' : 'border-border-strong hover:border-primary/40')}
                  >
                    <span className="flex justify-center rounded bg-surface-sunken/70 p-2 dark:bg-black/20">
                      <CertificateThumb template={value} data={sample} width={150} />
                    </span>
                    <span className={cn('mt-1.5 block text-xs font-medium', on ? 'text-primary-text' : 'text-text')}>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <SettingRow label="Printed on it" wide>
            <ChipToggles options={FIELDS} value={f.fields} onChange={(v) => set({ fields: v })} label="What’s printed on the certificate" />
          </SettingRow>
          <SettingRow label="Only after all sessions are complete">
            <div className="flex sm:justify-end">
              <Switch checked={f.afterAll} onChange={(v) => set({ afterAll: v })} aria-label="Only after all sessions are complete" />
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
        done={f.done}
        label="Feedback and certificate are set"
        busy={busy}
        onMark={() => update('feedback', { done: true }, 'Feedback and certificate marked done')}
        onReopen={() => update('feedback', { done: false })}
      />
      <CertificatePreview open={preview} onClose={() => setPreview(false)} ws={ws} f={f} />
    </div>
  );
}
