import React from "react";
import { ActivityIndicator, StyleSheet, ViewStyle } from "react-native";

interface WWActivityIndicatorProps {
    size?: number;
    color?: string;
    style?: ViewStyle;
    [key: string]: any;
}

export const WWActivityIndicator: React.FC<WWActivityIndicatorProps> = ({
    size = 32,
    color = "#15AE99",
    style,
    ...otherProps
}) => {
    return (
        <ActivityIndicator 
            size={size}
            color={color}
            style={[styles.spinner, style]}
            {...otherProps}
        />
    );
};

const styles = StyleSheet.create({
    spinner: {
        justifyContent: "center",
        alignItems: "center",
    }
});


// usage 
{/* <WWActivityIndicator/> */}