import { Link } from 'react-router';
import { Poster } from '../../components/movie/Poster.jsx';
import { calendarDay, countdown } from '../../domain/dates.js';
import { whatIsComing } from '../../domain/upcoming.js';
import styles from './Upcoming.module.css';

/** One title that has something coming: its day, what it is and how long to wait. Opens the title's page. */
export function UpcomingCard({ item }) {
  const { coming } = item;
  return (
    <Link to={`/movie/${item.id}`} className={styles.card}>
      {coming.date && <CalendarDay date={coming.date} />}
      <Poster src={item.poster} title={item.title} className={styles.poster} />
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
