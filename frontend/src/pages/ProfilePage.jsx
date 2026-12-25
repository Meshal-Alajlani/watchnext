import { useState } from 'react';
import { useNavigate } from 'react-router';
import { SpeedPicker } from '../components/settings/SpeedPicker.jsx';
import { ThemePicker } from '../components/settings/ThemePicker.jsx';
import { Button } from '../components/ui/Button.jsx';
import { ConfirmDialog } from '../components/ui/ConfirmDialog.jsx';
import { Icon } from '../components/ui/Icon.jsx';
import { Toggle } from '../components/ui/Toggle.jsx';
import { useAuth } from '../context/auth/AuthContext.js';
import { useProfile } from '../context/profile/ProfileContext.js';
import { useServices } from '../context/services/ServicesContext.js';
import { useTheme } from '../context/theme/ThemeContext.js';
import { useToast } from '../context/toast/ToastContext.js';
import { displayNameOf, initialOf } from '../domain/format.js';
import { loginPath } from '../domain/navigation.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import page from './Page.module.css';
import styles from './Profile.module.css';

/** The user profile page (Apple Settings style): name and email, viewing preferences, and account actions. */
export function ProfilePage() {
  useDocumentTitle('Profile');
  const { user, signOut, deleteAccount } = useAuth();
  const { profile, update } = useProfile();
  const { api } = useServices();
  const { hasSpeed } = useTheme();
  const toast = useToast();
  const navigate = useNavigate();
  const [pendingMature, setPendingMature] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const name = displayNameOf(profile, user);
  const hideMature = pendingMature ?? profile?.hideMature ?? false;

  const changeMature = async (value) => {
    setPendingMature(value); // flip the switch at once; the server catches up
    try {
      await update({ hideMature: value });
      toast.show(value ? '18+ titles are now hidden' : '18+ titles are now shown');
    } catch (error) {
      toast.show(error.message, 'error');
    } finally {
      setPendingMature(null);
    }
  };

  const saveName = async (displayName) => {
    await update({ displayName });
    toast.show('Name saved');
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.deleteProfile(); // ratings and watchlist first, while the sign-in token still works
      await deleteAccount();
      toast.show('Your account was deleted');
      navigate('/');
    } catch (error) {
      setDeleting(false);
      setConfirming(false);
      toast.show(error.message, 'error');
      if (error.code === 'auth/requires-recent-login') {
        await signOut();
        navigate(loginPath('/profile'));
      }
    }
  };

  return (
    <div className={`container ${page.page} ${styles.wrap}`}>
      <h1 className={`${page.title} ${styles.heading}`}>Profile</h1>

      <section className={styles.profile}>
        <span className={styles.avatar}>
          {user.photoUrl ? <img src={user.photoUrl} alt="" referrerPolicy="no-referrer" /> : initialOf(name)}
        </span>
        <div className={styles.profileText}>
          <p className={styles.profileName}>{name}</p>
          {user.email && <p className={styles.profileEmail}>{user.email}</p>}
        </div>
      </section>

      <Group title="Your name" footnote="How WatchNext greets you.">
        <div className={styles.item}>
          <NameForm key={profile?.displayName ?? ''} initial={profile?.displayName ?? user.name ?? ''} onSave={saveName} />
        </div>
      </Group>

      <Group
        title="Viewing"
        footnote="Hides movies, shows and anime rated R, NC-17, TV-MA or 18+ everywhere on the site."
      >
        <div className={styles.item}>
          <span className={`${styles.itemIcon} ${styles.mature}`}>
            <Icon name="eyeOff" size={17} />
          </span>
          <span className={styles.itemLabel}>Hide 18+ titles</span>
          <Toggle checked={hideMature} onChange={changeMature} label="Hide 18+ titles" disabled={!profile} />
        </div>
      </Group>

      <Group title="Theme" footnote="Only on this device.">
        <ThemePicker />
      </Group>

      {hasSpeed && (
        <Group title="Animations" footnote="How long it takes to open a title. Press the picture to see it. Only on this device.">
          <SpeedPicker />
        </Group>
      )}

      <Group title="Account">
        <button type="button" className={styles.item} onClick={handleSignOut}>
          <span className={`${styles.itemIcon} ${styles.neutral}`}>
            <Icon name="logout" size={17} />
          </span>
          <span className={styles.itemLabel}>Sign out</span>
        </button>
        <button type="button" className={`${styles.item} ${styles.danger}`} onClick={() => setConfirming(true)}>
          <span className={`${styles.itemIcon} ${styles.dangerIcon}`}>
            <Icon name="trash" size={17} />
          </span>
          <span className={styles.itemLabel}>Delete account</span>
        </button>
      </Group>

      <ConfirmDialog
        open={confirming}
        title="Delete your account?"
        message="This permanently deletes your ratings, watchlist and sign-in. It can't be undone."
        confirmLabel="Delete account"
        busyLabel="Deleting…"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirming(false)}
      />
    </div>
  );
}

function Group({ title, footnote, children }) {
  return (
    <section className={styles.group}>
      <h2 className={styles.groupTitle}>{title}</h2>
      <div className={styles.list}>{children}</div>
      {footnote && <p className={styles.footnote}>{footnote}</p>}
    </section>
  );
}

function NameForm({ initial, onSave }) {
  const [name, setName] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const trimmed = name.trim();
  const changed = trimmed !== initial.trim();

  const submit = async (event) => {
    event.preventDefault();
    if (trimmed.length === 0 || trimmed.length > 100) {
      setError('Use 1 to 100 characters.');
      return;
    }
    setSaving(true);
    try {
      await onSave(trimmed);
    } catch (saveError) {
      setError(saveError.message);
      setSaving(false);
    }
  };

  return (
    <form className={styles.nameForm} onSubmit={submit} noValidate>
      <input
        className={styles.nameInput}
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          setError('');
        }}
        aria-label="Name"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? 'name-error' : undefined}
        maxLength={100}
        autoComplete="name"
      />
      {changed && (
        <Button type="submit" variant="accent" size="sm" disabled={saving}>
          {saving ? 'Saving…' : 'Save'}
        </Button>
      )}
      {error && (
        <p id="name-error" className={styles.fieldError} role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
