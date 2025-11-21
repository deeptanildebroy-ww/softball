import React from "react";
import { View, TouchableOpacity, StyleSheet, ViewStyle, TextStyle } from "react-native";
import { IconComponent } from "../../../assets";
import { WWText } from "../../components";
import { ColorName, useColor } from "../../../model";
import { FontSize } from "../../../constants";

type HeaderType = 'modal' | 'bottomSheet';

interface Props {
    title: string;
    type?: HeaderType;
    onClose?: () => void;
    backgroundColor?: string;
    textColor?: string;
    showCloseButton?: boolean;
    centerText?: boolean;
    containerStyle?: ViewStyle;
}

export default function ModalHeader({
    title,
    type = 'bottomSheet',
    onClose,
    backgroundColor = "#2F66F6",
    textColor,
    showCloseButton,
    centerText,
    containerStyle,
}: Props) {
    const color = useColor();
    const defaultTextColor = textColor || color?.[ColorName.white];

    // Auto-configure based on type
    const shouldShowCloseButton = showCloseButton !== undefined
        ? showCloseButton
        : type === 'modal';

    const shouldCenterText = centerText !== undefined
        ? centerText
        : type === 'modal';

    return (
        <View style={[styles.container, { backgroundColor }, containerStyle]}>
            {/* Empty space for alignment when centered */}
            {shouldCenterText && shouldShowCloseButton && <View style={styles.placeholder} />}

            <WWText
                color={defaultTextColor}
                size={FontSize.Size.medium_1x}
                style={shouldCenterText && styles.centeredText}
            >
                {title}
            </WWText>

            {shouldShowCloseButton && onClose ? (
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                    <IconComponent.CrossIcon stroke={"white"} />
                </TouchableOpacity>
            ) : (
                shouldCenterText && <View style={styles.placeholder} />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
        paddingVertical: 20,
        paddingHorizontal: 16,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        position: "relative",
    },
    centeredText: {
        flex: 1,
        textAlign: "center",
    } as TextStyle,
    placeholder: {
        width: 25,
    },
    closeBtn: {
        padding: 5,
        backgroundColor: "#FFFFFF1A",
        width: 25,
        height: 25,
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 100,
    },
});
