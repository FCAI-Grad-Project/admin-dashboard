import { useState } from 'react';
import { Check } from 'lucide-react';
import { Card } from '../components/core/Card';
import { Input } from '../components/forms/Input';
import { Select } from '../components/forms/Select';
import { Switch } from '../components/forms/Switch';
import { Button } from '../components/core/Button';

const SUBNAV = ['General', 'Moderation', 'Email', 'Notifications', 'Storage', 'Security'];

const DEFAULTS = {
  appName: 'FitBite',
  supportEmail: 'support@fitbite.com',
  language: 'English',
  timezone: '(UTC) Coordinated Universal Time',
  itemsPerPage: '20',
  autoApprove: true,
  requireApproval: true,
  allowUserIngredients: false,
};

interface SettingRowProps {
  title: string;
  desc: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}

function SettingRow({ title, desc, checked, onChange }: SettingRowProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <div className="text-sm font-semibold leading-snug text-strong">{title}</div>
        <div className="text-xs leading-snug text-muted mt-0.5">{desc}</div>
      </div>
      <Switch checked={checked} onChange={onChange} />
    </div>
  );
}

export function Settings() {
  const [tab, setTab] = useState('General');
  const [form, setForm] = useState(DEFAULTS);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  function setField<K extends keyof typeof DEFAULTS>(k: K, v: typeof DEFAULTS[K]) {
    setForm(f => ({ ...f, [k]: v }));
    setSaved(false);
  }

  function handleCancel() {
    setForm(DEFAULTS);
    setSaved(false);
  }

  function handleSave() {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setSaved(true);
    }, 800);
  }

  return (
    <div className="grid gap-5 items-start" style={{ gridTemplateColumns: '200px 1fr' }}>
      <Card padding="sm">
        <nav className="flex flex-col gap-0.5">
          {SUBNAV.map(s => {
            const on = s === tab;
            return (
              <button key={s} onClick={() => setTab(s)} className={[
                'text-left px-3 py-[9px] border-none cursor-pointer rounded-md text-sm leading-snug font-sans',
                on
                  ? 'bg-primary-soft text-primary-active font-semibold'
                  : 'bg-transparent text-body font-medium hover:bg-hover transition-colors duration-[120ms]',
              ].join(' ')}>{s}</button>
            );
          })}
        </nav>
      </Card>

      <Card padding="lg">
        {tab === 'General' ? (
          <>
            <h2 className="font-bold text-xl leading-snug text-strong mt-0 mb-1">General Settings</h2>
            <p className="text-base leading-normal text-muted mt-0 mb-6">
              Configure global application defaults for the FitBite platform.
            </p>

            <div className="grid grid-cols-2 gap-5 mb-6">
              <Input
                label="Application Name"
                value={form.appName}
                onChange={e => setField('appName', e.target.value)}
              />
              <Input
                label="Support Email"
                type="email"
                value={form.supportEmail}
                onChange={e => setField('supportEmail', e.target.value)}
              />
              <Select
                label="Default Language"
                value={form.language}
                onChange={e => setField('language', e.target.value)}
                options={['English', 'Spanish', 'French', 'German']}
              />
              <Select
                label="Default Timezone"
                value={form.timezone}
                onChange={e => setField('timezone', e.target.value)}
                options={[
                  '(UTC) Coordinated Universal Time',
                  '(UTC-05:00) Eastern Time',
                  '(UTC-08:00) Pacific Time',
                ]}
              />
              <Select
                label="Items Per Page"
                value={form.itemsPerPage}
                onChange={e => setField('itemsPerPage', e.target.value)}
                options={['10', '20', '50', '100']}
              />
            </div>

            <div className="border-t border-border-soft pt-[22px] mb-6">
              <h3 className="font-semibold text-lg leading-snug text-strong mt-0 mb-4">Moderation</h3>
              <div className="flex flex-col gap-4">
                <SettingRow
                  title="Auto-approve trusted users"
                  desc="Skip manual review for users with a clean history."
                  checked={form.autoApprove}
                  onChange={v => setField('autoApprove', v)}
                />
                <SettingRow
                  title="Require approval for public meals"
                  desc="New public meals are queued for moderator review."
                  checked={form.requireApproval}
                  onChange={v => setField('requireApproval', v)}
                />
                <SettingRow
                  title="Allow user-submitted ingredients"
                  desc="Let users add ingredients to the shared database."
                  checked={form.allowUserIngredients}
                  onChange={v => setField('allowUserIngredients', v)}
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-border-soft pt-5">
              {saved && (
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-success mr-auto">
                  <Check size={15} /> Settings saved
                </span>
              )}
              <Button variant="secondary" onClick={handleCancel} disabled={saving}>Cancel</Button>
              <Button variant="primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving…' : 'Save Changes'}
              </Button>
            </div>
          </>
        ) : (
          <div className="py-10 text-center">
            <p className="text-base leading-normal text-muted">{tab} settings — coming soon.</p>
          </div>
        )}
      </Card>
    </div>
  );
}
