import { useState, useEffect } from 'react';
import { Modal } from '../Modal';
import { Avatar } from '../core/Avatar';
import { Badge } from '../core/Badge';
import { getUserById } from '../../api/users';
import type { User } from '../../api/users';

interface Props {
  open: boolean;
  onClose: () => void;
  userId: string | null;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

export function UserDetailModal({ open, onClose, userId }: Props) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!open || !userId) { if (active) setUser(null); return; }
      setLoading(true);
      try {
        const u = await getUserById(userId);
        if (active) setUser(u);
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [open, userId]);

  const roleTone = user?.role === 'USER' ? 'neutral' : 'primary';
  const roleLabel = user?.role === 'USER' ? 'User' : 'Admin';
  const statusTone = user?.account_status === 'ACTIVE' ? 'success' : user?.account_status === 'SUSPENDED' ? 'danger' : 'warning';
  const statusLabel = user?.account_status === 'ACTIVE' ? 'Active' : user?.account_status === 'SUSPENDED' ? 'Suspended' : 'Pending';

  return (
    <Modal open={open} onClose={onClose} title="User Details" size="sm">
      {loading && (
        <div className="py-10 text-center text-muted text-sm">Loading…</div>
      )}
      {!loading && !user && (
        <div className="py-10 text-center text-muted text-sm">Could not load user details.</div>
      )}
      {!loading && user && (
        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-4">
            <Avatar name={user.profile?.name ?? user.email} size={52} />
            <div>
              <p className="font-bold text-lg text-strong m-0 leading-snug">{user.profile?.name ?? '—'}</p>
              <p className="text-sm text-muted m-0 mt-0.5">{user.email}</p>
            </div>
          </div>

          <div className="flex gap-2">
            <Badge tone={roleTone} size="sm">{roleLabel}</Badge>
            <Badge tone={statusTone} dot size="sm">{statusLabel}</Badge>
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-border-soft pt-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-subtle m-0">Joined</p>
              <p className="text-sm text-body m-0 mt-1">{formatDate(user.created_at)}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-subtle m-0">Gender</p>
              <p className="text-sm text-body m-0 mt-1">{user.profile?.gender ?? '—'}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-subtle m-0">Meals Created</p>
              <p className="text-sm text-body m-0 mt-1">{user._count.created_meals.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-subtle m-0">Daily Logs</p>
              <p className="text-sm text-body m-0 mt-1">{user._count.daily_logs.toLocaleString()}</p>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
