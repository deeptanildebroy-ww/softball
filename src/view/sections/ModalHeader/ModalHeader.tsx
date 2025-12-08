import React from "react";
import { View, TouchableOpacity, StyleSheet, ViewStyle, TextStyle } from "react-native";
import { IconComponent } from "../../../assets";
import { WWBlankSpace, WWLinearGradient, WWText, WWView } from "../../components";
import { ColorName, useColor } from "../../../model";
import { FontSize } from "../../../constants";
import LinearGradient from "react-native-linear-gradient";

type HeaderType = 'modal' | 'bottomSheet';

interface Props {
    title: string;
    type?: HeaderType;
    subHeading?: string;
    onClose?: () => void;
    backgroundColor?: string;
    textColor?: string;
    centerText?: boolean;
    containerStyle?: ViewStyle;
}

export default function ModalHeader({
    title,
    type = 'bottomSheet',
    onClose,
    backgroundColor = "#2F66F6",
    textColor,
    centerText,
    subHeading,
    containerStyle,
}: Props) {
    const color = useColor();
    const defaultTextColor = textColor || color?.[ColorName.white];


    const shouldCenterText = centerText !== undefined
        ? centerText
        : type === 'modal';

    return (
        <LinearGradient
            colors={[color?.[ColorName.primaryIndigo30], color?.[ColorName.primaryIndigo70], color?.[ColorName.primaryIndigo40],]}
            style={[styles.container]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }} >
            <WWView style={{
                flexDirection: "row",
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingVertical: 20,
                paddingHorizontal: 16,
            }}>
                <WWView style={{ flex: 1 }}>
                    <WWText
                        color={defaultTextColor}
                        size={FontSize.Size.medium_2x}
                        style={shouldCenterText && styles.centeredText}
                    >
                        {title}
                    </WWText>
                </WWView>
                {onClose && (
                    <>
                        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>

                            <IconComponent.CrossIcon stroke={"white"} />
                        </TouchableOpacity>
                        <WWBlankSpace height={10} />
                    </>
                )}

                {/* Empty space for alignment when centered */}


            </WWView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
        // paddingVertical: 20,
        // paddingHorizontal: 16,
        borderTopLeftRadius: 22,
        borderTopRightRadius: 22,
        flexDirection: "column",
        justifyContent: "space-between",
        // alignItems: "center",
        position: "relative",
    },
    centeredText: {
        flex: 1,

        // textAlign: "center",
    } as TextStyle,
    placeholder: {
        width: 25,
    },
    closeBtn: {
        padding: 5,
        backgroundColor: "#FFFFFF1A",
        // backgroundColor: 'red',
        width: 25,
        height: 25,

        justifyContent: "center",
        alignItems: "center",
        borderRadius: 100,
    },
});
