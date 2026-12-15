import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Armchair, ArrowLeft, BedDouble, BookCopy, Building, Check, ChevronDown, Clock, ExternalLink, Hotel, IndianRupee, Lock, Mail, MapPin, Mic, Package, Paperclip, Pencil, Phone, Plane, Plus, Presentation, Projector, Save, SearchX, Send, Speaker, Trash2, Tv, Undo2, X } from 'lucide-react';
import { useAsync } from '@/hooks/useAsync';
import { useLogoColor } from '@/hooks/useLogoColor';
import { useToast } from '@/hooks/useToast';
import { legPrefs, logisticsApi, prefsIn, trainerBooks, travelPrefs } from '@/services/api';
import { cn } from '@/utils/cn';
import { Avatar, Button, Card, Checkbox, FormField, IconButton, Input, Select, TabPanel, TimePicker } from '@/components/ui';
import { EmptyState, ErrorState, Skeleton } from '@/components/feedback';
import { ClientLogo, monogramColor } from '@/shared/clients/components/ClientLogo';
import { HeroMobileActions, SectionTabs } from '@/shared/clients/detail/ClientHero';
import { TabHeader } from '@/shared/clients/detail/TabHeader';
import { FilePreviewModal } from '@/shared/clients/components/FilePreview';
import { dayDate, rangeLabel, shortDate, whenLabel } from './logisticsMeta';

const DAY = 86400000;
const first = (name = '') => name.split(' ')[0];
/** What a room can need, with its icon (set by the Training Partner in the program's Venue › Room setup) */
const ROOM_SETUP = {
  projector: { label: 'Projector', icon: Projector },
  sound: { label: 'Sound', icon: Speaker },
  screen: { label: 'Screen', icon: Tv },
  mic: { label: 'Mic', icon: Mic },
  tables: { label: 'Round tables', icon: Armchair },
  flipcharts: { label: 'Flip charts', icon: Presentation },
};
const rupees = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
/** "09:30" → "9:30 am" */
const clock = (t) => {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
};
/** "09:30" + 360 min → "3:30 pm" (when a session ends) */
const endClock = (t, min) => {
  if (!t || !min) return '';
  const [h, m] = t.split(':').map(Number);
  const end = h * 60 + m + min;
  return clock(`${Math.floor(end / 60) % 24}:${end % 60}`);
};
const S = (tone, label) => ({ tone, label });
const DOT = { done: 'bg-success-main', todo: 'bg-warning-main', wait: 'bg-text-muted/45', none: 'bg-text-muted/25' };

/* ------------------------------------------------------------------ Small shared pieces */

function Note({ children, className }) {
  return <p className={cn('text-[13px] leading-relaxed text-text-secondary', className)}>{children}</p>;
}

/** A status as a small dot + word */
function Status({ status }) {
  if (!status) return null;
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-text-secondary">
      <span className={cn('size-1.5 rounded-full', DOT[status.tone])} aria-hidden="true" />
      {status.label}
    </span>
  );
}

/* One journey as its own card, like the old portal's Departure / Return Journey Settings, top to bottom:
   the journey (the Training Partner's brief: date and route), what the trainer asked for, and Logistics' ticket.
   Once, on open, the plane glides to the middle drawing its trail, then rests (motion-safe). */
function Leg({ label, date, from, to, name, prefs, done = false, children }) {
  return (
    <section className="flex flex-col rounded-2xl border border-primary/[0.12] bg-primary/[0.035]" aria-label={`${label} journey`}>
      <div className="px-5 pb-4 pt-4">
        <p className="flex items-baseline gap-2 text-[13px]">
          <span className="font-semibold text-text">{label}</span>
          <span className="text-text-muted">{dayDate(date)}</span>
        </p>
        <div className="mt-3 flex min-w-0 items-center gap-2.5" aria-label={`${from} to ${to}`}>
          <p className="shrink-0 text-[15px] font-semibold text-text">{from}</p>
          <GlideLine icon={Plane} iconClassName="rotate-45" at={done ? 1 : 0} />
          <p className="shrink-0 text-[15px] font-semibold text-text">{to}</p>
        </div>
      </div>
      {/* What the trainer asked for on this journey (the old portal's "Trainer" part) */}
      <div className="border-t border-primary/[0.1] px-5 py-4">
        <p className="text-xs font-medium text-text-muted">{name} asked for</p>
        {prefs ? (
          <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2.5">
            {prefs.map(([k, v]) => (
              <div key={k} className="min-w-0">
                <dt className="text-[11px] text-text-muted">{k}</dt>
                <dd className="text-[13px] font-medium leading-snug text-text">{v}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-text-secondary">
            <Clock className="size-3.5 text-text-muted" aria-hidden="true" />
            Not shared yet
          </p>
        )}
      </div>
      {/* Logistics' ticket (the old portal's "For Logistics only" part) */}
      {children && <div className="mt-auto border-t border-primary/[0.1] px-5 py-4">{children}</div>}
    </section>
  );
}

/**
 * The ○──(icon)┄┄● line shared by the Venue, Travel, Stay and Workbooks cards. `at` (0–1) says how far along it is, so
 * the icon means something (it used to always rest in the middle): at the start while there's still something to do,
 * at the end once it's done (booked / dispatched / the session is over), part-way on the day itself. Once, on open, it
 * glides there from the start, drawing its trail. Done = the trail and icon turn green.
 */
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function GlideLine({ icon: Icon, iconClassName, at = 0, className }) {
  const target = Math.round(Math.min(1, Math.max(0, at)) * 100);
  // Starts at 0 and glides to where it belongs on open — and glides again from where it was whenever that changes
  // (Mark booked → to the end, Undo → back to the start). Reduced motion: no glide.
  const [shown, setShown] = useState(() => (reducedMotion() ? target : 0));
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(target));
    return () => cancelAnimationFrame(id);
  }, [target]);
  const pct = `${shown}%`;
  const done = target >= 100;
  const glide = 'transition-[left,width,background-color,color,box-shadow] duration-[1400ms] ease-[cubic-bezier(0.3,0,0.2,1)] motion-reduce:transition-none';
  return (
    <div className={cn('flex min-w-12 flex-1 items-center', className)} aria-hidden="true">
      <span className="size-2 shrink-0 rounded-full border-[1.5px] border-primary/60 bg-surface" />
      <span className="relative mx-1 h-px flex-1">
        <span className="absolute inset-x-0 top-0 border-t-[1.5px] border-dashed border-primary/35" />
        <span className={cn('absolute left-0 top-0 h-[1.5px] rounded-full', glide, done ? 'bg-success-main/70' : 'bg-primary/55')} style={{ width: pct }} />
        <span className={cn('absolute top-0 -translate-x-1/2 -translate-y-1/2', glide)} style={{ left: pct }}>
          <span className={cn('flex size-6 items-center justify-center rounded-full bg-surface shadow-xs ring-1 transition-colors duration-700', done ? 'text-success ring-success-main/30' : 'text-primary-text ring-primary/15')}>
            <Icon className={cn('size-3', iconClassName)} />
          </span>
        </span>
      </span>
      <span className={cn('size-2 shrink-0 rounded-full transition-colors duration-700', done ? 'bg-success-main' : 'bg-primary')} />
    </div>
  );
}

/** Nights between check-in and check-out (at least one) */
const nightsOf = (a, b) => Math.max(1, Math.round((new Date(b) - new Date(a)) / DAY));

