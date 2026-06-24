import { useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { Search, Filter } from 'lucide-react';
import { Card } from '../components/core/Card';
import { Badge } from '../components/core/Badge';
import { Button } from '../components/core/Button';
import { Input } from '../components/forms/Input';
import { Select } from '../components/forms/Select';
import { Table, Pagination, RowActions } from '../admin/Widgets';
import type { Column } from '../admin/Widgets';
import { ReportDetailModal } from '../components/reports/ReportDetailModal';
import { listReports } from '../api/reports';
import type { Report } from '../api/reports';
import type { Meta } from '../api/client';

const STATUS_TONE: Record<string, 'warning' | 'success' | 'neutral'> = {
  PENDING: 'warning', RESOLVED: 'success',
};
const STATUS_LABEL: Record<string, string> = {
  PENDING: 'Pending', RESOLVED: 'Resolved',
};

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const COLUMNS: Column[] = [
  { key: 'id',       label: 'Report ID', width: 110 },
  { key: 'meal',     label: 'Meal' },
  { key: 'reporter', label: 'Reporter' },
  { key: 'reason',   label: 'Reason' },
  { key: 'status',   label: 'Status' },
  { key: 'date',     label: 'Date' },
  { key: 'actions',  label: 'Actions', align: 'right', width: 90 },
];

export function Reports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [pendingSearch, setPendingSearch] = useState('');
  const [pendingStatus, setPendingStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [refetch, setRefetch] = useState(0);
  const [viewTarget, setViewTarget] = useState<Report | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const { reports: data, meta: m } = await listReports({ page, limit: 10, search: search || undefined, status: statusFilter });
        if (active) { setReports(data); setMeta(m); }
      } catch {
        /* keep previous rows */
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [page, search, statusFilter, refetch]);

  function applyFilter() {
    setSearch(pendingSearch);
    setStatusFilter(pendingStatus);
    setPage(1);
  }

  function renderCell(row: Report, key: string, ri: number): ReactNode {
    switch (key) {
      case 'id':
        return <span className="font-semibold text-sm font-mono text-strong">#{(meta ? (meta.total - (page - 1) * 10 - ri) : ri + 1)}</span>;
      case 'meal':
        return <span className="text-sm font-semibold leading-snug text-strong">{row.meal.name}</span>;
      case 'reporter':
        return <span className="text-muted">{row.user.email}</span>;
      case 'reason':
        return <span className="text-body">{row.reason}</span>;
      case 'status': {
        const s = row.status ?? 'PENDING';
        return <Badge tone={STATUS_TONE[s] ?? 'neutral'} dot={s === 'PENDING'} size="sm">{STATUS_LABEL[s] ?? s}</Badge>;
      }
      case 'date':
        return <span className="text-muted">{formatDate(row.created_at)}</span>;
      case 'actions':
        return <RowActions items={['eye']} onAction={() => setViewTarget(row)} />;
      default:
        return null;
    }
  }

  return (
    <>
      <Card padding="md" className={loading ? 'opacity-70 transition-opacity' : ''}>
        <div className="flex items-center gap-3 mb-5">
          <div className="flex-1">
            <Input
              iconLeft={<Search size={16} />}
              placeholder="Search reports…"
              value={pendingSearch}
              onChange={e => setPendingSearch(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') applyFilter(); }}
            />
          </div>
          <Select
            value={pendingStatus}
            onChange={e => setPendingStatus(e.target.value)}
            options={[
              { value: 'all',       label: 'Status: All' },
              { value: 'PENDING',   label: 'Pending' },
              { value: 'RESOLVED',  label: 'Resolved' },
            ]}
          />
          <Button variant="secondary" iconLeft={<Filter size={15} />} onClick={applyFilter}>Filter</Button>
        </div>
        <Table columns={COLUMNS} rows={reports} renderCell={renderCell} />
        <Pagination total={meta?.total ?? 0} shown={reports.length} label="reports" page={page} pages={meta?.total_pages ?? 1} onPageChange={setPage} />
      </Card>

      <ReportDetailModal
        open={!!viewTarget}
        onClose={() => setViewTarget(null)}
        report={viewTarget}
        onActionDone={() => setRefetch(r => r + 1)}
      />
    </>
  );
}
