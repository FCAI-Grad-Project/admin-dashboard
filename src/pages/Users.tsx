import { useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { Search, Plus } from 'lucide-react';
import { Card } from '../components/core/Card';
import { Avatar } from '../components/core/Avatar';
import { Badge } from '../components/core/Badge';
import { Button } from '../components/core/Button';
import { Input } from '../components/forms/Input';
import { Select } from '../components/forms/Select';
import { Table, Pagination, RowActions } from '../admin/Widgets';
import type { Column } from '../admin/Widgets';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { UserDetailModal } from '../components/users/UserDetailModal';
import { UserEditModal } from '../components/users/UserEditModal';
import { UserCreateModal } from '../components/users/UserCreateModal';
import { listUsers, deleteUser } from '../api/users';
import type { User } from '../api/users';
import type { Meta } from '../api/client';

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const COLUMNS: Column[] = [
  { key: 'user', label: 'User' },
  { key: 'email', label: 'Email' },
  { key: 'role', label: 'Role' },
  { key: 'status', label: 'Status' },
  { key: 'joined', label: 'Joined' },
  { key: 'actions', label: 'Actions', align: 'right', width: 90 },
];

export function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('all');
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [refetch, setRefetch] = useState(0);

  const [viewTarget, setViewTarget] = useState<User | null>(null);
  const [editTarget, setEditTarget] = useState<User | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const { users: data, meta: m } = await listUsers({ page, limit: 10, search: search || undefined, role, status });
        if (active) { setUsers(data); setMeta(m); }
      } catch {
        /* keep previous rows */
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [page, search, role, status, refetch]);

  function handleDelete() {
    if (!deleteTarget) return;
    deleteUser(deleteTarget.id).then(() => setRefetch(r => r + 1)).catch(() => { });
  }

  function renderCell(row: User, key: string): ReactNode {
    switch (key) {
      case 'user':
        return (
          <div className="flex items-center gap-[11px]">
            <Avatar name={row.profile?.name ?? row.email} size={34} />
            <span className="text-sm font-semibold leading-snug text-strong">{row.profile?.name ?? row.email}</span>
          </div>
        );
      case 'email':
        return <span className="text-muted">{row.email}</span>;
      case 'role': {
        const roleTone = row.role === 'USER' ? 'neutral' : 'primary';
        const roleLabel = row.role === 'USER' ? 'User' : 'Admin';
        return <Badge tone={roleTone} size="sm">{roleLabel}</Badge>;
      }
      case 'status': {
        const statusTone = row.account_status === 'ACTIVE' ? 'success' : row.account_status === 'SUSPENDED' ? 'danger' : 'warning';
        const statusLabel = row.account_status === 'ACTIVE' ? 'Active' : row.account_status === 'SUSPENDED' ? 'Suspended' : 'Pending';
        return <Badge tone={statusTone} dot size="sm">{statusLabel}</Badge>;
      }
      case 'joined':
        return <span className="text-muted">{formatDate(row.created_at)}</span>;
      case 'actions':
        return (
          <RowActions
            items={['eye', 'edit', 'trash']}
            onAction={name => {
              if (name === 'eye') setViewTarget(row);
              if (name === 'edit') setEditTarget(row);
              if (name === 'trash') setDeleteTarget(row);
            }}
          />
        );
      default:
        return null;
    }
  }

  return (
    <>
      <Card padding="md" className={loading ? 'opacity-70 transition-opacity' : ''}>
        <div className="flex items-end gap-3 mb-5 flex-wrap">
          <div className="flex-1 min-w-[220px]">
            <Input
              iconLeft={<Search size={16} />}
              placeholder="Search users…"
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <Select
            value={role}
            onChange={e => { setRole(e.target.value); setPage(1); }}
            options={[
              { value: 'all', label: 'Role: All' },
              { value: 'USER', label: 'User' },
              { value: 'ADMIN', label: 'Admin' },
            ]}
          />
          <Select
            value={status}
            onChange={e => { setStatus(e.target.value); setPage(1); }}
            options={[
              { value: 'all', label: 'Status: All' },
              { value: 'ACTIVE', label: 'Active' },
              { value: 'SUSPENDED', label: 'Suspended' },
              { value: 'PENDING_VERIFICATION', label: 'Pending' },
            ]}
          />
          <Button variant="primary" iconLeft={<Plus size={16} />} onClick={() => setCreateOpen(true)}>
            Add User
          </Button>
        </div>
        <Table columns={COLUMNS} rows={users} renderCell={renderCell} />
        <Pagination total={meta?.total ?? 0} shown={users.length} label="users" page={page} pages={meta?.total_pages ?? 1} onPageChange={setPage} />
      </Card>

      <UserDetailModal
        open={!!viewTarget}
        onClose={() => setViewTarget(null)}
        userId={viewTarget?.id ?? null}
      />

      <UserEditModal
        key={editTarget?.id ?? 'edit-none'}
        open={!!editTarget}
        onClose={() => setEditTarget(null)}
        onSaved={() => setRefetch(r => r + 1)}
        user={editTarget}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete user?"
        message={`This will permanently delete ${deleteTarget?.profile?.name ?? deleteTarget?.email ?? 'this user'} and all their data. This action cannot be undone.`}
        confirmLabel="Delete"
        danger
      />

      <UserCreateModal
        key={createOpen ? 'create-open' : 'create-closed'}
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={() => setRefetch(r => r + 1)}
      />
    </>
  );
}
