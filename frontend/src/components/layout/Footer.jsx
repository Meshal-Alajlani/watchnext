import styles from './Footer.module.css';

/** The end of every page: IMDb's required sentence, and on demand where the rest comes from. */
export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="container">
        <p>
          WatchNext. Ratings: information courtesy of <a href="https://www.imdb.com">IMDb</a>, used with permission.
        </p>
        <details>
          <summary className={styles.summary}>Data sources</summary>
          <p className={styles.sources}>
            Movie details from <a href="https://www.omdbapi.com/">OMDb</a>. Recommendations learned from{' '}
            <a href="https://grouplens.org/datasets/movielens/">MovieLens</a> ratings. Series and directors from{' '}
            <a href="https://www.wikidata.org/">Wikidata</a>. Anime picks learned from the{' '}
            <a href="https://www.kaggle.com/datasets/ramazanturann/user-animelist-dataset">User Animelist Dataset</a> by
            Ramazan Turan, matched to IMDb with <a href="https://github.com/Fribb/anime-lists">anime-lists</a>. TV picks learned from{' '}
            <a href="https://amazon-reviews-2023.github.io/">Amazon Reviews 2023</a> and Wikipedia. Shows and seasons from{' '}
            <a href="https://www.tvmaze.com/">TVmaze</a>. Some posters from <a href="https://en.wikipedia.org/">Wikipedia</a>.
          </p>
        </details>
      </div>
    </footer>
  );
}
