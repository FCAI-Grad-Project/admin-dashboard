import { useState } from 'react';
import { Modal } from '../Modal';
import { Badge } from '../core/Badge';
import { Button } from '../core/Button';
import { resolveReport, dismissReport } from '../../api/reports';
import type { Report } from '../../api/reports';

interface Props {
  open: boolean;
  onClose: () => void;
  report: Report | null;
  onActionDone: () => void;
}

const STATUS_TONE: Record<string, 'warning' | 'success' | 'neutral'> = {
  OPEN: 'warning', RESOLVED: 'success', DISMISSED: 'neutral',
};
const STATUS_LABEL: Record<string, string> = {
  OPEN: 'Open', RESOLVED: 'Resolved', DISMISSED: 'Dismissed',
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

export function ReportDetailModal({ open, onClose, report, onActionDone }: Props) {
  const [working, setWorking] = useState(false);

  async function handleResolve() {
    if (!report) return;
    setWorking(true);
    try {
      await resolveReport(report.user_id, report.meal_id);
      onActionDone();
      onClose();
    } catch {
      // resolveReport already swallows errors
    } finally {
      setWorking(false);
    }
  }

  async function handleDismiss() {
    if (!report) return;
    setWorking(true);
    try {
      await dismissReport(report.user_id, report.meal_id);
      onActionDone();
      onClose();
    } catch {
      setWorking(false);
    }
  }

  const status = report?.status ?? 'OPEN';
  const isOpen = status === 'OPEN';

  return (
    <Modal open={open} onClose={onClose} title="Report Details" size="sm">
      {report && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <Badge tone={STATUS_TONE[status] ?? 'neutral'} dot={isOpen} size="sm">
              {STATUS_LABEL[status] ?? status}
            </Badge>
            <span className="text-xs text-muted">{formatDate(report.created_at)}</span>
          </div>

          <div className="grid gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-subtle m-0 mb-1">Meal</p>
              <p className="text-base font-semibold text-strong m-0">{report.meal.name}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-subtle m-0 mb-1">Reported by</p>
              <p className="text-base text-body m-0">{report.user.email}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-subtle m-0 mb-1">Reason</p>
              <div className="bg-sunken rounded-md px-3 py-2.5 border border-border-soft">
                <p className="text-base text-body m-0 leading-relaxed">{report.reason}</p>
              </div>
            </div>
          </div>

          {isOpen && (
            <div className="flex gap-2.5 pt-2 border-t border-border-soft">
              <Button variant="secondary" fullWidth onClick={handleDismiss} disabled={working}>
                Dismiss
              </Button>
              <Button variant="primary" fullWidth onClick={handleResolve} disabled={working}>
                {working ? 'Working…' : 'Resolve'}
              </Button>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
