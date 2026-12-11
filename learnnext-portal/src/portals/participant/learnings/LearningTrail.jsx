import { useEffect, useMemo, useRef, useState } from 'react';
import { Award, Check } from 'lucide-react';
import { cn } from '@/utils/cn';
import { STEP_TYPES } from '@/portals/training-partner/projects/workspace/workspaceMeta';
import { shortDate } from '@/portals/training-partner/projects/components/projectMeta';

const MIN_GAP = 96; // px between stops, at least (spreads out to fill the card when there's room)
const PAD = 56; // px before the first / after the last stop
const H = 112;
const MID = 50; // the path's middle line, just under the stage names
const WAVE = 0; // a straight line (asked for; it used to wave)
/** The stage bands' soft tints, in order (very faint — a background, not a colour block; stronger tints and big chapter words were tried and undone) */
const BAND_TINT = ['bg-chart-2/[0.08]', 'bg-chart-1/[0.08]', 'bg-chart-4/[0.08]', 'bg-success-main/[0.08]'];

/** The name under a stop: the part before a colon ("Pre-work: … basics" → "Pre-work", "Day 1: Foundations" → "Day 1"); the full name is in the details */
const shortLabel = (name) => (name.includes(': ') ? name.split(': ')[0] : name);

/** Smooth curve through the points (Catmull-Rom → cubic Bézier) */
function curve(pts) {
  if (pts.length < 2) return '';
  let d = `M${pts[0].x},${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    d += ` C${p1.x + (p2.x - p0.x) / 6},${p1.y + (p2.y - p0.y) / 6} ${p2.x - (p3.x - p1.x) / 6},${p2.y - (p3.y - p1.y) / 6} ${p2.x},${p2.y}`;
  }
  return d;
}

/**
 * The program's sessions as stops on a winding trail (restored on request — "bring back that wavy step"): done stops
 * are green ticks along a solid line, your next one is a bigger blue stop with a soft breathing halo and "You're here",
 * later ones are hollow with their type's icon, and the certificate is the last stop. The chosen stop gets a ring. Tap
 * a stop to open that session. Fits the card's width; scrolls sideways on narrow screens, keeping the chosen stop in view.
 */
export function LearningTrail({ modules, currentId, selectedId, certificateReady, onPick, onCertificate }) {
  const scroller = useRef(null);
  const [room, setRoom] = useState(0);
  useEffect(() => {
    const el = scroller.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(() => setRoom(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const stops = useMemo(() => modules.flatMap((m) => m.steps.map((s) => ({ ...s, stage: m.id }))), [modules]);
  const count = stops.length + 1; // + the certificate
  const GAP = Math.max(MIN_GAP, (room - PAD * 2) / Math.max(1, count - 1));
  const width = PAD * 2 + GAP * (count - 1);
  const pts = Array.from({ length: count }, (_, i) => ({ x: PAD + i * GAP, y: MID + Math.round(WAVE * Math.sin(i * 1.15 + 0.4)) }));
  const cur = currentId ? stops.findIndex((s) => s.id === currentId) : stops.length;
  const reached = cur < 0 ? stops.length : cur;
  const starts = modules.map((m) => ({ id: m.id, name: m.name, i: stops.findIndex((s) => s.stage === m.id) })).filter((x) => x.i >= 0);
  // Stage bands: from halfway after the previous stage's last stop to halfway before the next stage's first (the ends to the edges)
  const bands = starts.map((s, k) => {
    const next = starts[k + 1];
    // The stage's dates: its first session to its last
    const days = stops.filter((x) => x.stage === s.id).map((x) => +new Date(x.date));
    const first = Math.min(...days);
    const last = Math.max(...days);
    const dates = first === last ? shortDate(first) : `${shortDate(first)} – ${shortDate(last)}`;
    return { id: s.id, name: s.name, dates, from: k === 0 ? 0 : pts[s.i].x - GAP / 2 + 4, to: next ? pts[next.i].x - GAP / 2 - 4 : width };
  });

  // Keep the chosen stop (else yours) in view
  const chosen = selectedId === 'certificate' ? count - 1 : stops.findIndex((s) => s.id === selectedId);
  const focus = chosen >= 0 ? chosen : reached;
  useEffect(() => {
    const el = scroller.current;
    if (el && el.scrollWidth > el.clientWidth) el.scrollTo({ left: Math.max(0, pts[focus].x - el.clientWidth / 2), behavior: 'smooth' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus, width]);

  return (
    <div ref={scroller} className="overflow-x-auto overscroll-x-contain [scrollbar-width:thin]">
      <div className="relative mx-auto" style={{ width, height: H }}>

        {/* Each stage as a faint tinted band behind its stops (the certificate sits in the last); on top, centred: its name · its dates */}
        {bands.map((b, k) => (
          <div key={b.id} className={cn('pointer-events-none absolute inset-y-0 rounded-2xl', BAND_TINT[k % BAND_TINT.length])} style={{ left: b.from, width: b.to - b.from }} aria-hidden="true">
            <span className="absolute left-1/2 top-1.5 -translate-x-1/2 whitespace-nowrap text-[11px] text-text-muted">
              <span className="font-semibold uppercase tracking-wide">{b.name}</span>
              <span className="text-text-muted/80"> · {b.dates}</span>
            </span>
          </div>
        ))}        <svg className="absolute inset-0" width={width} height={H} aria-hidden="true">
          {/* Dotted only ahead of you; the walked part is a clean green line (no dots under it) */}
          <path d={curve(pts.slice(reached))} fill="none" stroke="var(--color-border-strong)" strokeWidth="3" strokeDasharray="1 9" strokeLinecap="round" />
          <path d={curve(pts.slice(0, reached + 1))} fill="none" stroke="var(--color-success-main)" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" />
        </svg>

        {stops.map((s, i) => {
          const Icon = STEP_TYPES[s.type]?.icon;
          const here = i === cur;
          const done = s.state === 'done';
          const size = 28; // every stop the same size, so the names below line up
          const picked = s.id === selectedId;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => onPick(s)}
              className="group absolute flex -translate-x-1/2 flex-col items-center focus-visible:outline-none"
              style={{ left: pts[i].x, top: pts[i].y - size / 2 }}
              aria-label={`${s.name}, ${done ? 'done' : here ? 'up next' : shortDate(s.date)}`}
              aria-pressed={picked}
              title={shortLabel(s.name) !== s.name ? s.name : undefined}
            >
              <span className="relative flex items-center justify-center" style={{ width: size, height: size }}>
                <span
                  className={cn(
                    'relative flex size-full items-center justify-center rounded-full transition-transform duration-200 group-hover:scale-110 group-focus-visible:ring-2 group-focus-visible:ring-focus group-focus-visible:ring-offset-2',
                    done ? 'bg-success-main text-white' : here ? 'bg-primary text-white' : 'border-2 border-border-strong bg-surface text-text-muted',
                    // One highlight only: the stop whose details are shown below gets the ring
                    picked && 'ring-[3px] ring-primary/35 ring-offset-2 ring-offset-surface',
                  )}
                >
                  {done ? <Check className="size-3.5" strokeWidth={3.25} /> : Icon && <Icon className="size-3.5" />}
                </span>
              </span>
              {/* Every step named in one even row under the line: small, centred, wraps (never cut); done ones soft, yours dark */}
              <span
                className={cn(
                  'pointer-events-none absolute left-1/2 top-full mt-2 -translate-x-1/2 text-center text-[11px] leading-[14px]',
                  picked ? 'font-semibold text-text' : here ? 'font-medium text-primary-text' : done ? 'text-text-muted' : 'text-text-secondary',
                )}
                style={{ width: Math.min(150, GAP - 14) }}
              >
                {shortLabel(s.name)}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onCertificate}
          className="group absolute flex -translate-x-1/2 flex-col items-center focus-visible:outline-none"
          style={{ left: pts[count - 1].x, top: pts[count - 1].y - 14 }}
          aria-label={certificateReady ? 'Your certificate' : 'Certificate, issued when the program ends'}
        >
          <span
            className={cn(
              'flex size-7 items-center justify-center rounded-full transition-transform duration-200 group-hover:scale-110 group-focus-visible:ring-2 group-focus-visible:ring-focus',
              // Always the gold medal (softer until it's issued), on a solid fill so the dotted line doesn't show through
              certificateReady
                ? 'bg-[color-mix(in_srgb,var(--color-warning-main)_18%,var(--color-surface))] text-warning ring-2 ring-warning-main/45'
                : 'bg-[color-mix(in_srgb,var(--color-warning-main)_9%,var(--color-surface))] text-warning/75 ring-2 ring-warning-main/25',
              selectedId === 'certificate' && 'outline outline-[3px] outline-offset-2 outline-primary/35',
            )}
          >
            <Award className="size-4" />
          </span>
          <span
            className={cn(
              'pointer-events-none absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap text-center text-[11px] leading-[14px]',
              selectedId === 'certificate' ? 'font-semibold text-text' : 'text-text-secondary',
            )}
          >
            Certificate
          </span>
        </button>
      </div>
    </div>
  );
}
