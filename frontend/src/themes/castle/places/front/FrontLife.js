import { SHOW_SECRET_MOVE } from '../../dracula/events.js';
import { inviteDracula } from '../../dracula/inviteDracula.js';
import { bodyAt } from '../../dracula/size.js';
import { mistOver } from '../../scene/mist.js';
import { passingBats } from '../../scene/passingBats.js';

/** Dracula before the moon, over the mist. Whoever touches him sees his secret move. */
export class FrontLife {
  #dracula;
  #drawMist = mistOver();
  #drawBats = passingBats();
  #plan = null;
  #stop;

  /** @param {import('../places.js').Company} company */
  constructor({ hours, isSeen, redraw, repaint }) {
    this.#dracula = inviteDracula({ isSeen: () => Boolean(this.#plan?.dracula) && isSeen(), redraw });
    this.#stop = hours.follow(repaint);
  }

  draw(pen, plan, frame) {
    this.#plan = plan;
    if (!plan.isSlim) this.#drawBats(pen, plan, frame);
    this.#drawMist(pen, plan, frame);
    if (plan.dracula) this.#dracula.draw(pen, plan.dracula);
  }

  touchables = ({ dracula }) => (dracula ? [bodyAt(dracula)] : []);

  touch() {
    this.#dracula.tell(SHOW_SECRET_MOVE);
  }

  end() {
    this.#stop();
    this.#dracula.end();
  }
}
