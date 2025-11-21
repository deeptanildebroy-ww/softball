import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { IconComponent } from "../../../assets";
import { WWText } from "../../components";
import { ColorName, useColor } from "../../../model";
import { FontSize } from "../../../constants";


interface Props {
    title: string;
    onClose?: () => void;
}

export default function BottomSheetHeader({ title, onClose }: Props) {
    const color = useColor();
    return (
        <View style={styles.container}>
            <WWText color={color?.[ColorName.white]} size={FontSize.Size.medium_1x} >
                {title}
            </WWText>

            {onClose && (
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                    <IconComponent.CrossIcon stroke={"white"} />
                </TouchableOpacity>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
        backgroundColor: "#2F66F6",
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        position: "relative",
    },
    text: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "600",
    },
    closeBtn: {
        padding: 5,
        backgroundColor: "#FFFFFF1A",
        width: 25,
        height: 25,
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 100
    },
});
