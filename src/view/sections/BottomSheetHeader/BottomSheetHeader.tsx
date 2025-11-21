import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { IconComponent } from "../../../assets";


interface Props {
    title: string;
    onClose?: () => void;
}

export default function BottomSheetHeader({ title, onClose }: Props) {
    return (
        <View style={styles.container}>
            <Text style={styles.text}>{title}</Text>

            {onClose && (
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                    <IconComponent.CrossIcon />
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
    },
    text: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "600",
    },
    closeBtn: {
        padding: 5,
    },
});
