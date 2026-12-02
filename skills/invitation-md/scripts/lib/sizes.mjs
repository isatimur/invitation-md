// Card and envelope sizes in millimetres.
// Each card scales its type and spacing with --k: its width (or height for
// envelopes) divided by the base size the themes were drawn at.

export const SIZES = {
  '5x7': {
    label: '5×7 in',
    invitation: { w: 127, h: 177.8, label: '5×7 in' },
    details: { w: 101.6, h: 152.4, label: '4×6 in' },
  },
  a5: {
    label: 'A5',
    invitation: { w: 148, h: 210, label: 'A5' },
    details: { w: 105, h: 148, label: 'A6' },
  },
};
export const SIZE_IDS = Object.keys(SIZES);
export const DEFAULT_SIZE = '5x7';

/** The save-the-date is always a 4×6 in postcard, landscape. */
export const POSTCARD = { w: 152.4, h: 101.6, label: '4×6 in postcard' };

export const ENVELOPES = {
  dl: { w: 220, h: 110, label: 'DL (220×110 mm)' },
  a7: { w: 184.15, h: 133.35, label: 'A7 (7¼×5¼ in)' },
};
export const ENVELOPE_IDS = Object.keys(ENVELOPES);
export const DEFAULT_ENVELOPE = 'a7';

/** Scale factor for a card of a given kind. */
export function scaleFor(kind, box) {
  if (kind === 'invitation') return box.w / 127;
  if (kind === 'details') return box.w / 101.6;
  if (kind === 'save-the-date') return box.h / 101.6;
  return box.h / 110; // envelope
}
