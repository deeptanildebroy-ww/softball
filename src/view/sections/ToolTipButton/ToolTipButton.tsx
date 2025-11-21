import React from 'react';
import {
    View,
    Text,
    Pressable,
    StyleSheet,
    ViewStyle,
    TextStyle,
} from 'react-native';
import { FontFamily } from '../../../assets/fonts';

export type ToolTipButtonType = 'grey' | 'blue';

export interface ToolTipButtonProps {
    label: string;
    type?: ToolTipButtonType;
    onPress?: () => void;
    containerStyle?: ViewStyle;
    textStyle?: TextStyle;
}

 const ToolTipButton: React.FC<ToolTipButtonProps> = ({
    label,
    type = 'grey',
    onPress,
    containerStyle,
    textStyle,
}) => {
    const isBlue = type === 'blue';

    return (
        <Pressable
            onPress={onPress}
            style={[
                styles.container,
                isBlue ? styles.blueContainer : styles.greyContainer,
                containerStyle,
            ]}
        >
            <Text
                style={[
                    styles.label,
                    isBlue ? styles.blueText : styles.greyText,
                    textStyle,
                ]}
            >
                {label}
            </Text>

            {/* Right-side pointer for blue type */}
            {isBlue && <View style={styles.pointer} />}
        </Pressable>
    );
};

const styles = StyleSheet.create({
    container: {
        minHeight: 44,
        paddingHorizontal: 20,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'flex-start',
    },

    greyContainer: {
        backgroundColor: '#F3F5FB',
    },

    blueContainer: {
        backgroundColor: '#0C63E7',
    },

    label: {
        fontSize: 14,
        // fontWeight: '700',
        fontFamily: FontFamily.OSWALD.BOLD,
        letterSpacing: 1.2,
    },

    greyText: {
        color: '#0C49B0',
    },

    blueText: {
        color: '#FFFFFF',
    },

    pointer: {
        position: 'absolute',
        right: -10,
        width: 0,
        height: 0,
        borderTopWidth: 10,
        borderBottomWidth: 10,
        borderLeftWidth: 12,
        borderTopColor: 'transparent',
        borderBottomColor: 'transparent',
        borderLeftColor: '#0C63E7', // same as blue background
    },
});

export default ToolTipButton;