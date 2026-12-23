import { useEffect, useMemo, useState } from 'react';
import { useServices } from '../services/ServicesContext.js';
import { AuthContext } from './AuthContext.js';

export function AuthProvider({ children }) {
  const { auth, device } = useServices();
  // Checking the sign-in takes a moment. Until then the page is shown for whoever was signed in last time; the
  // requests do wait for the check.
  const [state, setState] = useState({ user: device.user, ready: device.user !== null });

  useEffect(() => auth.onUserChanged((user) => setState({ user, ready: true })), [auth]);

  const value = useMemo(
    () => ({
      user: state.user,
      ready: state.ready,
      signIn: (email, password) => auth.signIn(email, password),
      signUp: (name, email, password) => auth.signUp(name, email, password),
      signInWithGoogle: () => auth.signInWithGoogle(),
      sendPasswordReset: (email) => auth.sendPasswordReset(email),
      signOut: () => auth.signOut(),
      deleteAccount: () => auth.deleteAccount(),
    }),
    [auth, state],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
