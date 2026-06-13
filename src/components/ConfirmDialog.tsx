import { Modal } from './Modal';
import { Button } from './core/Button';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm?: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  infoOnly?: boolean;
}

export function ConfirmDialog({
  open, onClose, onConfirm, title, message,
  confirmLabel = 'Confirm', danger = false, infoOnly = false,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <p className="text-base leading-normal text-body m-0 mb-6">{message}</p>
      <div className="flex justify-end gap-2.5">
        {!infoOnly && <Button variant="secondary" onClick={onClose}>Cancel</Button>}
        <Button
          variant={danger ? 'danger' : 'primary'}
          onClick={() => { onConfirm?.(); onClose(); }}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
