'use client';

import { useEffect } from 'react';
import Icon from './Icon.jsx';

/**
 * A small notification that slides in at the bottom of the screen and closes itself after a few
 * seconds. The countdown is the shrinking bar along its bottom edge: it pauses while the pointer is
 * over the toast or it has keyboard focus, and the toast closes when the bar runs out.
 * Escape or the X closes it straight away. The live region always stays on the page, so screen
 * readers announce each new message.
 *
 * toast: { id, tone: 'success' | 'error', title, message } or null.
 */
export default function Toast({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast) return undefined;
    const onKey = (event) => event.key === 'Escape' && onDismiss();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toast, onDismiss]);

  return (
    <div className="toast-region" role="status" aria-live="polite">
      {toast && (
        <div key={toast.id} className={`toast toast--${toast.tone}`}>
          <span className="toast__icon">
            <Icon name={toast.tone === 'error' ? 'alert' : 'checkCircle'} size={22} />
          </span>
          <div className="toast__body">
            <p className="toast__title">{toast.title}</p>
            {toast.message && <p className="toast__message">{toast.message}</p>}
          </div>
          <button type="button" className="toast__close" onClick={onDismiss}>
            <Icon name="close" size={16} />
            <span className="visually-hidden">Dismiss notification</span>
          </button>
          <span className="toast__timer" onAnimationEnd={onDismiss} aria-hidden="true" />
        </div>
      )}
    </div>
  );
}
