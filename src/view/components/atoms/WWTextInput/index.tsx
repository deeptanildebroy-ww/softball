import React, { useEffect, useRef, useState } from "react";
import {
  StyleSheet,
  TextInput,
  StyleProp,
  ViewStyle,
  TextInputProps as RNTextInputProps,
  Animated,
  Easing,
  Keyboard,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { WWView } from "../WWView";
import { WWText } from "../WWText";
import { WWAnimatedView } from "../WWAnimatedView";
import { ColorName, useColor } from "../../../../model";
import { useFontSize } from "../../../../hooks";
import { FontSize } from "../../../../constants";
import { FontFamily } from "../../../../assets/fonts";

export type InputFieldProps = RNTextInputProps & {
  label?: string;
  required?: boolean;
  error?: string;
  isPassword?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<ViewStyle>;
};

export const WWTextInput: React.FC<InputFieldProps> = ({
  label,
  value = "",
  error,
  required,
  style,
  onChangeText,
  isPassword,
  leftIcon,
  rightIcon,
  placeholder,
  inputStyle,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const borderAnim = useRef(new Animated.Value(0)).current;

  // Call all hooks at the top level - BEFORE any conditional rendering
  const color = useColor();
  const labelFontSize = useFontSize(FontSize.Size.small_4x);
  const inputFontSize = useFontSize(FontSize.Size.small_3x);
  const errorFontSize = useFontSize(FontSize.Size.small_2x);
  const styles = getStyles();

  useEffect(() => {
    Animated.timing(borderAnim, {
      toValue: error ? 2 : isFocused ? 1 : 0,
      duration: 200,
      easing: Easing.out(Easing.ease),
      useNativeDriver: false,
    }).start();
  }, [isFocused, error]);

  const animatedBorderStyle = {
    borderColor: borderAnim.interpolate({
      inputRange: [0, 1, 2],
      outputRange: ["#e0e0e0", "#3850E4", "#ff4444"],
    }),
    borderWidth: borderAnim.interpolate({
      inputRange: [0, 1, 2],
      outputRange: [1, 2, 2],
    }),
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={[styles.container, style]}>
        {/* Label */}
        {label && (
          <WWView style={styles.labelContainer}>
            <WWText
              style={[
                styles.label,
                {
                  color: color?.[ColorName.black] ?? "#999",
                  fontSize: labelFontSize
                }
              ]}
            >
              {label}
              {required && (
                <WWText
                  style={[
                    styles.required,
                    {
                      color: color?.[ColorName.red] ?? "#E90000",
                      fontSize: labelFontSize
                    }
                  ]}
                >
                  *
                </WWText>
              )}
            </WWText>
          </WWView>
        )}

        {/* Input field */}
        <Animated.View style={[styles.inputContainer, animatedBorderStyle, styles.flexRow, inputStyle]}>
          {leftIcon && <WWView style={styles.leftIconWrapper}>{leftIcon}</WWView>}

          <TextInput
            value={value}
            onChangeText={onChangeText}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            secureTextEntry={isPassword}
            placeholder={placeholder}
            placeholderTextColor={color?.[ColorName.grey3] ?? "#999"}
            style={[styles.input, { fontSize: inputFontSize }]}
            {...props}
          />

          {rightIcon && <WWView style={styles.rightIconWrapper}>{rightIcon}</WWView>}
        </Animated.View>

        {/* Error */}
        {error && (
          <WWAnimatedView>
            <WWText
              style={[
                styles.errorText,
                {
                  color: color?.[ColorName.red] ?? "#E90000",
                  fontSize: errorFontSize
                }
              ]}
            >
              {error}
            </WWText>
          </WWAnimatedView>
        )}
      </View>
    </TouchableWithoutFeedback>
  );
};

const getStyles = () =>
  StyleSheet.create({
    container: {
      width: "100%",
      marginVertical: 8,
    },
    labelContainer: {
      marginBottom: 8,
    },
    label: {
      fontFamily: FontFamily.UrbanistSemiBold,
      lineHeight: 20,
    },
    required: {
      fontFamily: FontFamily.UrbanistSemiBold,
    },
    inputContainer: {
      borderRadius: 8,
      paddingHorizontal: 20,
      paddingVertical: 2,
      // backgroundColor: "#fafafa",
      minHeight: 50,

    },
    input: {
      flex: 1,
      minWidth: 0,
      fontFamily: FontFamily.UrbanistRegular,
      color: "#333",
      paddingVertical: 15, //changed from 12-15 as per project need
      paddingHorizontal: 0,

    },
    leftIconWrapper: {
      marginRight: 12,
      alignItems: "center",
      justifyContent: "center",
    },
    rightIconWrapper: {
      marginLeft: 12,
      alignItems: "center",
      justifyContent: "center",
    },
    errorText: {
      fontFamily: FontFamily.UrbanistRegular,
      marginTop: 4,
      marginLeft: 4,
    },
    flexRow: {
      flexDirection: "row",
      alignItems: "center",
    },
  });
