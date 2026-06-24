import { useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { Send, Clock, CheckCircle, XCircle } from 'lucide-react';
import { Card } from '../components/core/Card';
import { Badge } from '../components/core/Badge';
import { Button } from '../components/core/Button';
import { Input } from '../components/forms/Input';
import { RadioGroup } from '../components/forms/RadioGroup';
import { Tabs } from '../components/navigation/Tabs';
import { UserSearchPicker } from '../components/users/UserSearchPicker';
import type { PickedUser } from '../components/users/UserSearchPicker';
import { Table, Pagination } from '../admin/Widgets';
import type { Column } from '../admin/Widgets';
import { broadcastEmail, listEmailHistory } from '../api/notifications';
import type { BroadcastTarget, EmailStatus, SentEmail } from '../api/notifications';
import type { Meta } from '../api/client';

const STATUS_TONE: Record<EmailStatus, 'success' | 'danger' | 'warning'> = {
  SENT: 'success', FAILED: 'danger', PENDING: 'warning',
};
const STATUS_ICON: Record<EmailStatus, typeof CheckCircle> = {
  SENT: CheckCircle, FAILED: XCircle, PENDING: Clock,
};

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// ─── History tab ──────────────────────────────────────────────────────────────
const HISTORY_COLS: Column[] = [
  { key: 'subject', label: 'Subject' },
  { key: 'target', label: 'Audience', width: 150 },
  { key: 'recipients', label: 'Recipients', align: 'right', width: 110 },
  { key: 'status', label: 'Status', width: 100 },
  { key: 'date', label: 'Sent', width: 140 },
];

function HistoryTab() {
  const [emails, setEmails] = useState<SentEmail[]>([]);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const limit = 10;

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const { emails: data, meta: m } = await listEmailHistory({ page, limit });
        if (active) { setEmails(data); setMeta(m); }
      } catch {
        /* keep previous rows */
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [page]);

  function renderCell(row: SentEmail, key: string): ReactNode {
    switch (key) {
      case 'subject':
        return <span className="text-sm font-semibold text-strong">{row.subject}</span>;
      case 'target':
        return <span className="text-muted">{row.target}</span>;
      case 'recipients':
        return <span className="tabular-nums font-medium text-body">{row.recipient_count.toLocaleString()}</span>;
      case 'status': {
        const Icon = STATUS_ICON[row.status];
        return (
          <Badge tone={STATUS_TONE[row.status]} size="sm">
            <Icon size={11} className="shrink-0" />
            {row.status.charAt(0) + row.status.slice(1).toLowerCase()}
          </Badge>
        );
      }
      case 'date':
        return <span className="text-muted">{formatDate(row.sent_at)}</span>;
      default:
        return null;
    }
  }

  return (
    <div className={loading ? 'opacity-70 transition-opacity' : ''}>
      <Table columns={HISTORY_COLS} rows={emails} renderCell={renderCell} />
      <Pagination
        total={meta?.total ?? 0}
        shown={emails.length}
        label="emails"
        page={page}
        pages={meta?.total_pages ?? 1}
        onPageChange={setPage}
      />
    </div>
  );
}

// ─── Compose tab ──────────────────────────────────────────────────────────────
const TARGET_OPTIONS = [
  { value: 'ALL', label: 'All Users' },
  { value: 'ACTIVE', label: 'Active Users' },
  { value: 'SUSPENDED', label: 'Suspended Users' },
  { value: 'SPECIFIC', label: 'Specific Users' },
];

function ComposeTab() {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [target, setTarget] = useState<BroadcastTarget>('ALL');
  const [specificUsers, setSpecificUsers] = useState<PickedUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function validate() {
    const errs: Record<string, string> = {};
    if (!subject.trim()) errs.subject = 'Subject is required.';
    if (!body.trim()) errs.body = 'Body is required.';
    if (target === 'SPECIFIC' && specificUsers.length === 0) errs.users = 'Select at least one user.';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSend() {
    if (!validate()) return;
    setLoading(true);
    setError(null);
    setSent(null);
    broadcastEmail({
      subject,
      body,
      target,
      ...(target === 'SPECIFIC' ? { user_ids: specificUsers.map(u => u.id) } : {}),
    })
      .then(({ sent: n }) => { setSent(n); setFieldErrors({}); })
      .catch(e => setError(e instanceof Error ? e.message : 'Failed to send email.'))
      .finally(() => setLoading(false));
  }

  function handleCancel() {
    setSubject(''); setBody(''); setTarget('ALL');
    setSpecificUsers([]); setSent(null); setError(null); setFieldErrors({});
  }

  return (
    <div className="flex flex-col gap-5">
      <Input
        label="Subject"
        placeholder="Email subject line"
        value={subject}
        onChange={e => { setSubject(e.target.value); setFieldErrors(f => ({ ...f, subject: '' })); }}
        disabled={loading}
        error={fieldErrors.subject}
      />

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-semibold leading-snug text-strong">Body</label>
        <textarea
          rows={6}
          value={body}
          onChange={e => { setBody(e.target.value); setFieldErrors(f => ({ ...f, body: '' })); }}
          disabled={loading}
          placeholder="Write your email content here…"
          className={[
            'w-full resize-y px-3.5 py-3 rounded-md text-base text-strong font-sans outline-none',
            'transition-[border-color,box-shadow] duration-[120ms]',
            'focus:border-primary focus:shadow-focus',
            loading ? 'bg-sunken' : 'bg-white',
            fieldErrors.body ? 'border-2 border-danger' : 'border border-border',
          ].join(' ')}
        />
        {fieldErrors.body && <span className="text-xs text-danger-text">{fieldErrors.body}</span>}
      </div>

      <div className="flex flex-col gap-3">
        <label className="text-sm font-semibold leading-snug text-strong">Recipient Audience</label>
        <RadioGroup
          options={TARGET_OPTIONS}
          value={target}
          onChange={v => { setTarget(v as BroadcastTarget); setSpecificUsers([]); setFieldErrors(f => ({ ...f, users: '' })); }}
        />
        {target === 'SPECIFIC' && (
          <div className="mt-1 pl-7">
            <UserSearchPicker
              selected={specificUsers}
              onChange={users => { setSpecificUsers(users); setFieldErrors(f => ({ ...f, users: '' })); }}
              error={fieldErrors.users}
            />
          </div>
        )}
      </div>

      {sent !== null && (
        <Badge tone="success">Email sent to {sent.toLocaleString()} {sent === 1 ? 'user' : 'users'}</Badge>
      )}
      {error && <Badge tone="danger">{error}</Badge>}

      <div className="flex justify-end gap-2.5 border-t border-border-soft pt-5">
        <Button variant="secondary" onClick={handleCancel} disabled={loading}>Cancel</Button>
        <Button variant="primary" iconLeft={<Send size={15} />} onClick={handleSend} disabled={loading}>
          {loading ? 'Sending…' : 'Send Email'}
        </Button>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
const TABS = [
  { key: 'compose', label: 'Compose' },
  { key: 'history', label: 'History' },
];

export function Emails() {
  const [tab, setTab] = useState('compose');

  return (
    <Card padding="lg" className="max-w-[760px]">
      <Tabs tabs={TABS} value={tab} onChange={setTab} className="mb-6" />
      {tab === 'compose' ? <ComposeTab /> : <HistoryTab />}
    </Card>
  );
}
