import { wantsCalm } from '../../pixel/calm.js';
import { briefly, placeOf, playEffect } from '../../pixel/effect.js';
import { rowsOf, spriteOf } from '../../pixel/letters.js';
import { DARK, PAPER, RED } from '../colors.js';

const FLAT = rowsOf(`kkkkkkkkkkkkkkkk kwwwwwwwwwwwwwk. kwppppppppppppkk kwppRRRRppqqqpk. kwppRRRRpppppqkk kwppRRRRppqqqpk. kwppppppppppppkk
  kqqqqqqqqqqqqqk. kkkkkkkkkkkkkkkk`);
const UPRIGHT = rowsOf(`kkkkkkkkk kwwwwwwwk kwppppppk kwpRRRRpk kwpRRRRpk kwpRRRRpk kwppppppk kwpqqqqpk kwppppppk kwpqqpppk kwppppppk kwpqqqqpk
  kpkpkpkpk k.k.k.k.k`);
const COLORS = { k: DARK, w: PAPER.light, p: PAPER.body, q: PAPER.shade, R: RED.shade };
const FLIGHT = 260; // milliseconds
const FPS = 23;

/** Watchlist: a ticket tears off and hops to the Watchlist tab, turning over on its way. */
export function sendTicket(from, tab) {
  const start = middleOf(placeOf(from));
  const end = middleOf(placeOf(tab.getBoundingClientRect()));
  const tickets = [UPRIGHT, FLAT].map((rows) => spriteOf(rows, COLORS));
  const height = Math.max(18, Math.abs(end.y - start.y) * 0.2);
  playEffect(FLIGHT, (pen, frame) => {
    const part = Math.min(1, frame / 5);
    const ticket = tickets[frame % 2];
    const x = start.x + (end.x - start.x) * part;
    const y = start.y + (end.y - start.y) * part - Math.sin(part * Math.PI) * height;
    pen.drawImage(ticket, Math.round(x - ticket.width / 2), Math.round(y - ticket.height / 2));
  }, { fps: FPS });
  setTimeout(() => briefly(tab, 'nr-nod', 180), wantsCalm() ? 0 : FLIGHT - 20);
}

const middleOf = ({ x, y, width, height }) => ({ x: x + width / 2, y: y + height / 2 });
