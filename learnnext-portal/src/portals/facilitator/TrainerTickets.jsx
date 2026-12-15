import { useMemo, useState } from 'react';
import { ChevronRight, LifeBuoy, MessageSquareText, Plus, RotateCcw, Send } from 'lucide-react';
import { cn } from '@/utils/cn';
import { formatDateTime, formatRelative } from '@/utils/formatDate';
import { useToast } from '@/hooks/useToast';
import { trainerApi } from '@/services/api';
import { Button, Drawer, FormField, Input, ListToolbar, Modal, Select, Textarea } from '@/components/ui';
import { EmptyState } from '@/components/feedback';
import { StatPills } from '@/shared/clients/components/ClientStats';
import { lastMessage, supportActions, useTickets } from '@/portals/training-partner/support/supportStore';

/** Ticket categories a trainer raises (the old portal's Ticket Category / Sub Category) */
const CATEGORIES = {
  'Travel and stay': ['Booking change', 'Reimbursement', 'Hotel'],
  'Content and kits': ['Slides', 'Trainer kit', 'Workbooks'],
  Payments: ['Invoice', 'Payment status', 'Bank details'],
  'Program schedule': ['Session timing', 'Venue', 'Participants'],
  Other: ['Something else'],
};
const EMPTY = { category: 'Travel and stay', subCategory: 'Booking change', subject: '', description: '' };

/** Open / Closed as a dot + word, and whose turn it is */
function TicketState({ t }) {
  const waiting = t.status === 'open' && lastMessage(t).by === 'user';
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] text-text">
      <span className={cn('size-1.5 shrink-0 rounded-full', t.status === 'closed' ? 'bg-text-muted/50' : waiting ? 'bg-warning-main' : 'bg-success-main')} aria-hidden="true" />
      {t.status === 'closed' ? 'Closed' : waiting ? 'Waiting for a reply' : 'Replied'}
    </span>
  );
}

/** One ticket's conversation, with a reply box (and Close / Re-open) */
function TicketDrawer({ ticket: t, me, onClose }) {
  const toast = useToast();
  const [text, setText] = useState('');
  return (
    <Drawer open={Boolean(t)} onClose={onClose} title={t?.subject} description={t ? `${t.number} · ${t.category} › ${t.subCategory}` : undefined} icon={MessageSquareText}>
      {t && (
        <div className="flex flex-col gap-4">
          <ol className="flex flex-col gap-3">
            {t.messages.map((m) => (
              <li key={m.id} className={cn('max-w-[88%] rounded-2xl px-3.5 py-2.5', m.by === 'user' ? 'self-end rounded-br-md bg-primary/[0.08]' : 'self-start rounded-bl-md bg-text-muted/[0.08]')}>
                <p className="text-[13.5px] leading-relaxed text-text">{m.text}</p>
                <p className="mt-1 text-[11px] text-text-muted">
                  {m.by === 'user' ? 'You' : m.author} · {formatDateTime(m.at)}
                </p>
              </li>
            ))}
          </ol>
          {t.status === 'open' ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!text.trim()) return;
                supportActions.userReply(t.id, me.name, text.trim());
                setText('');
                toast.success('Reply sent');
              }}
              className="flex flex-col gap-2 border-t border-border pt-4"
            >
              <Textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a reply" aria-label="Your reply" />
              <div className="flex flex-wrap justify-between gap-2">
                <Button variant="ghost" onClick={() => (supportActions.close(t.id, me.name), toast.success('Ticket closed'))}>
                  Close ticket
                </Button>
                <Button type="submit" leftIcon={Send} disabled={!text.trim()}>
                  Send
                </Button>
              </div>
            </form>
          ) : (
            <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
              <p className="text-[13px] text-text-secondary">Closed by {t.closedBy}.</p>
              <Button variant="secondary" leftIcon={RotateCcw} onClick={() => (supportActions.reopen(t.id), toast.success('Ticket re-opened'))}>
                Re-open
              </Button>
            </div>
          )}
        </div>
      )}
    </Drawer>
  );
}

/**
 * Facilitator › My tickets (the old portal's Support): the trainer's tickets — the same ones the Training Partner
 * answers on its Support desk — with Raise a ticket, a conversation drawer to reply, and Close / Re-open.
 */
