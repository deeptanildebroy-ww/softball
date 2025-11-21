import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { FontFamily } from '../../../assets/fonts';
import { FontSize } from '../../../constants';
import { WWText, WWView } from '../../components';
import { useStylesheet } from '../../../controller';
import { lineHeadingStyles } from './Style';

interface LineHeadingProps {
    title: string;
    subtitle?: string;
    titleColor?: string;
    subtitleColor?: string;
    lineStartColor?: string;
    lineEndColor?: string;
    fontSize?: number;
}

const LineHeading: React.FC<LineHeadingProps> = ({
    title,
    subtitle,
    titleColor = '#233ACC',
    subtitleColor = '#6B7280',
    lineStartColor = '#233ACC',
    lineEndColor = '#FFFFFF',
    fontSize = FontSize.Size.medium_3x,
}) => {
    const hasSubtitle = Boolean(subtitle);
    const styles = useStylesheet(lineHeadingStyles)

    return (
        <WWView style={styles.container}>
            {/* Title */}
            {/* <Text style={[styles.title, { color: titleColor }]}>{title}</Text> */}

            {/* Subtitle with Lines */}

            <WWView style={styles.subtitleContainer}>
                {/* Left Gradient Line */}
                <LinearGradient
                    colors={[lineEndColor, lineStartColor]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.line}
                />

                {/* Subtitle Text */}
                <WWView style={{ flexDirection: "column", justifyContent: "center", backgroundColor: "", marginHorizontal: 10 }}>

                    <WWText style={[styles.title, { color: titleColor, fontSize }]}>{title}</WWText>

                    {hasSubtitle && <WWText style={[styles.subtitle, { color: subtitleColor }]}>
                        {subtitle}
                    </WWText>}
                </WWView>

                {/* Right Gradient Line */}
                <LinearGradient
                    colors={[lineStartColor, lineEndColor]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.line}
                />
            </WWView>

        </WWView>
    );
};


export default LineHeading;