import { useEffect, useId, useRef } from 'react';

// The native <dialog> element handles focus trapping and the Escape key.
export default function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    dialog.querySelector('[data-autofocus]')?.focus();
    return () => dialog.close();
  }, []);

  const handleCancel = (event) => {
    event.preventDefault();
    onClose();
  };

  return (
    <dialog ref={ref} className="modal" aria-labelledby={titleId} onCancel={handleCancel}
      // Some browsers close on a second Escape even when cancel is prevented.
      onClose={() => !ref.current?.open && onClose()}>
      <div className="modal-header">
        <h2 id={titleId}>{title}</h2>
        <button type="button" className="icon-button" onClick={onClose} aria-label="Close">
          ×
        </button>
      </div>
      {children}
    </dialog>
  );
}
