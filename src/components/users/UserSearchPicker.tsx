import { useState, useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import { listUsers } from '../../api/users';
import type { User } from '../../api/users';

export interface PickedUser { id: string; label: string }

interface Props {
  selected: PickedUser[];
  onChange: (users: PickedUser[]) => void;
  error?: string;
}

export function UserSearchPicker({ selected, onChange, error }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<User[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = setTimeout(() => {
      if (!query.trim()) { setResults([]); setOpen(false); return; }
      setLoading(true);
      listUsers({ search: query, limit: 8 })
        .then(({ users }) => {
          const selectedIds = new Set(selected.map(u => u.id));
          setResults(users.filter(u => !selectedIds.has(u.id)));
          setOpen(true);
        })
        .catch(() => setResults([]))
        .finally(() => setLoading(false));
    }, 280);
    return () => clearTimeout(id);
  }, [query, selected]);

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, []);

  function pick(user: User) {
    const label = user.profile?.name ? `${user.profile.name} (${user.email})` : user.email;
    onChange([...selected, { id: user.id, label }]);
    setQuery('');
    setResults([]);
    setOpen(false);
  }

  function remove(id: string) {
    onChange(selected.filter(u => u.id !== id));
  }

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-semibold leading-snug text-strong">Select Users</label>

      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selected.map(u => (
            <span
              key={u.id}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-soft text-primary-active text-sm font-medium leading-none"
            >
              {u.label}
              <button
                type="button"
                onClick={() => remove(u.id)}
                className="inline-flex border-none bg-transparent cursor-pointer p-0 text-primary-active hover:text-primary transition-colors duration-[120ms]"
              >
                <X size={13} />
              </button>
            </span>
          ))}
        </div>
      )}

      <div ref={wrapRef} className="relative">
        <div className={[
          'flex items-center gap-2 px-3 h-10 bg-white border rounded-md',
          'transition-[border-color,box-shadow] duration-[120ms]',
          'focus-within:border-primary focus-within:shadow-focus',
          error ? 'border-danger' : 'border-border',
        ].join(' ')}>
          <Search size={15} className="text-subtle shrink-0" />
          <input
            type="text"
            placeholder="Search by name or email…"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onFocus={() => results.length > 0 && setOpen(true)}
            className="flex-1 min-w-0 h-full border-none outline-none bg-transparent text-base text-strong placeholder:text-subtle"
          />
          {loading && <span className="text-xs text-muted shrink-0">Searching…</span>}
        </div>

        {open && results.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-border-soft rounded-lg shadow-lg z-30 overflow-hidden">
            {results.map(u => (
              <button
                key={u.id}
                type="button"
                onClick={() => pick(u)}
                className="flex flex-col w-full px-3 py-2.5 text-left border-none bg-transparent cursor-pointer hover:bg-hover transition-colors duration-[120ms]"
              >
                <span className="text-sm font-semibold text-strong leading-snug">{u.profile?.name ?? u.email}</span>
                {u.profile?.name && <span className="text-xs text-muted mt-0.5">{u.email}</span>}
              </button>
            ))}
          </div>
        )}

        {open && !loading && query.trim() && results.length === 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-border-soft rounded-lg shadow-lg z-30 px-3 py-3">
            <p className="text-sm text-muted m-0">No users found.</p>
          </div>
        )}
      </div>

      {error && <span className="text-xs text-danger-text">{error}</span>}
    </div>
  );
}
