import React from 'react';
import { WWAnimatedView, WWPressable, WWText, WWView } from '../../components';
import { BluecardsvgIcon, BlueRightArrow, SettingsBgsvg } from '../../../assets/iconsComponents';
import { ColorName, useColor } from '../../../model';
import { FontSize } from '../../../constants';
import { Fonts } from '../../../assets';
import { StyleSheet } from 'react-native';


interface SettingsCardProps {
    text: string;
    RightIcon?: React.FC<any>;
    onPress?: () => void;
}

const SettingsCard: React.FC<SettingsCardProps> = ({
    text,
    RightIcon = BlueRightArrow,
    onPress,
}) => {
    const color = useColor();
    return (
        <WWPressable
            onPress={onPress}
            activeOpacity={1}
            style={styles.container}
        >
            <WWAnimatedView style={styles.card}>
                <WWView style={styles.svgContainer}>
                    <SettingsBgsvg />
                </WWView>
                <WWText color={color?.[ColorName.primaryIndigo100]} style={styles.text}>{text}</WWText>
                <RightIcon />
            </WWAnimatedView>
        </WWPressable>
    );
};


const styles = StyleSheet.create({
    container: {
        marginVertical: 10,
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: "#B7E0FF",
        backgroundColor: 'white',
        elevation: 1,
        overflow: 'hidden',
    },
    svgContainer: {
        position: 'absolute',
        right: -50,
        top: -50,
        bottom: 0,
        opacity: 0.5,
        justifyContent: 'center',
    },
    text: {
        fontSize: FontSize.Size.medium_1x,
        fontFamily: Fonts.FontFamily.OSWALD.BOLD,
    },
});

export default SettingsCard;
