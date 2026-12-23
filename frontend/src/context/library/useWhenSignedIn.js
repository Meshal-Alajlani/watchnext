import { useLocation, useNavigate } from 'react-router';
import { loginPath } from '../../domain/navigation.js';
import { useAuth } from '../auth/AuthContext.js';

/**
 * Returns a wrapper for actions that need an account. Signed-out visitors are sent to sign in first, then brought
 * back to the same page. reason: see loginPath.
 */
export function useWhenSignedIn() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  return (action, reason) =>
    (...args) =>
      user ? action(...args) : navigate(loginPath(pathname + search, reason));
}
