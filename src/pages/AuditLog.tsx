import { useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { Search, ShieldCheck } from 'lucide-react';
import { Card } from '../components/core/Card';
import { Badge } from '../components/core/Badge';
import { Input } from '../components/forms/Input';
import { Select } from '../components/forms/Select';
import { Table, Pagination } from '../admin/Widgets';
import type { Column } from '../admin/Widgets';
import { listAuditLogs } from '../api/audit';
import type { AuditEntry, AuditAction } from '../api/audit';
import type { Meta } from '../api/client';

// ─── Presentation helpers ─────────────────────────────────────────────────────
type Tone = 'success' | 'danger' | 'warning' | 'info' | 'neutral';

const ACTION_TONE: Record<AuditAction, Tone> = {
  USER_CREATED:         'success',
  USER_SUSPENDED:       'danger',
  USER_UNSUSPENDED:     'success',
  USER_DELETED:         'danger',
  USER_ROLE_CHANGED:    'warning',
  MEAL_APPROVED:        'success',
  MEAL_REJECTED:        'danger',
  MEAL_DELETED:         'danger',
  REPORT_RESOLVED:      'success',
  REPORT_DISMISSED:     'neutral',
  INGREDIENT_CREATED:   'info',
  INGREDIENT_UPDATED:   'info',
  INGREDIENT_DELETED:   'warning',
  NOTIFICATION_SENT:    'info',
  EMAIL_SENT:           'info',
};

const ACTION_LABEL: Record<AuditAction, string> = {
  USER_CREATED:         'User Created',
  USER_SUSPENDED:       'User Suspended',
  USER_UNSUSPENDED:     'User Unsuspended',
  USER_DELETED:         'User Deleted',
  USER_ROLE_CHANGED:    'Role Changed',
  MEAL_APPROVED:        'Meal Approved',
  MEAL_REJECTED:        'Meal Rejected',
  MEAL_DELETED:         'Meal Deleted',
  REPORT_RESOLVED:      'Report Resolved',
  REPORT_DISMISSED:     'Report Dismissed',
  INGREDIENT_CREATED:   'Ingredient Created',
  INGREDIENT_UPDATED:   'Ingredient Updated',
  INGREDIENT_DELETED:   'Ingredient Deleted',
  NOTIFICATION_SENT:    'Notification Sent',
  EMAIL_SENT:           'Email Sent',
};

const ACTION_FILTER_OPTIONS = [
  { value: 'all',                label: 'Action: All' },
  { value: 'USER_CREATED',       label: 'User Created' },
  { value: 'MEAL_APPROVED',      label: 'Meal Approved' },
  { value: 'MEAL_REJECTED',      label: 'Meal Rejected' },
  { value: 'USER_SUSPENDED',     label: 'User Suspended' },
  { value: 'USER_DELETED',       label: 'User Deleted' },
  { value: 'REPORT_RESOLVED',    label: 'Report Resolved' },
  { value: 'REPORT_DISMISSED',   label: 'Report Dismissed' },
  { value: 'NOTIFICATION_SENT',  label: 'Notification Sent' },
  { value: 'EMAIL_SENT',         label: 'Email Sent' },
];

function formatDateTime(dateStr: string) {
  return new Date(dateStr).toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

const COLUMNS: Column[] = [
  { key: 'admin',    label: 'Admin' },
  { key: 'action',   label: 'Action',        width: 170 },
  { key: 'resource', label: 'Resource' },
  { key: 'ip',       label: 'IP Address',    width: 130 },
  { key: 'time',     label: 'Timestamp',     width: 180 },
];

export function AuditLog() {
  const [entries,  setEntries]  = useState<AuditEntry[]>([]);
  const [meta,     setMeta]     = useState<Meta | null>(null);
  const [page,     setPage]     = useState(1);
  const [search,   setSearch]   = useState('');
  const [action,   setAction]   = useState('all');
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const { entries: data, meta: m } = await listAuditLogs({ page, limit: 10, search: search || undefined, action });
        if (active) { setEntries(data); setMeta(m); }
      } catch {
        /* keep previous rows */
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [page, search, action]);

  function renderCell(row: AuditEntry, key: string): ReactNode {
    switch (key) {
      case 'admin':
        return (
          <div>
            <p className="text-sm font-semibold text-strong m-0 leading-snug">{row.admin.name}</p>
            <p className="text-xs text-muted m-0 mt-0.5">{row.admin.email}</p>
          </div>
        );
      case 'action': {
        const tone = ACTION_TONE[row.action] ?? 'neutral';
        return <Badge tone={tone} size="sm">{ACTION_LABEL[row.action] ?? row.action}</Badge>;
      }
      case 'resource':
        return (
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-subtle uppercase tracking-wide">{row.resource_type}</span>
            <span className="text-subtle">·</span>
            <span className="text-sm text-body">{row.resource_label}</span>
          </div>
        );
      case 'ip':
        return <span className="font-mono text-xs text-muted">{row.ip}</span>;
      case 'time':
        return <span className="text-xs text-muted">{formatDateTime(row.created_at)}</span>;
      default:
        return null;
    }
  }

  return (
    <Card padding="md" className={loading ? 'opacity-70 transition-opacity' : ''}>
      <div className="flex items-center gap-2 mb-5">
        <ShieldCheck size={18} className="text-muted shrink-0" />
        <p className="text-sm text-muted m-0">
          A read-only record of all admin and moderator actions on the platform.
        </p>
      </div>

      <div className="flex items-end gap-3 mb-5 flex-wrap">
        <div className="flex-1 min-w-[220px]">
          <Input
            iconLeft={<Search size={16} />}
            placeholder="Search by admin, resource…"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <Select
          value={action}
          onChange={e => { setAction(e.target.value); setPage(1); }}
          options={ACTION_FILTER_OPTIONS}
        />
      </div>

      <Table columns={COLUMNS} rows={entries} renderCell={renderCell} />
      <Pagination
        total={meta?.total ?? 0}
        shown={entries.length}
        label="log entries"
        page={page}
        pages={meta?.total_pages ?? 1}
        onPageChange={setPage}
      />
    </Card>
  );
}
