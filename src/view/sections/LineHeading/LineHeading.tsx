import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { FontFamily } from '../../../assets/fonts';
import { FontSize } from '../../../constants';

interface LineHeadingProps {
    title: string;
    subtitle?: string;
    titleColor?: string;
    subtitleColor?: string;
    lineStartColor?: string;
    lineEndColor?: string;
}

const LineHeading: React.FC<LineHeadingProps> = ({
    title,
    subtitle,
    titleColor = '#233ACC',
    subtitleColor = '#6B7280',
    lineStartColor = '#233ACC',
    lineEndColor = '#FFFFFF',
}) => {
    const hasSubtitle = Boolean(subtitle);

    return (
        <View style={styles.container}>
            {/* Title */}
            {/* <Text style={[styles.title, { color: titleColor }]}>{title}</Text> */}

            {/* Subtitle with Lines */}

            <View style={styles.subtitleContainer}>
                {/* Left Gradient Line */}
                <LinearGradient
                    colors={[lineEndColor, lineStartColor]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.line}
                />

                {/* Subtitle Text */}
                <View style={{ flexDirection: "column", justifyContent: "center", backgroundColor: "", marginHorizontal: 10 }}>

                    <Text style={[styles.title, { color: titleColor }]}>{title}</Text>

                    {hasSubtitle && <Text style={[styles.subtitle, { color: subtitleColor }]}>
                        {subtitle}
                    </Text>}
                </View>

                {/* Right Gradient Line */}
                <LinearGradient
                    colors={[lineStartColor, lineEndColor]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.line}
                />
            </View>

        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 20,
        justifyContent: "center",
    } as ViewStyle,
    title: {
        fontSize: FontSize.Size.large_2x,
        fontFamily: FontFamily.OSWALD.BOLD,
        // fontStyle: 'italic',
        textAlign: 'center',
        // marginBottom: 8,
    } as TextStyle,
    subtitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
    } as ViewStyle,
    line: {
        marginTop: 10,

        flex: 1,
        height: 1.5,
    } as ViewStyle,
    subtitle: {
        fontSize: FontSize.Size.small_2x,
        fontFamily: FontFamily.INTER.REGULAR,
        // fontStyle: 'italic',
        marginHorizontal: 12,
        textAlign: 'center',
    } as TextStyle,
    linesOnlyContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        width: '60%'
    } as ViewStyle,
    lineCentered: {
        flex: 1,
        height: 1.5,
    } as ViewStyle,
    lineSpacer: {
        width: 20,
    } as ViewStyle,
});

export default LineHeading;