// The colors of each time of day. Lists go from light to dark, and `sky` from the horizon to the top.

const list = (colors) => colors.split(' ');

/** The lamps, the flags and everything that is lit. The same at any time. */
export const SUN = '#f6c453';

/**
 * @typedef {object} Palette
 * @property {number[]} reach    how far each band of the sky reaches from the light on the horizon
 * @property {number} calm       the band that lies behind the words
 * @property {boolean} isLit     whether the big screen is on: only when it's getting dark
 * @property {string[]} ground   the ground under the page, from the top of the page to its end
 * @property {string[]} mist     what lies between two rows of trees
 * @property {string} rim        the light upper edge of boards and bars
 * @property {number} tint       how much of the sky's color the boards take
 * @property {string} quietText  small text, readable on the ground and on boards
 */
export const PALETTES = {
  night: {
    phase: 'night',
    reach: [3, 7, 13, 20, 28, 38, 52, 70],
    calm: 2,
    isLit: true,
    ground: list('#0c1b26 #0b1922 #0a161d #081318'),
    mist: list('#1f4a50 #17383f #112a33'),
    rim: '#5a6daa',
    tint: 0,
    quietText: '#a3b0ce',
    sky: list('#d9775f #a4566c #7a4470 #523765 #3b2f63 #27275a #18204a #111839 #0b1026'),
    far: list('#46508a #36406f #2a3560 #232c55'),
    snow: list('#cfe3ff #93a9dc #5a6daa #3d4c86'),
    rock: list('#4a5a90 #33406f #222c54 #192144'),
    cloud: list('#8d7cae #57508a #3d3a74 #2b2b60'),
    hill: list('#3a6a62 #17343a #10202a #0c1b26'),
    pine: list('#2b5a5a #143039 #0c1c27'),
    screen: list('#fff3d2 #efd9a4 #c9a878 #6e5a5c'),
    steel: list('#7d8bb5 #3a4570 #1c2445'),
    leaf: list('#ffffff #cfe3ff #93a9dc'),
  },
  dawn: {
    phase: 'dawn',
    reach: [6, 13, 20, 28, 36, 46, 58, 76],
    calm: 5,
    isLit: false,
    ground: list('#20384a #1d3344 #1a2e3e #172937'),
    mist: list('#7c93a0 #587787 #3b5a6b'),
    rim: '#c79aa6',
    tint: 0.12,
    quietText: '#b9c4d8',
    sky: list('#f9dfbd #efbfa6 #d79fa4 #ad86a2 #81719a #5c5f8d #414c7c #2f3b69 #212b56'),
    far: list('#c9b1c4 #a59bbd #8c8ab2 #777aa7'),
    snow: list('#fff1e0 #ecc6c3 #a49fca #777db3'),
    rock: list('#a48fa8 #75719a #535888 #414976'),
    cloud: list('#fde6d0 #e2bcbd #b09bb6 #8b83ab'),
    hill: list('#b7c08e #54756c #35545b #20384a'),
    pine: list('#6f9384 #385d62 #223f4c'),
    screen: list('#f3e3d3 #dcc2bd #ad99a8 #6b6888'),
    steel: list('#b9a9b8 #5b6086 #363f66'),
    leaf: list('#fff1e0 #ecc6c3 #b7c08e'),
  },
  day: {
    phase: 'day',
    reach: [7, 14, 21, 28, 35, 44, 57, 76],
    calm: 5,
    isLit: false,
    ground: list('#1b4a4c #194447 #173e42 #15383d'),
    mist: list('#7fb7a4 #549585 #35736c'),
    rim: '#7fa6d8',
    tint: 0.08,
    quietText: '#c2d3dc',
    sky: list('#d9eef2 #b3d9ea #8ac0e0 #62a4d3 #4189c3 #2a6cae #2764a5 #205694 #1a4882'),
    far: list('#cfe1f0 #a9c8e3 #8bb0d6 #7299c7'),
    snow: list('#ffffff #dfeaf7 #a3bfe4 #7a9acd'),
    rock: list('#a09fb4 #767d9c #535f86 #414d74'),
    cloud: list('#ffffff #e4f0f8 #b7d2ea #8fb3da'),
    hill: list('#b4d46c #62a158 #3f7d50 #1b4a4c'),
    pine: list('#62a865 #2f7052 #1d4d45'),
    screen: list('#fbf6e6 #e4ddca #bdb9b2 #7f8496'),
    steel: list('#c9cfda #6d7894 #434e70'),
    leaf: list('#b4d46c #62a158 #e9d56a'),
  },
  sunset: {
    phase: 'sunset',
    reach: [6, 13, 20, 28, 36, 46, 59, 78],
    calm: 4,
    isLit: true,
    ground: list('#262839 #232335 #1f1f30 #1b1a2a'),
    mist: list('#a85f5c #75475a #4c364e'),
    rim: '#c4687a',
    tint: 0.38,
    quietText: '#b7b4cc',
    sky: list('#ffdf8e #ffb867 #f08c5a #d4645f #a84a6c #78396e #533066 #38285a #251f49'),
    far: list('#e08a74 #b5607a #8f4d7a #744275'),
    snow: list('#ffe0b4 #f5a582 #b0648c #744a86'),
    rock: list('#c47068 #874a72 #583767 #422d5c'),
    cloud: list('#ffd291 #ee8f6d #b65874 #7e4274'),
    hill: list('#e2a058 #6a5a4c #3e3c48 #262839'),
    pine: list('#a86a52 #4a4050 #2a2a3e'),
    screen: list('#fff1cf #f7cf9c #c98f7a #6d4a62'),
    steel: list('#e2a070 #6a4a68 #3a2f52'),
    leaf: list('#ffb867 #e8704f #ffdf8e'),
  },
};
