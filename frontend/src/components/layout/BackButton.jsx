import { useLocation, useNavigate } from 'react-router';
import { Icon } from '../ui/Icon.jsx';
import styles from './BackButton.module.css';

/** Goes back one page. For phones, whose browsers hide their own button while you scroll. */
export function BackButton() {
  const navigate = useNavigate();
  useLocation(); // look again on every page
  const isFirstPage = !window.history.state?.idx; // the router counts its pages here: there is nothing of this site before
  return (
    <button
      type="button"
      className={styles.back}
      aria-label={isFirstPage ? 'Home' : 'Back'}
      onClick={() => (isFirstPage ? navigate('/') : navigate(-1))}
    >
      <Icon name="chevronLeft" size={26} strokeWidth={2.4} />
    </button>
  );
}
