import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import styles from './Toast.module.css';
import { ToastContext } from './ToastContext.js';

const VISIBLE_MS = 3200;
const VISIBLE_WITH_ACTION_MS = 6000; // time to read it, decide and reach the button

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  const show = useCallback((message, tone = 'info', action = null) => {
    if (!message) return;
    clearTimeout(timer.current);
    setToast({ id: Date.now(), message, tone, action });
    timer.current = setTimeout(() => setToast(null), action ? VISIBLE_WITH_ACTION_MS : VISIBLE_MS);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const act = () => {
    setToast(null);
    toast.action.onClick();
  };

  const value = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext value={value}>
      {children}
      <div className={styles.region} role="status" aria-live="polite">
        {toast && (
          <div key={toast.id} className={`${styles.toast} ${toast.tone === 'error' ? styles.error : ''}`}>
            <span className={styles.message}>{toast.message}</span>
            {toast.action && (
              <button type="button" className={styles.action} onClick={act}>
                {toast.action.label}
              </button>
            )}
          </div>
        )}
      </div>
    </ToastContext>
  );
}
