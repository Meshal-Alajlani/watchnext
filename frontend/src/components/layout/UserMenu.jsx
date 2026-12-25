import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../../context/auth/AuthContext.js';
import { useProfile } from '../../context/profile/ProfileContext.js';
import { displayNameOf, initialOf } from '../../domain/format.js';
import { Icon } from '../ui/Icon.jsx';
import styles from './UserMenu.module.css';

/** The round profile button and its drop-down menu. */
export function UserMenu({ user }) {
  const [open, setOpen] = useState(false);
  const wrapper = useRef(null);
  const button = useRef(null);
  const { profile } = useProfile();
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const name = displayNameOf(profile, user);

  // Close when clicking outside the menu or pressing Escape.
  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (!wrapper.current?.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const close = () => setOpen(false);

  // The Tab key went past the last entry: an open menu would lie over what has the focus now.
  const onBlur = ({ currentTarget, relatedTarget }) => {
    if (relatedTarget && !currentTarget.contains(relatedTarget)) close();
  };

  const handleSignOut = async () => {
    close();
    await signOut();
    navigate('/');
  };

  return (
    <div className={styles.wrapper} ref={wrapper} onBlur={onBlur}>
      <button
        type="button"
        ref={button}
        className={styles.avatar}
        aria-label="Account menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        {user.photoUrl ? <img src={user.photoUrl} alt="" referrerPolicy="no-referrer" /> : initialOf(name)}
      </button>
      {open && (
        <nav className={styles.menu} aria-label="Account">
          <div className={styles.header}>
            <span className={styles.name}>{name}</span>
            {user.email && <span className={styles.email}>{user.email}</span>}
          </div>
          <Link to="/ratings" className={styles.item} onClick={close}>
            <Icon name="thumbUp" size={17} /> Your ratings
            {profile && <span className={styles.count}>{profile.likes + profile.dislikes}</span>}
          </Link>
          <Link to="/watchlist" className={styles.item} onClick={close}>
            <Icon name="bookmark" size={17} /> Watchlist
            {profile && <span className={styles.count}>{profile.watchlist}</span>}
          </Link>
          <Link to="/profile" className={styles.item} onClick={close}>
            <Icon name="user" size={17} /> Profile
          </Link>
          <button type="button" className={styles.item} onClick={handleSignOut}>
            <Icon name="logout" size={17} /> Sign out
          </button>
        </nav>
      )}
    </div>
  );
}
