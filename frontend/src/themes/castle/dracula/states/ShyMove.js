import { SOMEBODY_LOOKS } from '../events.js';
import { STANDING } from './names.js';
import { SecretMove } from './SecretMove.js';

/** The secret move of his shadow. As soon as somebody looks, it stands there as if nothing had happened. */
export class ShyMove extends SecretMove {
  tell(event) {
    return event === SOMEBODY_LOOKS ? { to: STANDING, spare: 0 } : null;
  }
}
