import { Dimensions, PixelRatio, ScaledSize } from 'react-native';

// Initial screen dimensions
let screenWidth = Dimensions.get('window').width;
let screenHeight = Dimensions.get('window').height;
let isPortrait = screenHeight >= screenWidth;

// Listen for orientation or dimension changes
Dimensions.addEventListener('change', ({ window }: { window: ScaledSize }) => {
  screenWidth = window.width;
  screenHeight = window.height;
  isPortrait = window.height >= window.width;
});

/**
 * Width percentage to DP
 * @param width - percentage value (e.g., 50 for 50%)
 */
export const wp = (width: number): number =>
  PixelRatio.roundToNearestPixel((screenWidth * width) / 100);

/**
 * Height percentage to DP
 * @param height - percentage value (e.g., 50 for 50%)
 */
export const hp = (height: number): number =>
  PixelRatio.roundToNearestPixel((screenHeight * height) / 100);

export { screenWidth, screenHeight, isPortrait };