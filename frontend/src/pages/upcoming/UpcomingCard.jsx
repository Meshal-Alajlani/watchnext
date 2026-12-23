import { Link } from 'react-router';
import { OpeningPoster } from '../../components/movie/OpeningPoster.jsx';
import { calendarDay, countdown } from '../../domain/dates.js';
import { whatIsComing } from '../../domain/upcoming.js';
import { useOpenTitle } from '../../hooks/useOpenTitle.js';
import styles from './Upcoming.module.css';

/** One title that has something coming: its day, what it is and how long to wait. Opens the title's page. */
export function UpcomingCard({ item }) {
  const { coming } = item;
  const { opening, link } = useOpenTitle(item);

  return (
    <Link {...link} className={styles.card}>
      {coming.date && <CalendarDay date={coming.date} />}
      <OpeningPoster item={item} opening={opening} className={styles.poster} />
      <span className={styles.text}>
        <span className={styles.title}>{item.title}</span>
        <span className={styles.what}>{whatIsComing(coming)}</span>
        {coming.date && <span className={styles.countdown}>{countdown(coming.date)}</span>}
      </span>
    </Link>
  );
}

function CalendarDay({ date }) {
  const { month, day } = calendarDay(date);
  return (
    <time dateTime={date} className={styles.day}>
      <span className={styles.month}>{month}</span>
      {day}
    </time>
  );
}
