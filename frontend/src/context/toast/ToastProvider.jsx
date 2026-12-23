import { useCallback, useMemo, useState } from 'react';
import styles from './Toast.module.css';
import { ToastContext } from './ToastContext.js';
import { ToastMessage } from './ToastMessage.jsx';

/** Shows one short message at a time at the bottom of the screen. ToastContext says how to use it. */
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const show = useCallback((message, tone = 'info', actions = []) => {
    if (message) setToast({ id: Date.now(), message, tone, actions });
  }, []);
  const leave = useCallback(() => setToast(null), []);
  const value = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext value={value}>
      {children}
      <div className={styles.region} role="status" aria-live="polite">
        {toast && <ToastMessage key={toast.id} {...toast} onLeave={leave} />}
      </div>
    </ToastContext>
  );
}
