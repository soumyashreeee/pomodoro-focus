import type { Toast as ToastMessage } from '../context/Store';

export function Toast({ toast, onDismiss }: { toast: ToastMessage | null; onDismiss: () => void }) {
  if (!toast) return null;
  return (
    <div className="toast" role="status" aria-live="polite">
      <div>
        <strong>{toast.title}</strong>
        <p>{toast.body}</p>
      </div>
      <button type="button" className="text-link" onClick={onDismiss}>
        Tuck it away
      </button>
    </div>
  );
}
