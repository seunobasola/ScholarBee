'use client';

import { useEffect, useId, useRef } from 'react';
import Icon from './Icon.jsx';

/**
 * A modal built on the native <dialog>: it traps focus, closes on Escape and
 * returns focus to whatever opened it, with no extra code.
 */
export default function Dialog({ open, onClose, title, description, children, wide = false, banner = null }) {
  const ref = useRef(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Clicking the dimmed backdrop (the dialog element itself, outside the panel) closes it
  const onClick = (event) => {
    if (event.target === ref.current) onClose();
  };

  return (
    <dialog
      ref={ref}
      className={`dialog${wide ? ' dialog--wide' : ''}`}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onClose={onClose}
      onClick={onClick}
    >
      {open && (
        <div className={`dialog__panel${banner ? ' dialog__panel--banner' : ''}`}>
          {banner}
          <header className="dialog__head">
            <h2 id={titleId} className="dialog__title">
              {title}
            </h2>
            <button type="button" className="btn btn--icon btn--ghost" onClick={onClose}>
              <Icon name="close" />
              <span className="visually-hidden">Close</span>
            </button>
          </header>
          {description && (
            <p id={descId} className="dialog__desc">
              {description}
            </p>
          )}
          {children}
        </div>
      )}
    </dialog>
  );
}
