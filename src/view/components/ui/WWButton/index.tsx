import React, { useRef } from 'react';
import {
  StyleProp,
  ViewStyle,
  StyleSheet,
  Pressable,
  Platform,
  Animated,
  TextStyle,
} from 'react-native';
import { WWText, WWView, WWActivityIndicator } from '../../atoms';
import { useFontSize } from '../../../../hooks';
import { FontSize } from '../../../../constants';
import { Fonts } from '../../../../assets';

type ButtonType =
  | 'filled'
  | 'themed-outline'
  | 'transparent'
  | 'secondary'
  | 'error'
  | 'outline';

type ButtonSize = 'small' | 'medium' | 'large';

export interface ButtonProps {
  type?: ButtonType;
  label?: string;
  labelStyle?: StyleProp<TextStyle>;
  onPress?: () => void;
  leftIcon?: React.JSX.Element;
  rightIcon?: React.JSX.Element;
  disabled?: boolean;
  backgroundColor?: string;
  size?: ButtonSize;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  stretched?: boolean;
  textColor?: string;
  rippleConfig?: {
    color?: string;
    borderless?: boolean;
  };
}

export const WWButton: React.FC<ButtonProps> = ({
  type = 'filled',
  label = 'Button',
  labelStyle,
  onPress,
  leftIcon,
  rightIcon,
  disabled = false,
  backgroundColor,
  size = 'medium',
  loading = false,
  style,
  stretched = false,
  textColor,
  rippleConfig,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;

  // ✅ Call all hooks unconditionally at the top level
  const smallFontSize = useFontSize(FontSize.Size.small_2x);
  const mediumFontSize = useFontSize(FontSize.Size.small_4x);
  const largeFontSize = useFontSize(FontSize.Size.medium_2x);

  const animateIn = () => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 0.97,
        useNativeDriver: true,
        speed: 20,
        bounciness: 0,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0.6,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const animateOut = () => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        speed: 20,
        bounciness: 0,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  // ✅ Simplified - no useMemo needed for simple lookups
  const buttonStyle = (() => {
    switch (type) {
      case 'filled':
        return styles.filledButton;
      case 'themed-outline':
        return styles.themedButton;
      case 'transparent':
        return styles.transparentButton;
      case 'secondary':
        return styles.secondaryButton;
      case 'error':
        return styles.dangerButton;
      case 'outline':
        return styles.outlineButton;
      default:
        return styles.filledButton;
    }
  })();

  const labelColor = (() => {
    if (textColor) return textColor;

    switch (type) {
      case 'filled':
      case 'error':
      case 'secondary':
        return '#FFFFFF';    //#FFFFFF
      case 'themed-outline':
      case 'transparent':
        return '#2B42D4';
      case 'outline':
        return '#2B42D4';
      default:
        return '#FFFFFF';
    }
  })();

  // ✅ Simplified - direct style lookup
  const sizeStyle = styles[`${size}Button`];

  // ✅ Font size map using the hook values called at the top
  const fontSizeMap = {
    small: smallFontSize,
    medium: mediumFontSize,
    large: largeFontSize,
  };

  const activityIndicatorSizeMap = {
    small: 14,
    medium: 18,
    large: 22,
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }], opacity: opacityAnim }}>
      <Pressable
        android_ripple={
          Platform.OS === 'android'
            ? {
                color: rippleConfig?.color ?? 'rgba(255,255,255,0.15)',
                borderless: rippleConfig?.borderless ?? false,
              }
            : undefined
        }
        onPressIn={animateIn}
        onPressOut={animateOut}
        style={[
          styles.baseButton,
          buttonStyle,
          sizeStyle,
          stretched && styles.stretched,
          backgroundColor && { backgroundColor },
          (disabled || loading) && styles.disabled,
          style,
        ]}
        onPress={onPress}
        disabled={disabled || loading}
        testID={`ww-button-${label?.toLowerCase().replace(/\s+/g, '-')}`}
        accessibilityRole="button"
      >
        {leftIcon && !loading && (
          <WWView style={styles.iconContainer}>{leftIcon}</WWView>
        )}

        <WWView style={styles.labelContainer}>
          {loading ? (
            <WWActivityIndicator
              color={labelColor}
              size={activityIndicatorSizeMap[size]}
            />
          ) : (
            <WWText
              style={[
                styles.label,
                { color: labelColor, fontSize: fontSizeMap[size] }, // ✅ FIXED - removed extra useFontSize call
                disabled && styles.disabledText,
                labelStyle
              ]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {label}
            </WWText>
          )}
        </WWView>

        {rightIcon && !loading && (
          <WWView style={styles.iconContainer}>{rightIcon}</WWView>
        )}
      </Pressable>
    </Animated.View>
  );
};

// ✅ FIXED - Moved StyleSheet outside component to prevent recreation on every render
const styles = StyleSheet.create({
  baseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    borderWidth: 1,
    minHeight: 48,
    overflow: 'hidden',
  },
  filledButton: {
    backgroundColor: '#FF8017',
    borderColor: '#FF8017',
  },
  themedButton: {
    backgroundColor: 'transparent',
    borderColor: '#1E88E5',
  },
  transparentButton: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
  },
  secondaryButton: {
    // backgroundColor: '#15AE99',
    backgroundColor:'#7B7C7F',
    // borderColor: '#15AE99',
    borderColor:'#7B7C7F'
  },
  dangerButton: {
    backgroundColor: '#D32F2F',
    borderColor: '#D32F2F',
  },
  outlineButton: {
    backgroundColor: 'transparent',
    borderColor: '#2B42D4',
  },
  smallButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    minHeight: 36,
  },
  mediumButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    minHeight: 40,
  },
  largeButton: {
    paddingVertical: 18,
    paddingHorizontal: 24,
    minHeight: 52,
  },
  label: {
    // textAlign: 'center',
    fontFamily: Fonts.FontFamily.OSWALD.BOLD,
    fontWeight: '700',
    flex:1,
    textTransform:"uppercase",
  },
  disabledText: {
    color: '#A0A0A0',
  },
  labelContainer: {
    flex: 1,
    justifyContent: 'center',
    // alignItems: 'center',
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
  },
  disabled: {
    opacity: 0.5,
  },
  stretched: {
    width: '100%',
  },
});
