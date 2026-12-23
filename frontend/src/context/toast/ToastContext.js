import { createContext, useContext } from 'react';

export const ToastContext = createContext(null);

/**
 * Shows a short message at the bottom of the screen: `show(message, 'info' | 'error', actions)`.
 * actions: up to three buttons, [{ label, onClick, icon, isUndo }]. The message goes away by itself, so they can be
 * ignored. isUndo: Ctrl+Z does the same.
 */
export function useToast() {
  const toast = useContext(ToastContext);
  if (!toast) throw new Error('useToast must be used inside <ToastProvider>.');
  return toast;
}
