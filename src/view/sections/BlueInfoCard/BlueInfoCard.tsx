import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { FontFamily } from '../../../assets/fonts';
import { CardTriangle } from '../../../assets/iconsComponents';
import { WWBlankSpace, WWView } from '../../components';
import CardTriangleBlue from '../../../assets/iconsComponents/CardTriangleBlue';
import { hp } from '../../../controller';

export interface BlueInfoCardProps {
    onPress?: () => void;
    heading?: string;
    bulletPoints?: string[]; // optional
    containerStyle?: ViewStyle;
}

export const BlueInfoCard: React.FC<BlueInfoCardProps> = ({
    onPress,
    heading,
    bulletPoints = [],
    containerStyle,
}) => {
    return (
        <View onTouchEnd={onPress} style={[styles.container,
            containerStyle]}>
            <WWView style={{
                position: "absolute",
                top: -60,
                // left: 0,
                opacity: 0.2,
                right: -90,
                transform: [{ rotate: '10deg' }],
                // alignItems: "center",
            }}>

                <CardTriangleBlue height={300} width={300} />
            </WWView>
            {heading ? <Text style={styles.heading}>{heading}</Text> : null}

            {bulletPoints.length > 0 && (
                <WWBlankSpace height={hp(1)} />
            )}
            {bulletPoints.length > 0 &&
                bulletPoints.map((item, index) => (
                    <View key={index} style={styles.bulletRow}>
                        <View style={styles.bulletDot} />
                        <Text style={styles.bulletText}>{item}</Text>
                    </View>
                ))}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        backgroundColor: 'rgba(183, 224, 255, 0.3)', // Light blue background
        borderRadius: 16,
        paddingHorizontal: 15,
        paddingVertical: 10,
        position: "relative",
        overflow: "hidden",
        borderWidth: 1,
        borderColor: "#B7E0FF",
    },
    heading: {
        fontSize: 15,
        // fontWeight: '700',
        fontFamily: FontFamily.OSWALD.BOLD,
        color: '#1A4CA3', // Deep blue heading
        // marginBottom: 14,
    },
    bulletRow: {
        // marginTop:10,
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 10,
        justifyContent: "center",
    },
    bulletDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#1A4CA3',
        marginTop: 6,
        marginRight: 10,
    },
    bulletText: {
        flex: 1,
        fontSize: 14,
        color: '#7F7F7F',
        lineHeight: 22,
        fontFamily: FontFamily.INTER.REGULAR,
    },
});
