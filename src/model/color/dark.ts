import { ColorName, ColorObject } from './colorName';

export const dark: ColorObject = {
  // Primary
  [ColorName.primaryIndigo100]: '#3544A7',
  [ColorName.primaryIndigo70]: '#3850E4',
  [ColorName.primaryIndigo30]: '#586EF6',
  [ColorName.primaryIndigo40]: '#233ACC',

  // Slide Light Variants - darkened for dark theme
  [ColorName.backgroundSlide30]: '#357F78', // deeper
  [ColorName.backgroundSlide20]: '#2A6E67',
  [ColorName.backgroundSlide10]: '#1C4D47',

  // Greys (adjust as needed for dark theme)
  [ColorName.black]: '#FFFFFF',
  [ColorName.grey1]: '#F7F7F7',
  [ColorName.grey2]: '#EEEEEE',
  [ColorName.grey3]: '#CCCCCC',
  [ColorName.grey4]: '#808080',
  [ColorName.grey5]: '#AAAAAA',
  [ColorName.grey6]: '#555555',
  [ColorName.grey7]: '#333333',
  [ColorName.grey8]: '#222222',
  [ColorName.white]: '#1C1C1C',
  [ColorName.oysterWhite]: "#F7F6F1",
  [ColorName.ripple]: "rgba(0,0,0,0.1)",
  [ColorName.red]: "#E90000"
};