export default function TrainerTickets() {
  const toast = useToast();
  const me = trainerApi.me();
  const all = useTickets();
  const mine = useMemo(() => all.filter((t) => t.from === 'facilitator' && t.name === me?.name), [all, me]);
  const [pill, setPill] = useState('all');
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState(null);
  const [raising, setRaising] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [tried, setTried] = useState(false);
  const rows = mine
    .filter((t) => pill === 'all' || (pill === 'open' ? t.status === 'open' : t.status === 'closed'))
    .filter((t) => !search.trim() || [t.subject, t.number, t.category].some((x) => x.toLowerCase().includes(search.trim().toLowerCase())));
  const open = mine.find((t) => t.id === openId) ?? null;
  const raise = (e) => {
    e.preventDefault();
    setTried(true);
    if (!form.subject.trim() || !form.description.trim()) return;
    const t = supportActions.raise({ from: 'facilitator', name: me.name, email: me.email, photo: me.photo, ...form, subject: form.subject.trim(), description: form.description.trim() });
    setRaising(false);
    setForm(EMPTY);
    setTried(false);
    toast.success('Ticket raised', { description: `${t.number} — the Training Partner will reply here.` });
  };

  return (
    <div className="flex flex-col gap-6 lg:flex-1">
      <div className="ln-flat-mobile overflow-clip rounded-card border border-glass-border shadow-card glass lg:flex lg:flex-1 lg:flex-col">
        <div className="border-b border-border-strong p-3 max-sm:border-b-0 max-sm:pb-0 max-sm:pt-1 sm:px-5 sm:py-3.5">
          <ListToolbar
            renderSummary={(className) => (
              <StatPills
                ariaLabel="Tickets"
                value={pill}
                onChange={setPill}
                className={className}
                items={[
                  { key: 'all', label: 'All tickets', value: mine.length, tone: 'blue', filterable: true },
                  { key: 'open', label: 'Open', value: mine.filter((t) => t.status === 'open').length, tone: 'amber', filterable: true },
                  { key: 'closed', label: 'Closed', value: mine.filter((t) => t.status === 'closed').length, tone: 'green', filterable: true },
                ]}
              />
            )}
            summaryOnPhones
            search={search}
            onSearch={setSearch}
            searchPlaceholder="Search tickets…"
            searchLabel="Search tickets"
            addLabel="Raise a ticket"
            onAdd={() => setRaising(true)}
          />
        </div>
        {rows.length ? (
          <ul className="divide-y divide-border">
            {rows.map((t) => (
              <li key={t.id}>
                <button type="button" onClick={() => setOpenId(t.id)} className="group flex w-full items-center gap-4 px-5 py-3.5 text-left transition-colors hover:bg-primary/[0.03] focus-visible:bg-primary/[0.05] focus-visible:outline-none max-sm:px-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-semibold text-text group-hover:text-primary-text">{t.subject}</p>
                    <p className="mt-0.5 text-xs text-text-muted">
                      {t.number} · {t.category} › {t.subCategory} · {formatRelative(lastMessage(t).at)}
                    </p>
                  </div>
                  <TicketState t={t} />
                  <ChevronRight className="size-4 shrink-0 text-text-muted transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            compact
            icon={LifeBuoy}
            title={mine.length ? 'No tickets match' : 'No tickets yet'}
            description={mine.length ? 'Try another pill or search.' : 'Raise a ticket and the Training Partner will reply here.'}
            action={
              !mine.length && (
                <Button leftIcon={Plus} onClick={() => setRaising(true)}>
                  Raise a ticket
                </Button>
              )
            }
          />
        )}
      </div>

      <TicketDrawer ticket={open} me={me} onClose={() => setOpenId(null)} />

      <Modal
        open={raising}
        onClose={() => setRaising(false)}
        title="Raise a ticket"
        description="The Training Partner replies here."
        icon={LifeBuoy}
        footer={
          <>
            <Button variant="ghost" onClick={() => setRaising(false)}>
              Cancel
            </Button>
            <Button type="submit" form="raise-ticket" leftIcon={Send}>
              Raise ticket
            </Button>
          </>
        }
      >
        <form id="raise-ticket" onSubmit={raise} className="grid gap-4 sm:grid-cols-2">
          <FormField label="Category">
            <Select options={Object.keys(CATEGORIES).map((c) => ({ value: c, label: c }))} value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value, subCategory: CATEGORIES[e.target.value][0] }))} />
          </FormField>
          <FormField label="Sub-category">
            <Select options={CATEGORIES[form.category].map((c) => ({ value: c, label: c }))} value={form.subCategory} onChange={(e) => setForm((f) => ({ ...f, subCategory: e.target.value }))} />
          </FormField>
          <FormField label="Subject" required error={tried && !form.subject.trim() ? 'Add a subject' : undefined} className="sm:col-span-2">
            <Input value={form.subject} onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))} placeholder="Earlier flight for the Mumbai program" />
          </FormField>
          <FormField label="What do you need?" required error={tried && !form.description.trim() ? 'Describe what you need' : undefined} className="sm:col-span-2">
            <Textarea rows={4} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          </FormField>
        </form>
      </Modal>
    </div>
  );
}
