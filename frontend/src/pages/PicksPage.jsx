import { PagedGrid } from '../components/movie/PagedGrid.jsx';
import { Button } from '../components/ui/Button.jsx';
import { StateMessage } from '../components/ui/StateMessage.jsx';
import { useWithoutKnown } from '../context/library/useWithoutKnown.js';
import { oneOf } from '../domain/sections.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { queries } from '../services/cache/queries.js';
import page from './Page.module.css';

const PAGE_SIZE = 24; // the API's maximum per request

/** "See all": everything the model picked for the user in one section, best match first. */
export function PicksPage({ section }) {
  useDocumentTitle(section.picksTitle);
  const withoutKnown = useWithoutKnown(); // titles rated or saved on this page leave the list right away

  return (
    <div className={`container ${page.page}`}>
      <header className={page.header}>
        <h1 className={page.title}>{section.picksTitle}</h1>
        <p className={page.subtitle}>
          Best match first. Rate or save {oneOf(section)} and it leaves this list.
        </p>
      </header>

      <PagedGrid
        pageAt={(offset) => queries.picks({ section: section.key, offset, limit: PAGE_SIZE })}
        arrange={withoutKnown}
        note="because"
        empty={
          <StateMessage
            icon="sparkles"
            title="No picks yet"
            message={`Like a few ${section.plural} you enjoyed, and your picks show up here.`}
            action={
              <Button variant="primary" to={section.paths.start}>
                Rate {section.plural}
              </Button>
            }
          />
        }
        end={`That's all for now. Rate more ${section.plural} to get new picks.`}
      />
    </div>
  );
}
