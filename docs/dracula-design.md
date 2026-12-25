# Dracula: rules for every picture of him

Dracula is the main character of the three Dracula looks (Castle, Halls, Moon). These rules hold for every picture of him, now and later: scenes, portraits and animations.

## Who he is
An ancient vampire king: proud, elegant and dangerous. Gothic, and our own design, not a copy of anyone's.
- Huge black cape with crimson lining, high collar
- Long hair parted in the middle, a pointed dark beard under the chin, pointed ears, two short fangs
- Pale sharp face, glowing eyes, clawed hands
- Detailed red and black noble clothes with small gold details
- Always the full body
- From the front he is almost all black. Red is only in the lining, the sash, the cuffs and the embroidery
- His cape is long and trails on the floor. He keeps drawing it around himself, standing and walking: that is his gesture

## Size
| Rule | Value |
|---|---|
| Frame | 96 x 96 pixels |
| His height | about 80 pixels, the same in every standing pose |
| Ground line | the soles stand on row 91 (counted from 0 at the top), so 4 rows stay free below |
| Position | centered in the frame: the middle between his feet is column 48 |
| Shown at | exactly 2x, the same pixel size as the scenes |

- Never stretch or resize him to fit. If he doesn't fit a scene, the scene changes, not him.
- One fixed color palette, taken from the approved design. No other colors.
- Big moves (cape swirl, bats) may use a wider frame, with the same pixel size and the same ground line.
- Transparent background, clean pixels, nothing cut off at the edge.

## Checks for every new picture
1. His outline alone, filled with one color, is recognizable and interesting.
2. Face, hands and clothes are readable at real size.
3. He stands out from the dark staircase, through light edges and candlelight.
4. He doesn't look like a generic Halloween vampire.
5. No crosses anywhere.

## Approved design
Approved on 2026-12-25: design **F** with the face the user called "the best design yet", without the aura. He faces us and opens his cape like a door with one hand; the other half covers his arm and trails on the floor.

These files are the only reference for every scene, portrait and animation. All are 96 x 96, transparent, one art pixel per pixel.

| File | What it is |
|---|---|
| `dracula/dracula.png` | the approved design |
| `dracula/dracula-without-cape.png` | the same pose and size without the cape, both arms complete |
| `dracula/layers/1-back-cape.png` | the open side with the whole crimson lining, also behind his body |
| `dracula/layers/2-body.png` | body and clothes, complete under the front cape; the eyes are unlit |
| `dracula/layers/3-front-cape.png` | the half that covers his arm, the train and the feather collar |
| `dracula/layers/4-eyes.png` | only the glowing eyes |
| `dracula/palette.json` | the 19 colors, by what they are used for |

- Stacked in this order, 1 to 4, the layers give exactly the approved design, pixel for pixel.
- His eyes are long and narrow, 3 pixels each, with an orange spark at the inner corner. Brows and eyes are always mirrored exactly.
- Moonlight (blue) falls on his right side, candlelight (gold) on his left. The gold edge is uneven, never one straight line.

## How he moves
Rules for every move, taken from how caped kings are animated in other pixel games and from a designer's review:
- The body is planted. In a standing move his legs, coat and shoes never change, not by one pixel.
- He never grows or shrinks. Head, hand and chest rise together, so his neck doesn't stretch.
- He is still more than he moves: long pauses, slow breaths.
- The cape follows the breath, it doesn't lead it. The wide swing is kept for special moves, so it stays special.
- Every loop starts with the approved design itself, and only his 19 colors are used.

| Move | Files | How it goes |
|---|---|---|
| Standing | `dracula/moves/standing.png` (24 frames side by side), `standing.json` (how long each frame stays) | One breath in 4 seconds: 0.9 s of stillness, head, hand and chest rise 1 pixel, the cape opens 4 pixels, half a second of stillness at the top, and back |
| Secret move | `dracula/moves/secret.png` (27 frames of 144×96, he stands in the middle), `secret.json` (`burst`: the first frame with the cape open, counted from 0), `bats.png` (4 bats of 13×7: big with wings up and down, small with wings up and down), `bats.json` (where each of the 16 bats starts, seen from the middle of his feet, which way and how fast) | 3.35 seconds, once, after 5 to 8 breaths. He pulls the cape around him until only his eyes show, stands still, closes his eyes, and when they burn again the cape opens and the bats burst out of the red lining |

He has states (State pattern): he is always in exactly one, and only that state says what comes next. The page never puts him into a state, it only tells him what happened. Now there are three: standing, secret move, and still, for visitors who asked for less movement.

## Where he is on the site
- **Dracula's Castle, home page:** in his room, on the carpet before the high window. On wide screens his shadow stands on the wall beside the curtain. It moves more often than he does, and stands still as soon as somebody looks (light or mouse near it).
- **Dracula's Castle, other pages** (Coming up, Ratings, Profile, Picks): on a flat stone on the castle wall, with the moon behind his face.
- **Dracula's Castle, Tonight and sign-in:** the card hangs on a tower, and he stands on top of it. Here he is also there by day.
- **Dracula's Halls and Dracula's Moon, home page:** on the stair. In Moon also on the TV page, which shows his room.

From 18:00 to 5:00 he is up, or when somebody woke him. By day he sleeps in his coffin and these places are empty. Whoever touches him sees the secret move at once. Where a page has no room for him beside its words, he isn't there. The top of these pages is made higher for him, he is never made smaller.

His code is in `frontend/src/themes/castle/dracula/`, and his pictures and timings in `art/` there are copies of the ones here, so change these first. Still the old Count: the dining table, the door, the portraits and the mirror in Halls.
