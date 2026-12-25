import { useState } from 'react';
import { useServices } from '../../context/services/ServicesContext.js';
import { useTheme } from '../../context/theme/ThemeContext.js';
import { useToast } from '../../context/toast/ToastContext.js';
import { THEMES } from '../../themes/themes.js';
import { Icon } from '../ui/Icon.jsx';
import styles from './ThemePicker.module.css';

/** The looks of the site as a list with one choice. The chosen one is put on at once. */
export function ThemePicker() {
  const { themes } = useServices();
  const { id: worn } = useTheme();
  const toast = useToast();
  const [loading, setLoading] = useState(null);

  const choose = async (id) => {
    setLoading(id);
    try {
      await themes.choose(id);
    } catch {
      toast.show("This theme couldn't be loaded. Check your connection and try again.", 'error');
    } finally {
      setLoading((latest) => (latest === id ? null : latest));
    }
  };

  return (
    <div role="radiogroup" aria-label="Theme" aria-busy={loading !== null}>
      {THEMES.map(({ id, name, about, preview }) => (
        <label key={id} className={styles.theme}>
          <input
            type="radio"
            name="theme"
            className="sr-only"
            checked={id === (loading ?? worn)}
            onChange={() => choose(id)}
          />
          <img className={styles.preview} src={preview} width={128} height={80} alt="" />
          <span className={styles.text}>
            <span className={styles.name}>{name}</span>
            <span className={styles.about}>{about}</span>
          </span>
          <span className={styles.check}>
            <Icon name="check" size={20} />
          </span>
        </label>
      ))}
    </div>
  );
}
