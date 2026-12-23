import { useState } from 'react';
import { useWhenSignedIn } from '../../context/library/useWhenSignedIn.js';
import { BottomSheet } from '../ui/BottomSheet.jsx';
import { PlaceChoices } from './PlaceChoices.jsx';

/**
 * A button that opens the seasons and episodes of a show, to say where you are. children: what the button says.
 * While it's open (aria-expanded), something around it needs `anchor-name: --sheet` in its CSS (see BottomSheet).
 */
export function PlacePicker({ item, place, onChange, className, children }) {
  const [open, setOpen] = useState(false);
  const whenSignedIn = useWhenSignedIn();
  const choose = (chosen, leave) => {
    leave();
    onChange(chosen);
  };

  return (
    <>
      <button
        type="button"
        className={className}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={whenSignedIn(() => setOpen(true), 'place')}
      >
        <span className="sr-only">Change where you stopped in {item.title}: </span>
        {children}
      </button>
      {open && (
        <BottomSheet label={`Where you stopped in ${item.title}`} anchored onClose={() => setOpen(false)}>
          {(leave) => <PlaceChoices item={item} place={place} onChoose={(chosen) => choose(chosen, leave)} />}
        </BottomSheet>
      )}
    </>
  );
}
