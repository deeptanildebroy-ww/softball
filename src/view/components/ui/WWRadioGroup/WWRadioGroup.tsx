import React from "react";
import { View, StyleSheet, ViewStyle, TextStyle, StyleProp } from "react-native";
import WWRadioButton from "../WWRadioButton/WWRadioButton";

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
    disabled?: boolean;
    labelStyle?: StyleProp<TextStyle>;
    containerStyle?: StyleProp<ViewStyle>;
    optionContainerStyle?: StyleProp<ViewStyle>;
    direction?: "horizontal" | "vertical";
    spacing?: number;
}

const WWRadioGroup: React.FC<WWRadioGroupProps> = ({
    options,
    selectedValue,
    onValueChange,
    size = 24,
    selectedColor = "#2563EB",
    disabled = false,
    labelStyle,
    containerStyle,
    optionContainerStyle,
    direction = "horizontal",
    spacing = 16,
}) => {
    return (
        <View
            style={[
                styles.container,
                direction === "horizontal" ? styles.horizontal : styles.vertical,
                { gap: spacing },
                containerStyle,
            ]}
        >
            {options.map((option) => (
                <WWRadioButton
                    key={option.value}
                    checked={selectedValue === option.value}
                    onValueChange={() => onValueChange(option.value)}
                    label={option.label}
                    size={size}
                    selectedColor={selectedColor}
                    disabled={disabled}
                    labelStyle={labelStyle}
                    containerStyle={optionContainerStyle}
                />
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
    },
    horizontal: {
        flexDirection: "row",
        flexWrap: "wrap",
    },
    vertical: {
        flexDirection: "column",
    },
});

export default WWRadioGroup;
