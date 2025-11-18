import React from 'react';
import {
    Text,
    TextProps,
    TextStyle,
    StyleProp,
    StyleSheet,
} from 'react-native';
import { FontSize } from '../../../../constants';
import { Fonts } from '../../../../assets';

interface WWTextProps extends TextProps {
    size?: number;
    weight?: 'normal' | 'bold' | '500' | '600' | '700' | '800' | '900';
    color?: string;
    align?: 'left' | 'center' | 'right' | 'justify';
    style?: StyleProp<TextStyle>;
    children?: React.ReactNode;
}

export const WWText: React.FC<WWTextProps> = ({
    size = FontSize.Size.small_3x,
    weight = 'normal',
    color = '#000',
    align = 'left',
    style,
    children,
    ...props
}) => {
    return (
        <Text
            style={[
                {
                    fontSize: size,
                    fontWeight: weight,
                    color,
                    textAlign: align,
                    fontFamily: Fonts.FontFamily.OSWALD.MEDIUM, // ✅ Default font
                },
                styles.default,
                style,
            ]}
            {...props}
        >
            {children}
        </Text>
    );
};

const styles = StyleSheet.create({
    default: {
        includeFontPadding: false,
        textAlignVertical: 'center',
    },
});



// usage
{/* <WWText size={18} weight="700" color="#333" align="center">
  Welcome to WWText!
</WWText> */}