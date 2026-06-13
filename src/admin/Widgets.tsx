import type { ReactNode } from 'react';
import {
  Eye, Pencil, Trash2, MoreVertical, ChevronLeft, ChevronRight,
  type LucideIcon,
} from 'lucide-react';

export interface Column {
  key: string;
  label: string;
  align?: 'left' | 'right' | 'center';
  width?: number;
}

const ICON_MAP: Record<string, LucideIcon> = {
  eye:           Eye,
  edit:          Pencil,
  trash:         Trash2,
  'more-vertical': MoreVertical,
};

interface TableProps<T> {
  columns: Column[];
  rows: T[];
  renderCell: (row: T, key: string, rowIndex: number) => ReactNode;
}

function Row<T,>({ row, ri, columns, renderCell }: { row: T; ri: number; columns: Column[]; renderCell: (row: T, key: string, rowIndex: number) => ReactNode }) {
  return (
    <tr className="hover:bg-hover transition-colors duration-[120ms]">
      {columns.map(c => (
        <td
          key={c.key}
          className="px-4 py-3.5 border-t border-border-soft text-base text-body align-middle"
          style={{ textAlign: c.align ?? 'left' }}
        >
          {renderCell(row, c.key, ri)}
        </td>
      ))}
    </tr>
  );
}

export function Table<T,>({ columns, rows, renderCell }: TableProps<T>) {
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full border-collapse font-sans">
        <thead>
          <tr>
            {columns.map(c => (
              <th
                key={c.key}
                className="px-4 pb-3 text-2xs font-semibold tracking-wide uppercase text-subtle whitespace-nowrap"
                style={{ textAlign: c.align ?? 'left', width: c.width }}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => (
            <Row key={ri} row={row} ri={ri} columns={columns} renderCell={renderCell} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function getPageButtons(current: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 3) return [1, 2, 3, 4, '…', total];
  if (current >= total - 2) return [1, '…', total - 3, total - 2, total - 1, total];
  return [1, '…', current - 1, current, current + 1, '…', total];
}

interface PaginationProps {
  total: number;
  shown: number;
  label?: string;
  page?: number;
  pages?: number;
  onPageChange?: (page: number) => void;
}

function PageBtn({ children, active, disabled, onClick }: { children: ReactNode; active?: boolean; disabled?: boolean; onClick?: () => void }) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={[
        'min-w-[34px] h-[34px] px-2 rounded-md border text-sm font-semibold font-sans',
        'inline-flex items-center justify-center transition-colors duration-[120ms]',
        active
          ? 'border-primary bg-primary-soft text-primary-active'
          : disabled
            ? 'border-border bg-white text-subtle cursor-default'
            : 'border-border bg-white text-body hover:bg-hover cursor-pointer',
      ].join(' ')}
    >{children}</button>
  );
}

export function Pagination({ total, shown, label = 'results', page = 1, pages = 1, onPageChange }: PaginationProps) {
  const btns = getPageButtons(page, pages);
  return (
    <div className="flex items-center justify-between pt-[18px] mt-1 border-t border-border-soft">
      <span className="text-xs leading-snug text-muted">
        Showing 1 to {shown} of {total.toLocaleString()} {label}
      </span>
      <div className="flex items-center gap-1.5">
        <PageBtn disabled={page <= 1} onClick={() => onPageChange?.(page - 1)}>
          <ChevronLeft size={15} />
        </PageBtn>
        {btns.map((b, i) => (
          <PageBtn
            key={i}
            active={b === page}
            disabled={b === '…'}
            onClick={typeof b === 'number' ? () => onPageChange?.(b) : undefined}
          >{b}</PageBtn>
        ))}
        <PageBtn disabled={page >= pages} onClick={() => onPageChange?.(page + 1)}>
          <ChevronRight size={15} />
        </PageBtn>
      </div>
    </div>
  );
}

interface RowActionsProps {
  items?: string[];
  onAction?: (name: string) => void;
}

function IconBtn({ name, onAction }: { name: string; onAction?: (name: string) => void }) {
  const Icon = ICON_MAP[name];
  const isDanger = name === 'trash';
  return (
    <button
      onClick={() => onAction?.(name)}
      className={[
        'w-[30px] h-[30px] rounded-sm border-none cursor-pointer',
        'inline-flex items-center justify-center transition-colors duration-[120ms]',
        isDanger
          ? 'text-danger bg-transparent hover:bg-danger-soft'
          : 'text-muted bg-transparent hover:bg-hover',
      ].join(' ')}
    >
      {Icon ? <Icon size={16} /> : null}
    </button>
  );
}

export function RowActions({ items = ['eye'], onAction }: RowActionsProps) {
  return (
    <div className="inline-flex gap-1 justify-end">
      {items.map((name, i) => <IconBtn key={i} name={name} onAction={onAction} />)}
    </div>
  );
}
