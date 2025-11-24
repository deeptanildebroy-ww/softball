import React from "react";
import { View, TouchableOpacity, StyleSheet, ViewStyle, TextStyle } from "react-native";
import { IconComponent } from "../../../assets";
import { WWBlankSpace, WWText } from "../../components";
import { ColorName, useColor } from "../../../model";
import { FontSize } from "../../../constants";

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
        <View style={[styles.container, { backgroundColor }, containerStyle]}>
            {onClose && (
                <>
                    <TouchableOpacity onPress={onClose} style={styles.closeBtn}>

                        <IconComponent.CrossIcon stroke={"white"} />
                    </TouchableOpacity>
                    <WWBlankSpace height={10} />
                </>
            )}

            {/* Empty space for alignment when centered */}

            <WWText
                color={defaultTextColor}
                size={FontSize.Size.medium_2x}
                style={shouldCenterText && styles.centeredText}
            >
                {title}
            </WWText>


            {subHeading && <WWText
                color={defaultTextColor}
                size={FontSize.Size.small_3x}
                style={shouldCenterText && styles.centeredText}
            >
                {subHeading}
            </WWText>}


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
        flexDirection: "column",
        justifyContent: "space-between",
        // alignItems: "center",
        position: "relative",
    },
    centeredText: {
        flex: 1,
        width: "80%",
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
        position: 'absolute',
        right: 10,
        top: 10,
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 100,
    },
});
