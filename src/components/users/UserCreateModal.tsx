import { useState } from 'react';
import { Modal } from '../Modal';
import { Input } from '../forms/Input';
import { Select } from '../forms/Select';
import { Button } from '../core/Button';
import { ApiError } from '../../api/client';
import { createUser } from '../../api/users';

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

export function UserCreateModal({ open, onClose, onCreated }: Props) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('USER');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function validate() {
    const errs: Record<string, string> = {};
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) errs.email = 'Enter a valid email address.';
    if (!name.trim()) errs.name = 'Name is required.';
    if (password.length < 8) errs.password = 'Password must be at least 8 characters.';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleCreate() {
    if (!validate()) return;
    setSaving(true);
    setError('');
    try {
      await createUser({
        email: email.trim(),
        name: name.trim(),
        role: role as 'USER' | 'ADMIN',
        password,
      });
      onCreated();
      onClose();
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) {
        setFieldErrors(f => ({ ...f, email: 'This email is already in use.' }));
      } else {
        setError(e instanceof Error ? e.message : 'Failed to create user.');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Add User" size="sm">
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted m-0">
          The account is created <span className="font-semibold text-body">Active</span> with no
          email-verification step. The user completes their profile details at onboarding.
        </p>

        <Input
          label="Full Name"
          placeholder="Jane Doe"
          value={name}
          onChange={e => { setName(e.target.value); setFieldErrors(f => ({ ...f, name: '' })); }}
          disabled={saving}
          error={fieldErrors.name}
        />

        <Input
          label="Email"
          type="email"
          placeholder="user@example.com"
          value={email}
          onChange={e => { setEmail(e.target.value); setFieldErrors(f => ({ ...f, email: '' })); }}
          disabled={saving}
          error={fieldErrors.email}
        />

        <Input
          label="Temporary Password"
          type="password"
          placeholder="At least 8 characters"
          value={password}
          onChange={e => { setPassword(e.target.value); setFieldErrors(f => ({ ...f, password: '' })); }}
          disabled={saving}
          error={fieldErrors.password}
        />

        <Select
          label="Role"
          value={role}
          onChange={e => setRole(e.target.value)}
          options={[
            { value: 'USER', label: 'User' },
            { value: 'ADMIN', label: 'Admin' },
          ]}
        />

        {error && <p className="text-sm text-danger-text m-0">{error}</p>}

        <div className="flex justify-end gap-2.5 pt-2 border-t border-border-soft">
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button variant="primary" onClick={handleCreate} disabled={saving}>
            {saving ? 'Creating…' : 'Create User'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
