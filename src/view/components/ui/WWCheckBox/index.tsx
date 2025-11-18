import React, { useEffect, useRef, ReactElement } from "react";
import {
  StyleProp,
  ViewStyle,
  TextStyle,
  StyleSheet,
  Pressable,
  View,
  Text,
  Animated,
} from "react-native";
import CheckMarkIcon from "./CheckMarkIcon";

interface WWCheckBoxProps {
  checked?: boolean;
  width?: number;
  height?: number;
  borderRadius?: number;
  borderColor?: string;
  borderWidth?: number;
  backgroundColor?: string;
  checkedBackgroundColor?: string;
  checkmarkColor?: string;
  isHidden?: boolean;
  type?: "tick" | "singleSelectBox" | "circle";
  onValueChange?: (value: boolean) => void;
  disabled?: boolean;
  label?: string;
  labelPosition?: "left" | "right";
  labelStyle?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  animationType?: "none" | "fade" | "scale" | "bounce";
  animationDuration?: number;
  testID?: string;
  indeterminate?: boolean;
  disabledOpacity?: number;
  iconSize?: number;
  checkedIcon?: ReactElement;
  uncheckedIcon?: ReactElement;
  indeterminateIcon?: ReactElement;
}

const WWCheckBox: React.FC<WWCheckBoxProps> = ({
  checked = false,
  width = 24,
  height = 24,
  borderRadius = 7,
  borderColor = "#E0E0E0",
  borderWidth = 1,
  backgroundColor = "#FFFFFF",
  checkedBackgroundColor = "#007AFF",
  checkmarkColor = "#FFFFFF",
  isHidden = false,
  type = "tick",
  onValueChange,
  disabled = false,
  label,
  labelPosition = "right",
  labelStyle,
  containerStyle,
  animationType = "scale",
  animationDuration = 200,
  testID,
  indeterminate = false,
  disabledOpacity = 0.5,
  iconSize,
  checkedIcon,
  uncheckedIcon,
  indeterminateIcon,
}) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Reset to 0 first to ensure animation plays every time
    scaleAnim.setValue(0);

    const toValue = checked || indeterminate ? 1 : 0;

    if (animationType === "none") {
      scaleAnim.setValue(toValue);
      return;
    }

    // Small delay to ensure reset completes before animation
    requestAnimationFrame(() => {
      if (animationType === "scale" || animationType === "bounce") {
        Animated.spring(scaleAnim, {
          toValue,
          friction: animationType === "bounce" ? 2 : 3,
          tension: animationType === "bounce" ? 80 : 40,
          useNativeDriver: true,
        }).start();
      } else if (animationType === "fade") {
        Animated.timing(scaleAnim, {
          toValue,
          duration: animationDuration,
          useNativeDriver: true,
        }).start();
      }
    });
  }, [checked, indeterminate, animationType, animationDuration]);

  if (isHidden) return null;

  const innerViewHeight = height > 16 ? height - 7 : height - 5;
  const innerViewWidth = width > 16 ? width - 7 : width - 5;

  const containerBoxStyle: StyleProp<ViewStyle> = {
    height,
    width,
    borderRadius,
    borderColor: disabled
      ? borderColor
      : checked || indeterminate
      ? checkedBackgroundColor
      : borderColor,
    borderWidth,
    backgroundColor:
      (checked || indeterminate) && type === "tick"
        ? checkedBackgroundColor
        : backgroundColor,
    opacity: disabled ? disabledOpacity : 1,
  };

  const innerBackgroundStyle: StyleProp<ViewStyle> = {
    height: innerViewHeight,
    width: innerViewWidth,
    backgroundColor: disabled ? "#A0A0A0" : checkedBackgroundColor,
    borderRadius: type === "circle" ? innerViewWidth / 2 : borderRadius - 3,
  };

  const handlePress = () => {
    if (!disabled && onValueChange) {
      onValueChange(!checked);
    }
  };

  const calculatedIconSize = iconSize || Math.min(width, height) * 0.7;

  const renderIcon = () => {
    if (!checked && !indeterminate && !uncheckedIcon) {
      return null;
    }

    // Handle indeterminate state
    if (indeterminate && indeterminateIcon) {
      return (
        <Animated.View 
          style={{ 
            transform: [{ scale: scaleAnim }],
            width: calculatedIconSize,
            height: calculatedIconSize,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {indeterminateIcon}
        </Animated.View>
      );
    }

    // Handle checked state
    if (checked && type === "tick") {
      return (
        <Animated.View 
          style={{ 
            transform: [{ scale: scaleAnim }],
            width: calculatedIconSize,
            height: calculatedIconSize,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {checkedIcon || (
            <CheckMarkIcon
              width={calculatedIconSize}
              height={calculatedIconSize}
              fill={checkmarkColor}
            />
          )}
        </Animated.View>
      );
    }

    // Handle circle and singleSelectBox types
    if ((checked || indeterminate) && (type === "circle" || type === "singleSelectBox")) {
      return (
        <Animated.View
          style={[innerBackgroundStyle, { transform: [{ scale: scaleAnim }] }]}
        />
      );
    }

    // Handle unchecked state
    if (uncheckedIcon) {
      return (
        <View
          style={{
            width: calculatedIconSize,
            height: calculatedIconSize,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {uncheckedIcon}
        </View>
      );
    }

    return null;
  };

  const renderCheckbox = () => (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      style={[containerBoxStyle, styles.checkboxBase]}
      accessibilityRole={type === "singleSelectBox" ? "radio" : "checkbox"}
      accessibilityState={{
        checked: indeterminate ? "mixed" : checked,
        disabled,
      }}
      accessibilityLabel={label}
      testID={testID}
    >
      {renderIcon()}
    </Pressable>
  );

  if (label) {
    return (
      <Pressable
        onPress={handlePress}
        disabled={disabled}
        style={[styles.labelContainer, containerStyle]}
        accessibilityRole={type === "singleSelectBox" ? "radio" : "checkbox"}
        accessibilityState={{
          checked: indeterminate ? "mixed" : checked,
          disabled,
        }}
        testID={testID}
      >
        {labelPosition === "left" && (
          <Text
            style={[
              styles.label,
              labelStyle,
              disabled && { opacity: disabledOpacity },
            ]}
          >
            {label}
          </Text>
        )}
        <View style={[containerBoxStyle, styles.checkboxBase]}>
          {renderIcon()}
        </View>
        {labelPosition === "right" && (
          <Text
            style={[
              styles.label,
              labelStyle,
              disabled && { opacity: disabledOpacity },
            ]}
          >
            {label}
          </Text>
        )}
      </Pressable>
    );
  }

  return renderCheckbox();
};

const styles = StyleSheet.create({
  checkboxBase: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  labelContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  label: {
    fontSize: 14,
    color: "#333333",
  },
});

export default WWCheckBox;


// usage 
// // Basic with default icon
// <WWCheckBox
//   checked={checked}
//   onValueChange={setChecked}
// />

// // With custom icon - icon will inherit size from container
// <WWCheckBox
//   checked={checked}
//   onValueChange={setChecked}
//   checkedIcon={<CustomIcon fill="#FFFFFF" />}
// />

// // Custom icon size
// <WWCheckBox
//   checked={checked}
//   onValueChange={setChecked}
//   iconSize={20}
//   width={32}
//   height={32}
//   checkedIcon={<CustomIcon />}
// />