import styles from './Movie.module.css';

/** The shape of the page while its title is loading. It uses the page's own layout, so nothing jumps. */
export function MovieSkeleton() {
  return (
    <div className={`container ${styles.layout} ${styles.skeletonLayout}`} aria-busy="true">
      <div className={styles.skeletonPoster} />
      <div className={styles.heading}>
        <div className={styles.skeletonLine} style={{ width: '80%', height: 36 }} />
        <div className={styles.skeletonLine} style={{ width: '50%' }} />
      </div>
      <div className={styles.body}>
        <div className={styles.skeletonLine} style={{ width: '100%', height: 44 }} />
        <div className={styles.skeletonLine} style={{ width: '90%' }} />
        <div className={styles.skeletonLine} style={{ width: '80%' }} />
      </div>
    </div>
  );
}
