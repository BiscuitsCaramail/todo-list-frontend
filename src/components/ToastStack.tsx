import type { ToastMessage } from '../hooks/useToasts';
import { AlertCircleIcon, CheckIcon, CloseIcon, InfoIcon } from './Icons';

interface ToastStackProps {
  toasts: ToastMessage[];
  onDismiss: (id: number) => void;
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  return (
    <div className="toast-stack" aria-live="polite" aria-label="การแจ้งเตือน">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast toast--${toast.tone}`}
          role={toast.tone === 'error' ? 'alert' : 'status'}
        >
          <span className="toast__icon" aria-hidden="true">
            {toast.tone === 'success' && <CheckIcon size={15} strokeWidth={3} />}
            {toast.tone === 'error' && <AlertCircleIcon size={16} />}
            {toast.tone === 'info' && <InfoIcon size={16} />}
          </span>
          <p className="toast__message">{toast.message}</p>
          <button
            type="button"
            className="toast__close"
            aria-label="ปิดการแจ้งเตือน"
            onClick={() => onDismiss(toast.id)}
          >
            <CloseIcon size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
