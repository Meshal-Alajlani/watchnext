import { SHOW_SECRET_MOVE } from '../../../castle/dracula/events.js';
import { inviteDracula } from '../../../castle/dracula/inviteDracula.js';
import { bodyAt } from '../../../castle/dracula/size.js';
import { followShows } from '../../../castle/places/gate/showsOnPage.js';
import { inWindow } from '../../../castle/scene/inWindow.js';
import { drawFlames } from '../../hall/flames.js';
import { Moment } from '../../hall/Moment.js';
import { mirrorGuest } from './mirror.js';
import { MirrorName } from './MirrorName.js';

const NEAR = 26; // so near to the mirror the light has to be
const STAYS = 2600; // milliseconds after a touch

/**
 * Dracula on his stair at night. Whoever touches him sees his secret move. The mirror behind him shows nobody, unless the
 * visitor holds a light to it: then somebody else is in there, and the name on its plate is his.
 */
export function liveOnStair({ visitor, hours, isSeen, redraw, repaint }) {
  const { drawGuest, drawName } = mirrorGuest();
  const touched = new Moment(STAYS, () => {
    name.follow();
    redraw();
  });
  let plan = null;
  const dracula = inviteDracula({ isSeen: () => Boolean(plan?.dracula) && isSeen(), redraw });

  const isLit = () => {
    if (!visitor.place || !plan) return false;
    const { x, top, bottom } = plan.mirror;
    const area = inWindow({ y: top, bottom });
    return visitor.place.y > area.y - 4 && Math.hypot(visitor.place.x - x, visitor.place.y - (area.y + area.bottom) / 2) < NEAR;
  };
  const name = new MirrorName(() => touched.isOn || isLit(), redraw);

  return {
    draw: (pen, now, frame) => {
      plan = now;
      drawFlames(pen, plan.posts.filter((post) => post.isLit), frame);
      drawGuest(pen, plan.mirror, name.part);
      drawName(pen, plan.plate, name.turned);
      if (plan.dracula) dracula.draw(pen, plan.dracula);
    },
    touchables: ({ mirror: { x, top, half }, plate, dracula: place }) => [
      { x: x - half, y: top, right: x + half, bottom: plate.y + 9 },
      ...(place ? [bodyAt(place)] : []),
    ],
    touch: (_, which) => (which === 0 ? touched.start() : dracula.tell(SHOW_SECRET_MOVE)),
    ends: [visitor.follow(() => name.follow()), hours.follow(repaint), followShows(repaint), () => name.end(), () => touched.end(), () => dracula.end()],
  };
}