/* The hotel stay as one card in the travel journeys' style:
   Check-in date, time ○──🛏 1 night┄┄● Check-out date, time / what's asked for / the booking number */
function StayCard({ trip, name, venueCity, canBook, children }) {
  const nights = nightsOf(trip.arrive, trip.ret);
  const asked = [
    ['Hotel', canBook ? travelPrefs(trip).find(([k]) => k === 'Hotel')?.[1] : null],
    ['Budget', trip.budget],
    ['Cancellation paid by', trip.cancel],
    ['City', venueCity],
  ];
  return (
    <section className="flex flex-col rounded-2xl border border-primary/[0.12] bg-primary/[0.035]" aria-label="Hotel stay">
      <div className="px-5 pb-4 pt-4">
        <p className="flex items-baseline gap-2 text-[13px]">
          <span className="font-semibold text-text">Hotel</span>
          <span className="text-text-muted">
            {nights} night{nights === 1 ? '' : 's'}
          </span>
        </p>
        <div className="mt-3 flex min-w-0 items-center gap-3">
          <div className="shrink-0">
            <p className="text-[11px] text-text-muted">Check-in</p>
            <p className="text-[15px] font-semibold text-text">{dayDate(trip.arrive)}</p>
            <p className="text-xs text-text-secondary">{clock(trip.checkIn)}</p>
          </div>
          <GlideLine icon={BedDouble} at={trip.stayBooked ? 1 : 0} />
          <div className="shrink-0 text-right">
            <p className="text-[11px] text-text-muted">Check-out</p>
            <p className="text-[15px] font-semibold text-text">{dayDate(trip.ret)}</p>
            <p className="text-xs text-text-secondary">{clock(trip.checkOut)}</p>
          </div>
        </div>
      </div>
      <div className="border-t border-primary/[0.1] px-5 py-4">
        <p className="text-xs font-medium text-text-muted">{name} asked for</p>
        <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-4">
          {asked.map(([k, v]) => (
            <div key={k} className="min-w-0">
              <dt className="text-[11px] text-text-muted">{k}</dt>
              <dd className="text-[13px] font-medium leading-snug text-text">{v ?? <span className="font-normal text-text-secondary">Not shared yet</span>}</dd>
            </div>
          ))}
        </dl>
      </div>
      {children && <div className="border-t border-primary/[0.1] px-5 py-4">{children}</div>}
    </section>
  );
}

const ATTACH_MAX_MB = 10;

/** The attached file (ticket, hotel voucher, courier slip…): its name opens the preview; × removes it when given */
function AttachedFile({ file, onOpen, onRemove }) {
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-lg bg-surface px-2 py-1 text-[12.5px] ring-1 ring-inset ring-border">
      <Paperclip className="size-3.5 shrink-0 text-text-muted" aria-hidden="true" />
      <button type="button" onClick={onOpen} className="min-w-0 break-all text-left font-medium text-primary-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">
        {file.name}
      </button>
      {onRemove && (
        <button type="button" onClick={onRemove} aria-label={`Remove ${file.name}`} className="inline-flex size-5 shrink-0 items-center justify-center rounded text-text-muted hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">
          <X className="size-3.5" />
        </button>
      )}
    </span>
  );
}

/**
 * Booked (with its reference, its attachment + Undo), or the field, an attach button and "Mark …" on one row.
 * The attachment (PDF or image, e.g. the e-ticket, hotel voucher or courier slip) is optional and saved with the
 * booking as `file`; a file on its own is enough to mark it.
 */
function BookIt({ booked, file: savedFile, label, hideLabel = false, placeholder, onBook, onUndo, doneWord = 'Booked', optional = false }) {
  const toast = useToast();
  const [ref, setRef] = useState('');
  const [file, setFile] = useState(null);
  const [viewing, setViewing] = useState(null);
  const picker = useRef(null);
  const preview = <FilePreviewModal file={viewing} onClose={() => setViewing(null)} missingText="This file can’t be previewed here." />;
  if (booked)
    return (
      <div className="max-w-xl rounded-xl bg-success-main/[0.07] px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <Check className="size-4 shrink-0 text-success" strokeWidth={2.5} aria-hidden="true" />
          <span className="min-w-0 flex-1 text-[13.5px] text-text">
            {doneWord}
            {typeof booked === 'string' ? ` · ${booked}` : ''}
          </span>
          <Button size="sm" variant="ghost" leftIcon={Undo2} onClick={onUndo}>
            Undo
          </Button>
        </div>
        {/* The attachment on its own line under the reference (beside it, Undo wrapped in the half-width cards) */}
        {savedFile && (
          <div className="mt-1.5 pl-6">
            <AttachedFile file={savedFile} onOpen={() => setViewing(savedFile)} />
          </div>
        )}
        {preview}
      </div>
    );
  const ready = optional || ref.trim() || file;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!ready) return;
        onBook(ref.trim(), file);
        setRef('');
        setFile(null);
      }}
    >
      {!hideLabel && <label className="mb-1.5 block text-[13px] font-medium text-text">{label}</label>}
      <div className="flex max-w-xl gap-2 max-sm:flex-wrap">
        <Input value={ref} onChange={(e) => setRef(e.target.value)} placeholder={placeholder} aria-label={label} className="min-w-0 flex-1 max-sm:basis-full" />
        {/* Icon only, so the field keeps its room in the half-width Travel cards */}
        <Button type="button" variant="secondary" onClick={() => picker.current?.click()} aria-label={file ? 'Change the attachment' : 'Attach a file (PDF or image)'} title={file ? 'Change the attachment' : 'Attach a file'} className="shrink-0 px-2.5">
          <Paperclip className="size-4" aria-hidden="true" />
        </Button>
        <Button type="submit" disabled={!ready} className="shrink-0 max-sm:flex-1">
          Mark {doneWord.toLowerCase()}
        </Button>
        <input
          ref={picker}
          type="file"
          accept="application/pdf,image/*"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (!f) return;
            if (f.size > ATTACH_MAX_MB * 1024 * 1024) return toast.error(`The file is over ${ATTACH_MAX_MB} MB`, { description: 'Choose a smaller PDF or image.' });
            setFile({ name: f.name, size: f.size, type: f.type, url: URL.createObjectURL(f) });
          }}
        />
      </div>
      {file && (
        <div className="mt-2">
          <AttachedFile file={file} onOpen={() => setViewing(file)} onRemove={() => setFile(null)} />
        </div>
      )}
      {preview}
    </form>
  );
}

/** A tab's card in the Client-details look: a softly tinted card, TabHeader (icon, title with its status beside it, one line), body */
function TabCard({ icon, tone, title, description, status, aside, children }) {
  return (
    <Card tint={tone} subtleTint flatOnMobile padding="none">
      <TabHeader
        icon={icon}
        tone={tone}
        title={
          <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
            {title}
            <Status status={status} />
          </span>
        }
        description={description}
      >
        {aside}
      </TabHeader>
      <div className="flex flex-col gap-5 px-5 pb-6 max-sm:px-3 sm:px-6">{children}</div>
    </Card>
  );
}

/* ------------------------------------------------------------------ Venue */

