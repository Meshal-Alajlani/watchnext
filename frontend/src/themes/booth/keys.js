import { pictureUrl, rowsOf } from '../pixel/letters.js';
import { BEAM, CLOTH, DARK, GREEN, MATERIAL, METAL, PANEL } from './colors.js';

// The buttons are keys of a machine: a plate with a small rivet in each corner, which goes down when it's pressed.
// o: around it, h: the side to the light, l: the side in the shade, f: its face, r: a rivet
const RAISED = rowsOf(`.ooooooooo. ohhhhhhhhho ofrfffffrfo offfffffffo offfffffffo offfffffffo offfffffffo offfffffffo ofrfffffrfo olllllllllo .ooooooooo.`);
const SUNK = rowsOf(`.ooooooooo. olllllllllo olfffffffho olfffffffho olfffffffho olfffffffho olfffffffho olfffffffho olfffffffho ohhhhhhhhho .ooooooooo.`);

const raised = (f, h, l, r, o = DARK) => pictureUrl(RAISED, { f, h, l, r, o });
const sunk = (f, h, l, o) => pictureUrl(SUNK, { f, h, l, o });

/** They replace the plainer ones of pixel/frames.js. */
export const keys = () => ({
  'px-sign': raised(METAL.body, METAL.edge, METAL.shade, METAL.light),
  'px-sign-up': raised(METAL.edge, METAL.light, METAL.body, METAL.dust),
  'px-sign-down': sunk(METAL.shade, METAL.body, DARK, DARK),
  'px-lit': sunk(BEAM.deep, BEAM.shade, DARK, BEAM.shade), // lit from behind
  'px-main': raised(BEAM.core, '#ffffff', BEAM.body, BEAM.body, BEAM.shade),
  'px-main-up': raised('#ffffff', '#ffffff', BEAM.body, BEAM.body, BEAM.shade),
  'px-main-down': sunk(BEAM.body, BEAM.core, BEAM.shade, BEAM.shade),
  'px-like': sunk(GREEN.body, '#a5e6b9', GREEN.shade, GREEN.shade),
  'px-warn': raised(CLOTH.shade, CLOTH.body, CLOTH.deep, CLOTH.lit),
  'px-well': sunk(MATERIAL.well.fill, METAL.body, PANEL, METAL.body),
  'px-banner': raised(METAL.shade, METAL.edge, PANEL, METAL.light),
});
