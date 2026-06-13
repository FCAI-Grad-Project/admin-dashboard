import { useState } from 'react';
import { Card } from '../components/core/Card';
import { Input } from '../components/forms/Input';
import { Button } from '../components/core/Button';
import { RadioGroup } from '../components/forms/RadioGroup';
import { Badge } from '../components/core/Badge';
import { UserSearchPicker } from '../components/users/UserSearchPicker';
import type { PickedUser } from '../components/users/UserSearchPicker';
import { broadcastNotification } from '../api/notifications';
import type { BroadcastTarget } from '../api/notifications';

const TARGET_OPTIONS = [
  { value: 'ALL',       label: 'All Users' },
  { value: 'ACTIVE',    label: 'Active Users' },
  { value: 'SUSPENDED', label: 'Suspended Users' },
  { value: 'SPECIFIC',  label: 'Specific Users' },
];

export function Notifications() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [target, setTarget] = useState<BroadcastTarget>('ALL');
  const [specificUsers, setSpecificUsers] = useState<PickedUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function validate() {
    const errs: Record<string, string> = {};
    if (!title.trim()) errs.title = 'Title is required.';
    if (!body.trim()) errs.body = 'Message is required.';
    if (target === 'SPECIFIC' && specificUsers.length === 0) errs.users = 'Select at least one user.';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSend() {
    if (!validate()) return;
    setLoading(true);
    setError(null);
    setSent(null);
    const payload = {
      title,
      body,
      target,
      ...(target === 'SPECIFIC' ? { user_ids: specificUsers.map(u => u.id) } : {}),
    };
    broadcastNotification(payload)
      .then(({ sent: n }) => { setSent(n); setFieldErrors({}); })
      .catch(e => setError(e instanceof Error ? e.message : 'Failed to send notification.'))
      .finally(() => setLoading(false));
  }

  function handleCancel() {
    setTitle('');
    setBody('');
    setTarget('ALL');
    setSpecificUsers([]);
    setSent(null);
    setError(null);
    setFieldErrors({});
  }

  return (
    <Card padding="lg" className="max-w-[720px]">
      <div className="flex flex-col gap-5">
        <Input
          label="Title"
          placeholder="Notification title"
          value={title}
          onChange={e => { setTitle(e.target.value); setFieldErrors(f => ({ ...f, title: '' })); }}
          disabled={loading}
          error={fieldErrors.title}
        />

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold leading-snug text-strong">Message</label>
          <textarea
            rows={4}
            value={body}
            onChange={e => { setBody(e.target.value); setFieldErrors(f => ({ ...f, body: '' })); }}
            disabled={loading}
            placeholder="Write your notification message here…"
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
          <label className="text-sm font-semibold leading-snug text-strong">Target Audience</label>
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
          <Badge tone="success">Notification sent to {sent.toLocaleString()} {sent === 1 ? 'user' : 'users'}</Badge>
        )}
        {error && <Badge tone="danger">{error}</Badge>}

        <div className="flex justify-end gap-2.5 border-t border-border-soft pt-5">
          <Button variant="secondary" onClick={handleCancel} disabled={loading}>Cancel</Button>
          <Button variant="primary" onClick={handleSend} disabled={loading}>
            {loading ? 'Sending…' : 'Send Notification'}
          </Button>
        </div>
      </div>
    </Card>
  );
}
