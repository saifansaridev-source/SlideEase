/**
 * SlideEase™ Universal Sizing & Fit Guide Data
 * Shared single source of truth for the Size Guide page, Fit Finder quiz, and product modals.
 */

export const DEFAULT_SIZE_GUIDE_IMAGE = '/assets/universal-size-guide.jpg';

export const DEFAULT_SIZE_GUIDE_SETTINGS = {
  enabled: true,
  showOnProductDetail: true,
  showOnQuickView: true,
  imageUrl: DEFAULT_SIZE_GUIDE_IMAGE,
  previousImageUrl: '',
  title: 'SlideEase™ Universal Sizing & Fit Guide',
  updatedAt: null,
};

export const MENS_SIZE_CHART = [
  { slideEase: 9,    inches: 9.0,  cm: 22.9, uk: 8,    us: 'US M 9',    eu: 42 },
  { slideEase: 9.5,  inches: 9.5,  cm: 24.1, uk: 8.5,  us: 'US M 9.5',  eu: 42.5 },
  { slideEase: 10,   inches: 10.0, cm: 25.4, uk: 9,    us: 'US M 10',   eu: 43 },
  { slideEase: 10.5, inches: 10.5, cm: 26.7, uk: 9.5,  us: 'US M 10.5', eu: 43.5 },
  { slideEase: 11,   inches: 11.0, cm: 27.9, uk: 10,   us: 'US M 11',   eu: 44 },
  { slideEase: 11.5, inches: 11.5, cm: 29.2, uk: 10.5, us: 'US M 11.5', eu: 44.5 },
  { slideEase: 12,   inches: 12.0, cm: 30.5, uk: 11,   us: 'US M 12',   eu: 45 },
];

export const WOMENS_SIZE_CHART = [
  { slideEase: 8,    inches: 8.0,  cm: 20.3, uk: 6,    us: 'US W 8',    eu: 39 },
  { slideEase: 8.5,  inches: 8.5,  cm: 21.6, uk: 6.5,  us: 'US W 8.5',  eu: 39.5 },
  { slideEase: 9,    inches: 9.0,  cm: 22.9, uk: 7,    us: 'US W 9',    eu: 40 },
  { slideEase: 9.5,  inches: 9.5,  cm: 24.1, uk: 7.5,  us: 'US W 9.5',  eu: 40.5 },
  { slideEase: 10,   inches: 10.0, cm: 25.4, uk: 8,    us: 'US W 10',   eu: 41 },
  { slideEase: 10.5, inches: 10.5, cm: 26.7, uk: 8.5,  us: 'US W 10.5', eu: 41.5 },
  { slideEase: 11,   inches: 11.0, cm: 27.9, uk: 9,    us: 'US W 11',   eu: 42 },
];

export const MEASUREMENT_STEPS = [
  {
    step: 1,
    title: 'Wear socks',
    desc: 'Put on the socks you normally wear with everyday shoes.',
  },
  {
    step: 2,
    title: 'Tape paper to floor against a wall',
    desc: 'Place a blank sheet of paper flat on a hard floor with one edge flush against a wall.',
  },
  {
    step: 3,
    title: 'Place heel against wall, step on paper',
    desc: 'Stand straight with your heel gently touching the wall and your weight evenly distributed.',
  },
  {
    step: 4,
    title: 'Trace the toe',
    desc: 'Mark the tip of your longest toe on the paper with a pen or pencil held vertically.',
  },
  {
    step: 5,
    title: 'Measure length in inches or centimeters with a ruler',
    desc: 'Measure from the wall edge to your toe mark.',
  },
];
