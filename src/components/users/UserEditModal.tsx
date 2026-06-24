import { useState } from 'react';
import { Modal } from '../Modal';
import { Select } from '../forms/Select';
import { Button } from '../core/Button';
import { updateUserStatus, updateUserRole } from '../../api/users';
import type { User } from '../../api/users';

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  user: User | null;
}

export function UserEditModal({ open, onClose, onSaved, user }: Props) {
  // State is seeded from `user` on mount; the parent remounts this modal via a
  // `key` tied to the user id, so the initializers re-run for each target.
  const [role, setRole] = useState<string>(user?.role ?? 'USER');
  const [status, setStatus] = useState<string>(user?.account_status ?? 'ACTIVE');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSave() {
    if (!user) return;
    setSaving(true);
    setError('');
    try {
      const promises: Promise<void>[] = [];
      if (role !== user.role) {
        promises.push(updateUserRole(user.id, role as 'USER' | 'ADMIN'));
      }
      if (status !== user.account_status) {
        promises.push(updateUserStatus(user.id, status as 'ACTIVE' | 'SUSPENDED' | 'PENDING_VERIFICATION'));
      }
      await Promise.all(promises);
      onSaved();
      onClose();
    } catch {
      setError('Failed to update user. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Edit User" size="sm">
      <div className="flex flex-col gap-4">
        {user && (
          <p className="text-sm text-muted m-0">
            Editing <span className="font-semibold text-body">{user.profile?.name ?? user.email}</span>
          </p>
        )}

        <Select
          label="Role"
          value={role}
          onChange={e => setRole(e.target.value)}
          options={[
            { value: 'USER', label: 'User' },
            { value: 'ADMIN', label: 'Admin' },
          ]}
        />

        <Select
          label="Account Status"
          value={status}
          onChange={e => setStatus(e.target.value)}
          options={[
            { value: 'ACTIVE', label: 'Active' },
            { value: 'SUSPENDED', label: 'Suspended' },
            { value: 'PENDING_VERIFICATION', label: 'Pending Verification' },
          ]}
        />

        {error && <p className="text-sm text-danger-text m-0">{error}</p>}

        <div className="flex justify-end gap-2.5 pt-2 border-t border-border-soft">
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button variant="primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save Changes'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
