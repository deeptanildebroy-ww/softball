// color defined here
export enum ColorName {
  // Primary Indigo Shades
  primaryIndigo100 = 'primaryIndigo100',
  primaryIndigo70 = 'primaryIndigo70',
  primaryIndigo30 = 'primaryIndigo30',
  primaryIndigo40 = 'primaryIndigo40',

  // Slide Light Backgrounds
  backgroundSlide30 = 'backgroundSlide30',
  backgroundSlide20 = 'backgroundSlide20',
  backgroundSlide10 = 'backgroundSlide10',

  // Greys
  black = 'black',
  grey1 = 'grey1',
  grey2 = 'grey2',
  grey3 = 'grey3',
  grey4 = 'grey4',
  grey5 = 'grey5',
  grey6 = 'grey6',
  grey7 = 'grey7',
  grey8 = 'grey8',
  white = 'white',
  oysterWhite = 'oysterWhite',

  // ripple color section
  ripple = 'ripple',

  // Rules color section
  lightpurple = 'purple',
  purpleborder = 'purpleborder',
  seperator = 'seperator',

  // red
  red = 'red'
}

export type ColorObject = { [key in ColorName]: string };