/** Soft streets (no pin) — the placeholder while the real map loads, gently shimmering; stays if the map can't load */
function MapTile({ className }) {
  return (
    <svg viewBox="0 0 160 140" preserveAspectRatio="xMidYMid slice" className={cn('block', className)} aria-hidden="true">
      <rect width="160" height="140" className="fill-primary/[0.08]" />
      <path d="M0 42 L160 26 M0 98 L160 112 M48 0 L64 140 M118 0 L102 140" className="stroke-primary/[0.16]" strokeWidth="7" fill="none" />
      <path d="M0 70 L160 64" className="stroke-surface" strokeWidth="10" fill="none" />
    </svg>
  );
}

/**
 * The venue's real map (Google Maps' embed — no key needed) over the drawn placeholder, made calm: cropped bigger than its
 * frame so Google's buttons and footer fall outside, softened colours, edges fading into the card, our own animated pin,
 * and the whole tile is one link to Directions. Tried and undone: fading it grey, other map styles (Esri / CARTO)
 */
function VenueMap({ name, query, maps, className }) {
  const [mapReady, setMapReady] = useState(false); // the real map fades in, and the pin drops, only once it has loaded
  return (
    <a href={maps} target="_blank" rel="noreferrer" aria-label={`Directions to ${name}`} className={cn('group relative block overflow-hidden', className)}>
      <MapTile className={cn('absolute inset-0 size-full', !mapReady && 'motion-safe:animate-pulse')} />
      <iframe
        title={`Map of ${name}`}
        src={`https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=17&output=embed`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        tabIndex={-1}
        onLoad={() => setMapReady(true)}
        className={cn(
          // Shifted 14px down with the pin, so the pin's head sits in the tile's middle and its tip still on the venue
          'pointer-events-none absolute -inset-x-[70px] -bottom-[74px] -top-[46px] h-[calc(100%+120px)] w-[calc(100%+140px)] border-0 [filter:saturate(0.55)_contrast(0.96)_brightness(1.03)] transition-[opacity,transform] duration-500 group-hover:scale-[1.08] group-focus-visible:scale-[1.08] dark:[filter:saturate(0.4)_brightness(0.85)]',
          mapReady ? 'opacity-100' : 'opacity-0',
        )}
      />
      <span className="pointer-events-none absolute inset-0 bg-primary/[0.05] shadow-[inset_0_0_20px_6px_var(--color-surface)]" aria-hidden="true" />
      {mapReady && (
        /* Hover / keyboard focus (picked from previews: "Pin hop + chip" with "Radar ping"; the old frosted "View map"
           layer looked dated): the map zooms in, the pin hops up while its shadow shrinks, radar rings pulse from where
           it stands, and a thin blue outline marks it as a link — the map stays in view */
        <span className="pointer-events-none absolute left-1/2 top-[calc(50%+14px)] size-0" aria-hidden="true">
          <span className="absolute -left-4 -top-2 h-4 w-8 rounded-[50%] border-2 border-primary/50 opacity-0 motion-safe:animate-pin-ripple group-hover:hidden group-focus-visible:hidden" />
          {[0, 450].map((delay) => (
            <span
              key={delay}
              style={{ animationDelay: `${delay}ms` }}
              className="absolute -left-3 -top-1.5 h-3 w-6 rounded-[50%] border-2 border-primary/60 opacity-0 motion-safe:group-hover:animate-radar motion-safe:group-focus-visible:animate-radar"
            />
          ))}
          <span className="absolute -left-2.5 -top-1 h-2 w-5 rounded-[50%] bg-black/20 blur-[2px] transition-[transform,opacity] duration-300 group-hover:scale-[0.6] group-hover:opacity-60 group-focus-visible:scale-[0.6]" />
          <span className="absolute left-0 top-0 transition-transform duration-300 ease-[cubic-bezier(0.3,1.6,0.5,1)] group-hover:-translate-y-1.5 group-focus-visible:-translate-y-1.5">
            <svg viewBox="0 0 24 32" className="absolute -left-3 -top-8 h-8 w-6 drop-shadow-[0_3px_4px_rgb(15_40_80/0.25)] motion-safe:animate-pin">
              <path d="M12 0C5.4 0 0 5.3 0 11.9 0 20.6 12 32 12 32s12-11.4 12-20.1C24 5.3 18.6 0 12 0z" className="fill-primary" />
              <circle cx="12" cy="11.5" r="4.6" className="fill-white" />
            </svg>
          </span>
        </span>
      )}
      {/* A thin blue outline on hover (an "Open in Maps" chip covered the pin; a corner ↗ was removed too) */}
      <span className="pointer-events-none absolute inset-0 rounded-[inherit] ring-2 ring-inset ring-primary/0 transition-[box-shadow] duration-300 group-hover:ring-primary/40 group-focus-visible:ring-primary/40" aria-hidden="true" />
    </a>
  );
}

/**
 * The venue as one card in the Travel / Stay / Workbooks style (picked from previews: "Day line card"), top to bottom:
 * the session day as a line — Room set up ○──🏢┄┄● Session time; the place (small map, name, room · address, who to
 * ask); what the Training Partner asked the room to have; then Directions / call / Edit
 */
/** How far the session day has got: 0 before the day, 1 after it, and on the day from set-up time to session end */
function dayProgress(day, readyBy) {
  const date = new Date(day.date);
  const at = (t) => {
    const [h, m] = (t || '00:00').split(':').map(Number);
    const x = new Date(date);
    x.setHours(h, m, 0, 0);
    return x;
  };
  const from = at(readyBy || day.time);
  const to = new Date(at(day.time).getTime() + (day.minutes || 0) * 60000);
  const now = new Date();
  if (now <= from) return 0;
  if (now >= to) return 1;
  return (now - from) / (to - from);
}

function VenuePlace({ details: d, setupKeys, days = [], onEdit }) {
  const address = [d.address, d.city, d.pin].filter(Boolean).join(', ');
  const query = [d.name, address].filter(Boolean).join(', ');
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  // The day coming up next (else the last one); any others are listed under the line
  const nextIdx = days.findIndex((s) => new Date(s.date) >= today);
  const day = days[nextIdx < 0 ? days.length - 1 : nextIdx];
  const others = days.filter((s) => s !== day);

  return (
    <section className="flex flex-col rounded-2xl border border-primary/[0.12] bg-primary/[0.035]" aria-label="Venue">
      {day && (
        <div className="px-5 pb-4 pt-4">
          <p className="flex flex-wrap items-baseline gap-x-2 text-[13px]">
            <span className="font-semibold text-text">{days.length > 1 ? `Day ${days.indexOf(day) + 1} of ${days.length}` : 'Session day'}</span>
            <span className="text-text-muted">
              {dayDate(day.date)}
              {day.name && ` · ${day.name}`}
            </span>
          </p>
          <div className="mt-3 flex min-w-0 items-center gap-3">
            <div className="shrink-0">
              <p className="text-[11px] text-text-muted">Room set up</p>
              <p className="text-[15px] font-semibold text-text">{d.readyBy ? clock(d.readyBy) : 'Not set'}</p>
            </div>
            <GlideLine icon={Building} at={dayProgress(day, d.readyBy)} />
            <div className="shrink-0 text-right">
              <p className="text-[11px] text-text-muted">Session</p>
              <p className="text-[15px] font-semibold text-text">{day.time ? `${clock(day.time)}${day.minutes ? ` – ${endClock(day.time, day.minutes)}` : ''}` : 'Time not set'}</p>
            </div>
          </div>
          {others.length > 0 && <p className="mt-2.5 text-xs text-text-muted">Same room on {others.map((s) => dayDate(s.date)).join(', ')}</p>}
        </div>
      )}

      <div className={cn('flex items-center gap-4 px-5 py-4', day && 'border-t border-primary/[0.1]')}>
        <VenueMap name={d.name} query={query} maps={maps} className="h-16 w-28 shrink-0 self-center rounded-xl border border-primary/[0.1]" />
        <div className="min-w-0">
          <p className="text-[15px] font-semibold text-text">{d.name}</p>
          <p className="mt-1 text-[13px] text-text-secondary">{[d.room, address].filter(Boolean).join(' · ')}</p>
          {d.contact && <p className="mt-1 text-xs text-text-muted">Ask {d.contact}</p>}
        </div>
      </div>

      {setupKeys.length > 0 && (
        <div className="border-t border-primary/[0.1] px-5 py-4">
          <p className="text-xs font-medium text-text-muted">The room needs</p>
          <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
            {setupKeys.map((k) => {
              const n = ROOM_SETUP[k];
              const Icon = n.icon;
              return (
                <li key={k} className="flex items-center gap-2 whitespace-nowrap text-[13px] font-medium text-text">
                  <Icon className="size-3.5 shrink-0 text-text-muted" aria-hidden="true" />
                  {n.label}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-t border-primary/[0.1] px-5 py-4">
        <Button as="a" href={maps} target="_blank" rel="noreferrer" size="sm" variant="secondary" leftIcon={MapPin}>
          Directions
        </Button>
        {d.phone && (
          <Button as="a" href={`tel:${d.phone.replace(/\s/g, '')}`} size="sm" variant="secondary" leftIcon={Phone}>
            {d.phone}
          </Button>
        )}
        <Button size="sm" variant="secondary" leftIcon={Pencil} onClick={onEdit}>
          Edit
        </Button>
      </div>
    </section>
  );
}
const EMPTY_VENUE = { name: '', room: '', address: '', city: '', pin: '', phone: '', contact: '', readyBy: '' };

function VenueTab({ p, save }) {
  const v = p.venue;
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(() => ({ ...EMPTY_VENUE, city: p.venueCity, ...(v.details ?? {}) }));
  const [tried, setTried] = useState(false);
  const set = (k, x) => setForm((s) => ({ ...s, [k]: x }));
  const needs = Object.entries(v.setup ?? {})
    .filter(([key, on]) => on && ROOM_SETUP[key])
    .map(([key]) => key);
  const showForm = editing || !v.details;

  const submit = async (e) => {
    e.preventDefault();
    setTried(true);
    if (!form.name.trim()) return;
    const ok = await save(() => logisticsApi.saveVenue(p.project.id, p.program.id, { ...form, name: form.name.trim() }), 'Venue details saved', 'Shared with the Training Partner and the trainer.');
    if (ok) setEditing(false);
  };

  return (
    <TabCard icon={Building} tone="primary" title="Venue" description="Where the program happens, the room and who to ask on the day." status={p.areas.venue}>
      {showForm ? (
        <form onSubmit={submit} className="flex max-w-3xl flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Venue name" required error={tried && !form.name.trim() ? 'Add the venue name' : undefined}>
              <Input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Taj MG Road" />
            </FormField>
            <FormField label="Room">
              <Input value={form.room} onChange={(e) => set('room', e.target.value)} placeholder="e.g. Conference room 2" />
            </FormField>
            <FormField label="Address" className="sm:col-span-2">
              <Input value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="Building, street and area" />
            </FormField>
            <FormField label="City">
              <Input value={form.city} onChange={(e) => set('city', e.target.value)} />
            </FormField>
            <FormField label="Pincode">
              <Input value={form.pin} onChange={(e) => set('pin', e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" />
            </FormField>
            <FormField label="Room ready by">
              <TimePicker value={form.readyBy || null} onChange={(x) => set('readyBy', x)} step={15} min="06:00" max="12:00" />
            </FormField>
            <FormField label="Venue phone">
              <Input value={form.phone} onChange={(e) => set('phone', e.target.value)} inputMode="tel" />
            </FormField>
            <FormField label="On-site contact" className="sm:col-span-2">
              <Input value={form.contact} onChange={(e) => set('contact', e.target.value)} placeholder="e.g. Front desk" />
            </FormField>
          </div>
          <div className="flex gap-2">
            <Button type="submit" leftIcon={Save}>
              Save venue
            </Button>
            {v.details && (
              <Button variant="ghost" onClick={() => setEditing(false)}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      ) : (
        <VenuePlace details={v.details} setupKeys={needs} days={p.journey.filter((s) => s.type === 'inperson')} onEdit={() => setEditing(true)} />
      )}
    </TabCard>
  );
}

/* ------------------------------------------------------------------ Travel / Stay (one block per trainer) */

const tripStatus = (trip, part) => {
  if (part === 'stay' && !trip.hotel) return S('none', 'Not needed');
  if (trainerBooks(trip)) return S('done', 'Trainer books');
  const nothingYet = part === 'travel' ? !trip.travelBooked && !trip.returnBooked : !trip.stayBooked;
  if (nothingYet && !prefsIn(trip)) return S('wait', 'Waiting for trainer');
  if (part === 'travel') {
    const n = Boolean(trip.travelBooked) + Boolean(trip.returnBooked);
    return n === 2 ? S('done', 'Booked') : n ? S('todo', '1 of 2 booked') : S('todo', 'To book');
  }
  return trip.stayBooked ? S('done', 'Booked') : S('todo', 'To book');
};


/** A quiet one-line note in the trip: waiting on the trainer, or nothing to book */
function TripNote({ icon: Icon, tone, children }) {
  return (
    <p className={cn('flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-[13px] leading-relaxed text-text-secondary', tone === 'done' ? 'bg-success-main/[0.07]' : 'bg-text-muted/[0.07]')}>
      <Icon className={cn('mt-0.5 size-4 shrink-0', tone === 'done' ? 'text-success' : 'text-text-muted')} aria-hidden="true" />
      {children}
    </p>
  );
}

const ROUND_LINK =
  'flex size-8 shrink-0 items-center justify-center rounded-full text-text-muted transition-colors hover:bg-primary/[0.08] hover:text-primary-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus';

/** The trainer on the tab header's right (the one, or the one picked), kept light: photo, name, '<role> · from <city>',
 *  then quiet email / call icons */
function TrainerAside({ person, role = 'Trainer' }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar name={person.name} src={person.photo} size="md" />
      <div className="min-w-0">
        <p className="text-[14px] font-semibold leading-snug text-text">{person.name}</p>
        <p className="text-xs text-text-muted">{person.city ? `${role} · from ${person.city}` : role}</p>
      </div>
      <div className="ml-3 flex items-center">
        {person.email && (
          <a href={`mailto:${person.email}`} title={person.email} aria-label={`Email ${first(person.name)}`} className={ROUND_LINK}>
            <Mail className="size-4" aria-hidden="true" />
          </a>
        )}
        {person.mobile && (
          <a href={`tel:${person.mobile}`} title={person.mobile.replace(/^(\d{5})(\d{5})$/, '$1 $2')} aria-label={`Call ${first(person.name)} on ${person.mobile}`} className={ROUND_LINK}>
            <Phone className="size-4" aria-hidden="true" />
          </a>
        )}
      </div>
    </div>
  );
}

/** One trainer's Travel or Stay (the trainer themselves shows in the tab header) */
function TripBlock({ p, person, trip, part, save }) {
  const isStay = part === 'stay';
  const booked = trip[`${part}Booked`];
  const selfBooks = trainerBooks(trip);
  const canBook = prefsIn(trip);
  const saveTrip = (patch, msg, desc) => save(() => logisticsApi.saveTrip(p.project.id, p.program.id, person.id, patch), msg, desc);

  return (
    <div className="flex flex-col gap-5">
      {selfBooks ? (
        <TripNote icon={Check} tone="done">
          {first(person.name)} books their own {isStay ? 'hotel' : 'travel'} and BYLD reimburses it — nothing to book here.
        </TripNote>
      ) : isStay ? (
        /* Stay: one card in the travel journeys' style — check-in ○──🛏┄┄● check-out, what's asked for, the booking */
        <>
          <StayCard trip={trip} name={first(person.name)} venueCity={p.venueCity} canBook={canBook}>
            {(canBook || booked) && (
              <BookIt
                key={booked ? booked.ref ?? 'booked' : 'open'}
                booked={booked ? booked.ref || true : null}
                file={booked?.file}
                label="Hotel and booking number"
                hideLabel
                placeholder="Hotel and booking no."
                onBook={(ref, file) => saveTrip({ stayBooked: { ref, file } }, `Stay booked for ${first(person.name)}`, 'The Training Partner sees it in the program.')}
                onUndo={() => saveTrip({ stayBooked: null }, 'Stay booking undone')}
              />
            )}
          </StayCard>
          {!canBook && <Note>You can book the hotel once the Training Partner has {first(person.name)}’s preferences.</Note>}
        </>
      ) : null}
      {/* Travel: the two journeys side by side, each with its brief, what the trainer asked for, and its own ticket —
          as in the old portal's Departure / Return Journey Settings */}
      {!isStay && !selfBooks && (
        <>
          <div className="grid gap-4 lg:grid-cols-2 lg:grid-rows-[auto_auto_1fr] lg:gap-y-0">
            {[
              ['travelBooked', 'going', 'Going', trip.arrive, person.city || 'Their city', p.venueCity, 'Ticket or PNR'],
              ['returnBooked', 'return', 'Return', trip.ret, p.venueCity, person.city || 'Their city', 'Ticket or PNR'],
            ].map(([key, leg, label, date, from, to, placeholder]) => (
              <Leg key={key} label={label} date={date} from={from} to={to} name={first(person.name)} prefs={canBook ? legPrefs(trip, leg) : null} done={Boolean(trip[key])}>
                {(canBook || trip[key]) && (
                  <BookIt
                    key={trip[key] ? trip[key].ref ?? 'booked' : 'open'}
                    booked={trip[key] ? trip[key].ref || true : null}
                    file={trip[key]?.file}
                    label={`${label} ticket or PNR`}
                    hideLabel
                    placeholder={placeholder}
                    onBook={(ref, file) => saveTrip({ [key]: { ref, file } }, `${label === 'Going' ? 'Onward' : 'Return'} ticket booked for ${first(person.name)}`, 'The Training Partner sees it in the program.')}
                    onUndo={() => saveTrip({ [key]: null }, `${label === 'Going' ? 'Onward' : 'Return'} ticket undone`)}
                  />
                )}
              </Leg>
            ))}
          </div>
          {!canBook && <Note>You can book the tickets once the Training Partner has {first(person.name)}’s preferences.</Note>}
        </>
      )}
    </div>
  );
}

/** A trainer's role on the program: the first confirmed one is the Trainer, any others Co-trainers */
const roleOf = (p, id) => (p.facilitators.trainers.filter((x) => x.state === 'confirmed').findIndex((x) => x.id === id) > 0 ? 'Co-trainer' : 'Trainer');

/**
 * Several trainers: one small tab each (photo, first name, their status as a dot) above the cards — the picked trainer
 * then shows in the header like a single one, and their cards below. Starts on the first with something to do.
 */
function TrainerTabs({ list, current, onPick, statusOf }) {
  return (
    <div role="tablist" aria-label="Trainers" className="flex flex-wrap gap-2">
      {list.map(({ person, trip }) => {
        const on = person.id === current;
        const s = statusOf(trip);
        return (
          <button
            key={person.id}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onPick(person.id)}
            className={cn(
              'inline-flex h-10 items-center gap-2 rounded-full border py-1 pl-1 pr-3.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus',
              on ? 'border-primary/30 bg-surface text-text shadow-xs' : 'border-transparent bg-text-muted/[0.06] text-text-secondary hover:bg-text-muted/[0.1] hover:text-text',
            )}
          >
            <Avatar name={person.name} src={person.photo} size="sm" />
            {first(person.name)}
            <span className={cn('size-1.5 rounded-full', DOT[s.tone])} title={s.label} aria-label={s.label} />
          </button>
        );
      })}
    </div>
  );
}

function TripsTab({ p, part, save }) {
  const isStay = part === 'stay';
  const list = p.travel.filter((t) => !isStay || t.trip.hotel);
  const statusOf = (trip) => tripStatus(trip, part);
  // Opens on the first trainer with something to do (and stays on whoever's picked, even once they're booked)
  // A trainer named in the link (?trainer= — from This week or Trips) opens first
  const [params] = useSearchParams();
  const asked = params.get('trainer');
  const [picked, setPicked] = useState(() => (list.find((t) => t.person.id === asked) ?? list.find((t) => statusOf(t.trip).tone === 'todo') ?? list[0])?.person.id ?? null);
  const current = list.find((t) => t.person.id === picked) ?? list[0];
  // The trainer (the only one, or the one picked) sits on the header's right: photo, name, role · city, email / call
  const shown = !p.travelSkip && current ? current.person : null;
  return (
    <TabCard
      icon={isStay ? Hotel : Plane}
      tone={isStay ? 'violet' : 'info'}
      title={isStay ? 'Stay' : 'Travel'}
      description={isStay ? 'Hotels for trainers coming from another city.' : list.length > 1 ? `${list.length} trainers’ journeys to the venue and back.` : 'Trainers’ journeys to the venue and back.'}
      status={p.areas[part]}
      aside={shown && <TrainerAside person={shown} role={roleOf(p, shown.id)} />}
    >
      {p.travelSkip ? (
        <Note>{p.travelSkip}</Note>
      ) : !p.travel.length ? (
        <Note>Nothing to book yet — it starts once a trainer confirms.</Note>
      ) : !list.length ? (
        <Note>No hotel needed for this program.</Note>
      ) : (
        <>
          {list.length > 1 && <TrainerTabs list={list} current={current.person.id} onPick={setPicked} statusOf={statusOf} />}
          <TripBlock key={current.person.id} p={p} person={current.person} trip={current.trip} part={part} save={save} />
        </>
      )}
    </TabCard>
  );
}

/* ------------------------------------------------------------------ Workbooks */

function workbookFacts(p) {
  const w = p.workbooks;
  const day = p.journey.find((s) => s.type === 'inperson');
  const fac = p.facilitators.trainers.find((x) => x.state === 'confirmed')?.person;
  const n = p.participants.list.length;
  const count = n + (w.spares ?? 0);
  const toVenue = w.deliverTo === 'venue';
  return {
    copies: n ? `${count} (${n} + ${w.spares ?? 0} spare)` : `${w.spares ?? 0} spare`,
    count: n ? count : w.spares ?? 0,
    split: n ? `${n} participants + ${w.spares ?? 0} spare` : 'spares only for now',
    where: toVenue ? p.venue.details?.name ?? 'The venue' : fac ? fac.name : 'The trainer',
    whereNote: toVenue ? [p.venue.details?.room, p.venue.details?.city ?? p.venueCity].filter(Boolean).join(' · ') : 'Trainer',
    neededBy: day ? dayDate(new Date(new Date(day.date).getTime() - DAY)) : 'Before day 1',
  };
}

/**
 * The leftover workbooks coming back after the program (the old portal's Workbook Delivery (Return)): the venue ○──📦┄┄●
 * where they go (the trainer brings them, or you collect them to the BYLD office), what's asked for, then "Mark
 * returned" once they're back. Leftovers that stay with the client need nothing.
 */
function WorkbookReturn({ p, w, wb, send }) {
  const lastDay = [...p.journey].reverse().find((s) => s.type === 'inperson')?.date ?? p.program.end;
  const fac = p.facilitators.trainers.find((x) => x.state === 'confirmed')?.person;
  const stays = w.leftovers === 'client';
  const byTrainer = w.returns !== 'logistics';
  return (
    <section className="flex flex-col rounded-2xl border border-primary/[0.12] bg-primary/[0.035] lg:row-span-3 lg:grid lg:grid-rows-subgrid" aria-label="Workbook return">
      <div className="flex flex-col px-5 pb-4 pt-4">
        <p className="flex items-baseline gap-2 text-[13px]">
          <span className="font-semibold text-text">Return</span>
          <span className="text-text-muted">after {dayDate(lastDay)}</span>
        </p>
        {/* Phones: from and to side by side, the line under them (long names squeezed it to nothing). Side by side with
            Delivery (lg) both cards share row heights, and the line sits at the bottom — so the two lines match */}
        <div className="mt-3 flex min-w-0 flex-1 flex-wrap content-between items-start gap-x-6 gap-y-2">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] text-text-muted">Leftovers from</p>
            <p className="text-[15px] font-semibold text-text">{w.deliverTo === 'venue' ? 'The venue' : 'The trainer'}</p>
            <p className="text-xs text-text-secondary">{wb.whereNote}</p>
          </div>
          <GlideLine icon={Package} at={stays || w.returned ? 1 : 0} className="order-last basis-full py-1" />
          <div className="min-w-0 flex-1 text-right">
            <p className="text-[11px] text-text-muted">Back to</p>
            <p className="text-[15px] font-semibold text-text">{stays ? 'Stay there' : byTrainer ? (fac ? first(fac.name) : 'The trainer') : 'BYLD office'}</p>
            <p className="text-xs text-text-secondary">{stays ? 'With the client' : byTrainer ? 'Trainer brings them' : 'You collect them'}</p>
          </div>
        </div>
      </div>
      <div className="border-t border-primary/[0.1] px-5 py-4">
        <p className="text-xs font-medium text-text-muted">The Training Partner asked for</p>
        <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-3">
          {[
            ['Leftovers', stays ? 'Stay with client' : 'Come back'],
            ['Brought back by', stays ? '—' : byTrainer ? 'Trainer' : 'Logistics'],
            ['After', dayDate(lastDay)],
          ].map(([k, v]) => (
            <div key={k} className="min-w-0">
              <dt className="text-[11px] text-text-muted">{k}</dt>
              <dd className="text-[13px] font-medium leading-snug text-text">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="mt-auto border-t border-primary/[0.1] px-5 py-4">
        {stays ? (
          <p className="text-[13px] text-text-secondary">Nothing comes back — the leftovers stay with the client.</p>
        ) : w.status !== 'done' && !w.returned ? (
          <p className="text-[13px] text-text-secondary">Once they’re dispatched, mark them returned here when they’re back.</p>
        ) : (
          <BookIt
            key={w.returned ? 'returned' : 'open'}
            booked={w.returned ? (w.returned.ref ? `tracking ${w.returned.ref}` : true) : null}
            file={w.returned?.file}
            doneWord="Returned"
            optional
            hideLabel
            label="Return tracking number (optional)"
            placeholder="Tracking no. (optional)"
            onBook={(ref, file) => send({ returned: { ref: ref || null, file } }, 'Workbooks returned', 'The Training Partner sees it in the program.')}
            onUndo={() => send({ returned: null }, 'Return undone')}
          />
        )}
      </div>
    </section>
  );
}

function WorkbooksTab({ p, save }) {
  const w = p.workbooks;
  const send = (patch, msg, desc) => save(() => logisticsApi.saveWorkbooks(p.project.id, p.program.id, patch), msg, desc);
  const wb = workbookFacts(p);

  return (
    <TabCard icon={BookCopy} tone="warning" title="Workbooks" description={w.need === 'no' ? 'Digital only — nothing to print.' : !w.need ? 'Not decided yet.' : 'Print them and send them on time.'} status={p.areas.workbooks}>
      {w.need === 'no' ? (
        <Note>Nothing to print for this program.</Note>
      ) : !w.need ? (
        <Note>The Training Partner hasn’t decided on printed workbooks yet.</Note>
      ) : (
        /* Two cards like Going / Return — the old portal's Workbook Delivery and Workbook Delivery (Return) */
        <div className="grid gap-4 lg:grid-cols-2 lg:grid-rows-[auto_auto_1fr] lg:gap-y-0">
          {/* Delivery, in the Travel / Stay style: copies ○──📦┄┄● where they go, what's asked for, then the dispatch */}
          <section className="flex flex-col rounded-2xl border border-primary/[0.12] bg-primary/[0.035] lg:row-span-3 lg:grid lg:grid-rows-subgrid" aria-label="Workbook delivery">
            <div className="flex flex-col px-5 pb-4 pt-4">
              <p className="flex items-baseline gap-2 text-[13px]">
                <span className="font-semibold text-text">Delivery</span>
                <span className="text-text-muted">needed by {wb.neededBy}</span>
              </p>
              {/* Both ends top-aligned (centred, a wrapped venue name pushed "Copies" down); the short copies side takes
                  only what it needs, so the venue name gets the rest of the row */}
              <div className="mt-3 flex min-w-0 flex-1 flex-wrap content-between items-start gap-x-6 gap-y-2">
                <div className="min-w-0 shrink-0">
                  <p className="text-[11px] text-text-muted">Copies</p>
                  <p className="text-[15px] font-semibold text-text">{wb.count}</p>
                  <p className="text-xs text-text-secondary">{wb.split}</p>
                </div>
                <GlideLine icon={Package} at={w.status === 'done' ? 1 : 0} className="order-last basis-full py-1" />
                <div className="min-w-0 flex-1 text-right">
                  <p className="text-[11px] text-text-muted">Deliver to</p>
                  <p className="text-balance text-[15px] font-semibold text-text">{wb.where}</p>
                  <p className="text-xs text-text-secondary">{wb.whereNote}</p>
                </div>
              </div>
            </div>
            <div className="border-t border-primary/[0.1] px-5 py-4">
              <p className="text-xs font-medium text-text-muted">The Training Partner asked for</p>
              <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-3">
                {[
                  ['Copies', wb.copies],
                  ['Spares', `${w.spares ?? 0}`],
                  ['Needed by', wb.neededBy],
                ].map(([k, v]) => (
                  <div key={k} className="min-w-0">
                    <dt className="text-[11px] text-text-muted">{k}</dt>
                    <dd className="text-[13px] font-medium leading-snug text-text">{v}</dd>
                  </div>
                ))}
              </dl>
              {!p.participants.list.length && <p className="mt-2.5 text-xs text-text-muted">Participants aren’t added yet, so the count will grow.</p>}
            </div>
            <div className="border-t border-primary/[0.1] px-5 py-4">
              <BookIt
                key={w.status}
                booked={w.status === 'done' ? (w.tracking ? `tracking ${w.tracking}` : true) : null}
                file={w.status === 'done' ? w.dispatchFile : null}
                doneWord="Dispatched"
                optional
                hideLabel
                label="Courier tracking number (optional)"
                placeholder="Tracking no. (optional)"
                onBook={(ref, file) => send({ status: 'done', tracking: ref || null, dispatchFile: file }, 'Workbooks dispatched', 'The Training Partner sees it in the program.')}
                onUndo={() => send({ status: 'waiting', tracking: null, dispatchFile: null }, 'Dispatch undone')}
              />
            </div>
          </section>
          <WorkbookReturn p={p} w={w} wb={wb} send={send} />
        </div>
      )}
    </TabCard>
  );
}

/* ------------------------------------------------------------------ Extra charges */

const REIMBURSE = [
  { value: 'BYLD', label: 'BYLD' },
  { value: 'Client', label: 'Client' },
];
const CHANNELS = [
  ['sms', 'SMS'],
  ['email', 'Email'],
  ['whatsapp', 'WhatsApp'],
];

/**
 * One trainer's extra charges, like the old portal's Manage By Company › Miscellaneous (per trainer): who reimburses
 * them, the expense type + amount list with its total, an add row, and sharing the list with the trainer
 */
function TrainerCharges({ p, person, role, list, meta, write, saveMeta }) {
  const [draft, setDraft] = useState({ what: '', amount: '' });
  const [adding, setAdding] = useState(false);
  const [via, setVia] = useState(meta.shared?.via ?? ['email']);
  const total = list.reduce((n, c) => n + Number(c.amount || 0), 0);
  const ok = draft.what.trim() && Number(draft.amount) > 0;
  const name = first(person.name);
  const add = (e) => {
    e.preventDefault();
    if (!ok) return;
    write([...p.charges, { id: `ch-${Date.now().toString(36)}`, trainerId: person.id, what: draft.what.trim(), amount: Number(draft.amount) }], `Charge added for ${name}`);
    setDraft({ what: '', amount: '' });
    setAdding(false);
  };
  const channelWords = (v) => CHANNELS.filter(([k]) => v.includes(k)).map(([, l]) => l).join(' and ');

  return (
    /* Read like a bill (picked from previews: "Like a bill"): the trainer with who reimburses them and "Add charge" up
       top; the charges, then a bold Total right under them; sharing on one line at the bottom */
    <section className="flex flex-col rounded-2xl border border-primary/[0.12] bg-primary/[0.035]" aria-label={`${person.name}'s charges`}>
      <div className="flex items-center gap-3 px-5 py-4">
        <Avatar name={person.name} src={person.photo} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="text-[14px] font-semibold leading-snug text-text">{person.name}</p>
          <p className="flex flex-wrap items-center gap-x-1 text-xs text-text-muted">
            {role} · reimbursed by
            {/* A quiet inline choice (BYLD / Client), the old portal's "Expense reimburse by?" */}
            <span className="relative inline-flex items-center">
              <select
                value={meta.reimburseBy ?? 'BYLD'}
                onChange={(e) => saveMeta({ reimburseBy: e.target.value }, `${name}’s expenses: reimbursed by ${e.target.value}`)}
                aria-label={`Who reimburses ${name}’s expenses`}
                className="cursor-pointer appearance-none rounded bg-transparent py-0.5 pl-1 pr-4 text-xs font-medium text-primary-text hover:bg-primary/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
              >
                {REIMBURSE.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-0.5 size-3 text-primary-text" aria-hidden="true" />
            </span>
          </p>
        </div>
        {!adding && (
          <Button size="sm" variant="secondary" leftIcon={Plus} onClick={() => setAdding(true)} aria-label={`Add a charge for ${name}`}>
            {/* One text item, so the button's icon gap doesn't also split "Add" and "charge" (phones: just "Add") */}
            <span>
              Add<span className="max-sm:hidden"> charge</span>
            </span>
          </Button>
        )}
      </div>

      {/* The bill: each charge, the new one being added (if any), then the total under a firmer line — amounts in one
          column, the remove buttons in another */}
      <div className="border-t border-primary/[0.1] px-5 pb-4 pt-2 @container">
        {adding && (
          <form onSubmit={add} className="mb-2 mt-1 grid gap-2 @min-[26rem]:grid-cols-[minmax(0,1fr)_7rem_auto_auto]">
            <Input autoFocus value={draft.what} onChange={(e) => setDraft((d) => ({ ...d, what: e.target.value }))} placeholder="Expense, e.g. Airport cab" aria-label={`Expense type for ${name}`} />
            <Input value={draft.amount} onChange={(e) => setDraft((d) => ({ ...d, amount: e.target.value.replace(/[^\d]/g, '') }))} placeholder="Amount ₹" inputMode="numeric" aria-label="Amount in rupees" />
            <Button type="submit" disabled={!ok}>
              Add
            </Button>
            <Button variant="ghost" onClick={() => setAdding(false)}>
              Cancel
            </Button>
          </form>
        )}
        <div className="grid grid-cols-[minmax(0,1fr)_auto_2rem] items-center gap-x-3">
          {list.length ? (
            list.map((c) => (
              <div key={c.id} className="col-span-3 grid grid-cols-subgrid items-center py-1">
                <span className="text-[13.5px] text-text">{c.what}</span>
                <span className="text-right text-[13.5px] tabular-nums text-text">{rupees(c.amount)}</span>
                <IconButton icon={Trash2} label={`Remove ${c.what}`} size="sm" variant="ghost" onClick={() => write(p.charges.filter((x) => x.id !== c.id), 'Charge removed')} />
              </div>
            ))
          ) : (
            <p className="col-span-3 py-2 text-[13px] text-text-secondary">No charges yet.</p>
          )}
          <div className="col-span-3 mt-1.5 grid grid-cols-subgrid items-center border-t border-text-muted/30 pt-2.5">
            <span className="text-[13.5px] font-semibold text-text">Total</span>
            <span className="text-right text-[15px] font-semibold tabular-nums text-text">{rupees(total)}</span>
            <span aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* Sharing with the trainer (the old portal's SMS / Email / WhatsApp + Share Detail): when it was last shared and
          the channels on the left, the button on the right — at the card's bottom */}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-primary/[0.1] px-5 py-4">
        <div className="min-w-0">
          <p className="text-xs text-text-muted">{meta.shared ? `Shared ${shortDate(meta.shared.at)} by ${channelWords(meta.shared.via)}` : `Not shared with ${name} yet`}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1.5">
            {CHANNELS.map(([k, l]) => (
              <Checkbox key={k} label={l} checked={via.includes(k)} onChange={(e) => setVia((v) => (e.target.checked ? [...v, k] : v.filter((x) => x !== k)))} />
            ))}
          </div>
        </div>
        <Button
          size="sm"
          variant="secondary"
          leftIcon={Send}
          disabled={!list.length || !via.length}
          onClick={() => saveMeta({ shared: { at: new Date().toISOString(), via } }, `Charges shared with ${name}`, `Sent by ${channelWords(via)}.`)}
        >
          {meta.shared ? 'Share again' : 'Share'}
        </Button>
      </div>
    </section>
  );
}

function ChargesTab({ p, save }) {
  const people = p.facilitators.trainers.filter((x) => x.state === 'confirmed' && x.person).map((x) => x.person);
  const total = p.charges.reduce((n, c) => n + Number(c.amount || 0), 0);
  const write = (next, msg) => save(() => logisticsApi.saveCharges(p.project.id, p.program.id, next), msg);
  // Older charges without a trainer count under the first one
  const of = (id, i) => p.charges.filter((c) => c.trainerId === id || (!c.trainerId && i === 0));

  return (
    <TabCard icon={IndianRupee} tone="success" title="Extra charges" description="Cabs, meals, courier and anything else spent for each trainer." status={p.charges.length ? S('done', `${rupees(total)} in all`) : null}>
      {!people.length ? (
        <Note>Charges are added per trainer — they show here once a trainer is confirmed.</Note>
      ) : (
        <div className={cn('grid gap-4', people.length > 1 && 'lg:grid-cols-2')}>
          {people.map((person, i) => (
            <TrainerCharges
              key={person.id}
              p={p}
              person={person}
              role={i === 0 ? 'Trainer' : 'Co-trainer'}
              list={of(person.id, i)}
              meta={p.chargesMeta[person.id] ?? {}}
              write={write}
              saveMeta={(patch, msg, desc) => save(() => logisticsApi.saveChargesMeta(p.project.id, p.program.id, person.id, patch), msg, desc)}
            />
          ))}
        </div>
      )}
    </TabCard>
  );
}

/* ------------------------------------------------------------------ The page */

const TABS = [
  { value: 'venue', label: 'Venue', icon: Building },
  { value: 'travel', label: 'Travel', icon: Plane },
  { value: 'stay', label: 'Stay', icon: Hotel },
  { value: 'workbooks', label: 'Workbooks', icon: BookCopy },
  { value: 'charges', label: 'Extra charges', icon: IndianRupee },
];

/** The program's hero (the Client details look): logo, name, client · city · dates, and the back button */
function ProgramHero({ p, onBack }) {
  const client = p.project.client;
  const imageColor = useLogoColor(client.logo);
  const color = client.logo ? imageColor : monogramColor(client.code ?? client.name);
  const g = p.program;
  return (
    <Card tint="primary" tintColor={color} padding="none" className="relative overflow-hidden rounded-b-none border-b-0">
      <div className="flex flex-col gap-5 px-5 py-6 sm:px-7 sm:py-7 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-start gap-4 sm:items-center">
          <ClientLogo client={client} size="lg" className="size-14 rounded-2xl text-lg sm:size-16" />
          <div className="min-w-0">
            <h1 className="text-lg font-bold leading-6 text-text max-sm:pr-8 sm:text-2xl sm:leading-8">{g.program}</h1>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-text-secondary">
              {[client.name, p.venueCity, rangeLabel(g.start, g.end), whenLabel(g.start, g.end).toLowerCase()].map((x, i) => (
                <span key={x} className="inline-flex items-center gap-x-2.5">
                  {i > 0 && (
                    <span className="text-text-muted/60" aria-hidden="true">
                      ·
                    </span>
                  )}
                  {x}
                </span>
              ))}
            </p>
          </div>
        </div>
        <HeroMobileActions onBack={onBack} backLabel="All programs" />
        <Button variant="secondary" leftIcon={ArrowLeft} onClick={onBack} className="shrink-0 max-sm:hidden">
          All programs
        </Button>
      </div>
    </Card>
  );
}

/**
 * Logistics › a program — laid out like the Training Partner's Client details (asked for): a hero card with the program,
 * the same section tab bar on its bottom edge (Venue · Travel · Stay · Workbooks · Extra charges; a dot marks the ones
 * with something to do), then the open tab as its own softly tinted card with a TabHeader (icon, title + status, one
 * line). As in the old portal, everything is simply Logistics' job — no per-item "Company / Client" switch. ?tab= keeps
 * the tab. Saves into the program's workspace, so the Training Partner sees the same thing.
 */
export default function LogisticsProgram() {
  const { projectId, programId } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const toast = useToast();
  const { data: p, loading, error, reload, setData } = useAsync(() => logisticsApi.get(projectId, programId), [projectId, programId]);
  const back = () => navigate('/programs');

  /** Runs a save, swaps in the fresh program and says so (true when it worked) */
  const save = async (fn, msg, description) => {
    try {
      setData(await fn());
      if (msg) toast.success(msg, description ? { description } : undefined);
      return true;
    } catch (e) {
      toast.error('Couldn’t save that', { description: e.message });
      return false;
    }
  };

  if (error) return <ErrorState title="Couldn’t load this program" description={error.message} onRetry={reload} />;
  if (loading && !p)
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-36 rounded-card" />
        <Skeleton className="h-64 rounded-card" />
      </div>
    );
  if (!p)
    return (
      <Card>
        <EmptyState
          icon={SearchX}
          title="Program not found"
          description="It may have been moved or finished."
          action={
            <Button variant="secondary" leftIcon={ArrowLeft} onClick={back}>
              All programs
            </Button>
          }
        />
      </Card>
    );

  // First open: the first tab with something to do
  const todo = (k) => p.areas[k]?.tone === 'todo';
  const asked = params.get('tab');
  const tab = TABS.some((t) => t.value === asked) ? asked : (TABS.find((t) => todo(t.value))?.value ?? 'venue');
  const openTab = (value) => setParams({ tab: value }, { replace: true });
  const tabs = TABS.map((t) => (todo(t.value) ? { ...t, dot: 'Something to do' } : t));

  return (
    // No gap: the hero and its sticky tab bar sit flush; the tab gets its own top margin (as on Client details)
    <div className="flex flex-col lg:flex-1">
      <ProgramHero p={p} onBack={back} />
      {p.areas.locked ? (
        <Card className="rounded-t-none">
          <div className="flex items-center gap-3">
            <Lock className="size-4 shrink-0 text-text-muted" aria-hidden="true" />
            <Note>Opens once the client’s agreement is approved — the Training Partner is on it.</Note>
          </div>
        </Card>
      ) : (
        <>
          <SectionTabs tabs={tabs} value={tab} onChange={openTab} ariaLabel="Program logistics" idBase="logistics" />
          <TabPanel value={tab} idBase="logistics" key={tab} className="mt-6 min-w-0 max-sm:mt-4 lg:flex lg:flex-1 lg:flex-col lg:[&>*]:flex-1">
            {tab === 'venue' && <VenueTab key={p.venue.details ? 'set' : 'empty'} p={p} save={save} />}
            {tab === 'travel' && <TripsTab p={p} part="travel" save={save} />}
            {tab === 'stay' && <TripsTab p={p} part="stay" save={save} />}
            {tab === 'workbooks' && <WorkbooksTab p={p} save={save} />}
            {tab === 'charges' && <ChargesTab p={p} save={save} />}
          </TabPanel>
        </>
      )}
    </div>
  );
}
