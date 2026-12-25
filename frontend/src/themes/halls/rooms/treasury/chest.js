import { GILT, GILT_SHADE, GROOVE, PANEL } from '../../colors.js';

const HALF = 25;
const HIGH = 24;
const LID = 17;
const BAND = 12; // from one strip of gold to the next

/** A big open chest. x: its middle, y: the floor it stands on. Its lid leans back against the wall. */
export function paintChest(sheet, { x: middle, y }, light) {
  const edge = y - HIGH;
  for (let row = 0; row < LID; row++) {
    const half = HALF + 1 - Math.round((1 - Math.sqrt(1 - ((LID - 1 - row) / LID) ** 2)) * 9);
    paintRow(sheet, { middle, y: edge - LID + row, half, isEdge: row < 2, isDeep: row > 3 }, light);
  }
  for (let row = 0; row < HIGH; row++) {
    paintRow(sheet, { middle, y: edge + row, half: HALF - (row > 12 ? 1 : 0), isEdge: row < 2 || row === HIGH - 2, isDeep: false }, light);
  }
  sheet.box(middle - 3, edge + 1, 7, 7, GILT[2]);
  sheet.box(middle, edge + 3, 1, 3, GROOVE[0]);
}

function paintRow(sheet, { middle, y, half, isEdge, isDeep }, light) {
  for (let across = -half; across <= half; across++) {
    const shade = light(middle + across, y);
    const isBand = Math.abs(across) % BAND < 2 && Math.abs(across) > 3;
    const isSide = Math.abs(across) > half - 2;
    const inks = isEdge || isSide ? GILT : isBand ? GILT_SHADE : isDeep ? GROOVE : PANEL;
    sheet.put(middle + across, y, inks[shade]);
  }
}
