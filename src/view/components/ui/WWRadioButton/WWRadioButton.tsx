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

interface WWRadioButtonProps {
  checked?: boolean;
  size?: number;
  borderColor?: string;
  borderWidth?: number;
  selectedColor?: string;
  unselectedColor?: string;
  innerCircleScale?: number;
  onValueChange?: (value: boolean) => void;
  disabled?: boolean;
  label?: string;
  labelPosition?: "left" | "right";
  labelStyle?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  animationType?: "none" | "fade" | "scale" | "bounce";
  animationDuration?: number;
  testID?: string;
  disabledOpacity?: number;
}

const WWRadioButton: React.FC<WWRadioButtonProps> = ({
  checked = false,
  size = 24,
  borderColor = "#D1D5DB",
  borderWidth = 2,
  selectedColor = "#2563EB",
  unselectedColor = "#FFFFFF",
  innerCircleScale = 0.5,
  onValueChange,
  disabled = false,
  label,
  labelPosition = "right",
  labelStyle,
  containerStyle,
  animationType = "scale",
  animationDuration = 200,
  testID,
  disabledOpacity = 0.5,
}) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    scaleAnim.setValue(0);
    const toValue = checked ? 1 : 0;

    if (animationType === "none") {
      scaleAnim.setValue(toValue);
      return;
    }

    requestAnimationFrame(() => {
      if (animationType === "scale" || animationType === "bounce") {
        Animated.spring(scaleAnim, {
          toValue,
          friction: animationType === "bounce" ? 3 : 4,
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
  }, [checked, animationType, animationDuration]);

  const handlePress = () => {
    if (!disabled && onValueChange) {
      onValueChange(!checked);
    }
  };

  const outerCircleStyle: StyleProp<ViewStyle> = {
    height: size,
    width: size,
    borderRadius: size / 2,
    borderColor: checked ? selectedColor : borderColor,
    borderWidth,
    backgroundColor: unselectedColor,
    opacity: disabled ? disabledOpacity : 1,
  };

  const innerCircleSize = size * innerCircleScale;
  const innerCircleStyle: StyleProp<ViewStyle> = {
    height: innerCircleSize,
    width: innerCircleSize,
    backgroundColor: disabled ? "#A0A0A0" : selectedColor,
    borderRadius: innerCircleSize / 2,
  };

  const renderRadioButton = () => (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      style={[outerCircleStyle, styles.radioBase]}
      accessibilityRole="radio"
      accessibilityState={{
        checked,
        disabled,
      }}
      accessibilityLabel={label}
      testID={testID}
    >
      {checked && (
        <Animated.View
          style={[
            innerCircleStyle,
            {
              transform: [{ scale: scaleAnim }],
            },
          ]}
        />
      )}
    </Pressable>
  );

  if (label) {
    return (
      <Pressable
        onPress={handlePress}
        disabled={disabled}
        style={[styles.labelContainer, containerStyle]}
        accessibilityRole="radio"
        accessibilityState={{
          checked,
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
        <View style={[outerCircleStyle, styles.radioBase]}>
          {checked && (
            <Animated.View
              style={[
                innerCircleStyle,
                {
                  transform: [{ scale: scaleAnim }],
                },
              ]}
            />
          )}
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

  return renderRadioButton();
};

const styles = StyleSheet.create({
  radioBase: {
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

export default WWRadioButton;
