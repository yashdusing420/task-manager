export default function Toast({ toast, onClose }) {
  return (
    <div className="toast-region" aria-live="polite">
      {toast && (
        <div key={toast.id} className={`toast toast-${toast.type}`}>
          <span>{toast.message}</span>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Dismiss message">
            ×
          </button>
        </div>
      )}
    </div>
  );
}
