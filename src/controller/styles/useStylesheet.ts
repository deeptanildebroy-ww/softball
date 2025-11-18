import { ImageStyle, StyleSheet, TextStyle, ViewStyle } from 'react-native';
import { wp, hp } from './useResponsive'; // ✅ direct import
import { ColorObject, useColor } from '../../model';
import { DimensionsData, useDimensions, useFontSize } from '../../hooks';

type CreateStyleArgs = {
  wp: (width: number) => number;
  hp: (height: number) => number;
  colors: ColorObject | undefined;
  dimension: DimensionsData | undefined;
  fontSize: (baseFontSize: number) => number;
};

type NamedStyles<T> = { [P in keyof T]: ViewStyle | TextStyle | ImageStyle };

/**
 * Accepts a function that returns a style object using wp, hp, and colors.
 * Useful for type-safe dynamic styling.
 */
export const createStyle = <T extends NamedStyles<T>>(
  fn: (args: CreateStyleArgs) => NamedStyles<T>,
) => {
  return fn;
};

/**
 * Hook to generate StyleSheet using `wp`, `hp`, and `useColor()`
 */
export const useStylesheet = <T extends NamedStyles<T>>(
  registeredFn: (args: CreateStyleArgs) => NamedStyles<T>,
) => {
  const colors = useColor(); // still dynamic per theme
  const dimension = useDimensions();
  const fontSize = (baseFontSize: number) => useFontSize(baseFontSize);
  return StyleSheet.create(registeredFn({ wp, hp, colors, dimension, fontSize }));
};
