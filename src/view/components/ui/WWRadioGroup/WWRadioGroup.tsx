import React, { useEffect, useRef } from "react";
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

interface RadioOption {
    label: string;
    value: string;
}

interface WWRadioGroupProps {
    options: RadioOption[];
    selectedValue?: string;
    onValueChange: (value: string) => void;
    size?: number;
    selectedColor?: string;
    borderColor?: string;
    borderWidth?: number;
    unselectedColor?: string;
    innerCircleScale?: number;
    disabled?: boolean;
    labelStyle?: StyleProp<TextStyle>;
    containerStyle?: StyleProp<ViewStyle>;
    spacing?: number;
    disabledOpacity?: number;
}

const WWRadioGroup: React.FC<WWRadioGroupProps> = ({
    options,
    selectedValue,
    onValueChange,
    size = 20,
    selectedColor = "#2563EB",
    borderColor = "#D1D5DB",
    borderWidth = 2,
    unselectedColor = "#FFFFFF",
    innerCircleScale = 0.5,
    disabled = false,
    labelStyle,
    containerStyle,
    spacing = 24,
    disabledOpacity = 0.5,
}) => {
    const RadioButton = ({ option }: { option: RadioOption }) => {
        const scaleAnim = useRef(new Animated.Value(0)).current;
        const checked = selectedValue === option.value;

        useEffect(() => {
            Animated.spring(scaleAnim, {
                toValue: checked ? 1 : 0,
                friction: 4,
                tension: 40,
                useNativeDriver: true,
            }).start();
        }, [checked]);

        const handlePress = () => {
            if (!disabled) {
                onValueChange(option.value);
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

        return (
            <Pressable
                onPress={handlePress}
                disabled={disabled}
                style={styles.radioContainer}
                accessibilityRole="radio"
                accessibilityState={{ checked, disabled }}
                accessibilityLabel={option.label}
            >
                <View style={[outerCircleStyle, styles.radioBase]}>
                    {checked && (
                        <Animated.View
                            style={[
                                innerCircleStyle,
                                { transform: [{ scale: scaleAnim }] },
                            ]}
                        />
                    )}
                </View>
                <Text
                    style={[
                        styles.label,
                        labelStyle,
                        disabled && { opacity: disabledOpacity },
                    ]}
                >
                    {option.label}
                </Text>
            </Pressable>
        );
    };

    return (
        <View style={[styles.container, { gap: spacing }, containerStyle]}>
            {options.map((option) => (
                <RadioButton key={option.value} option={option} />
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
    },
    radioContainer: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        borderColor: "#EAEAEA",
        padding:16,
        borderRadius:13,
        borderWidth: 1,
        flex: 1
    },
    radioBase: {
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
    },
    label: {
        fontSize: 14,
        color: "#1F2937",
        fontWeight: "400",
    },
});

export default WWRadioGroup;
