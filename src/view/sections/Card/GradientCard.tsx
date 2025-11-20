import React, { act } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Pressable,
    ViewStyle,
    TextStyle,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { KebabIcon } from '../../../assets/iconsComponents';
import { WWLinearGradient } from '../../components';
import { Line } from 'react-native-svg';
import { FontFamily } from '../../../assets/fonts';
import { FontSize } from '../../../constants';
import CardTriangle from '../../../assets/iconsComponents/CardTriangle';

interface GradientCardProps {
    title?: string;
    playingPosition?: string;
    originalPosition?: string;
    showNumber?: boolean;
    number?: number;
    variant?: 'blue' | 'orange' | 'white' | 'grey' | 'green';
    showKebabIcon: boolean;
    onKebabPress?: () => void;
    showButton?: boolean;
    buttonText?: string;
    buttonColor?: string;
    onButtonPress?: () => void;
    buttonVariant?: 'white' | 'orange';
}

const GradientCard: React.FC<GradientCardProps> = ({
    title = 'Casey Weiss',
    playingPosition = 'DP',
    originalPosition = 'DP',
    showNumber = true,
    number = 7,
    variant = 'blue',
    showKebabIcon = true,
    onKebabPress = () => { },
    showButton = false,
    buttonText = 'Action',
    buttonColor = '#FFFFFF',
    buttonVariant = 'white',
    onButtonPress = () => { },
}) => {
    const gradients: Record<string, string[]> = {
        blue: ['#233ACC', '#586EF6'],
        orange: ['#FF6B35', '#FF8F5C'],
        white: ['#FFFFFF', '#F5F5F5'],
        grey: ['#F0F0F0', '#F0F0F0'],
        green: ['#10B981', '#34D399'],
    };

    const textColors: Record<string, string> = {
        blue: '#FFFFFF',
        orange: '#FFFFFF',
        white: '#1F2937',
        grey: '#1F2937',
        green: '#FFFFFF',
    };

    const getInitial = (): string => {
        return title.charAt(0).toUpperCase();
    };

    const colors = gradients[variant] || gradients.blue;
    const textColor = textColors[variant] || textColors.blue;

    const avatarBackgroundColor = variant === "white" ? "#233ACC" : "#FFFFFF";
    const avatarTextColor = variant === "white" ? "#FFFFFF" : "#1F2937";
    const whiteVariantStyle = () => {
        if (variant === "white") {
            return {
                borderWidth: 2,
                borderColor: "#B7E0FF",
                borderRadius: 15,
            }
        }
        return {}
    }
    const actionButtonColor = buttonVariant === "white" ? "#ffff" : "#FF6B35";
    const actionButtonTextColor = buttonVariant === "white" ? "#233ACC" : "#ffff";

    return (
        <LinearGradient
            colors={colors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.container}>
            <View style={{
                position: "absolute",
                right: -40,
                top: -50,
                // bottom:5,
            }}>

                <CardTriangle height={160} width={160} />
            </View>
            <View style={[styles.content, whiteVariantStyle()]}>
                {/* Left Section - Avatar/Number */}
                <View style={[styles.leftSection]}>
                    <View style={[styles.avatar, { backgroundColor: avatarBackgroundColor }]}>
                        <Text style={[styles.avatarText, { color: avatarTextColor }]}>
                            {showNumber ? number : getInitial()}
                        </Text>
                    </View>
                </View>

                {/* Middle Section - Player Info */}
                <View style={styles.middleSection}>
                    <Text style={[styles.title, { color: textColor }]} numberOfLines={1}>
                        {title}
                    </Text>
                    <Text style={[styles.subtitle, { color: textColor }]}>
                        {playingPosition}
                    </Text>
                    <Text style={[styles.subtitle, { color: textColor }]}>
                        {originalPosition}
                    </Text>
                </View>

                {/* Right Section - Kebab & Button */}
                <View style={styles.rightSection}>
                    {showKebabIcon && (
                        <Pressable
                            onPress={onKebabPress}
                            style={({ pressed }) => [
                                styles.kebabButton,
                                pressed && styles.kebabButtonPressed,
                            ]}
                            android_ripple={{
                                color: 'rgba(255, 255, 255, 0.2)',
                                borderless: true,
                            }}>

                            <KebabIcon height={20} width={20}
                                stroke={variant === "orange" || variant === "grey" || variant === "white" ? "black" : "white"}

                            />
                        </Pressable>
                    )}

                    {showButton && (
                        <Pressable
                            onPress={onButtonPress}
                            style={({ pressed }) => [
                                styles.actionButton,
                                {
                                    borderWidth: buttonVariant === "white" ? 1 : 0,
                                    borderColor: "#B7E0FF"
                                },
                                { backgroundColor: actionButtonColor|| buttonColor },
                                pressed && styles.actionButtonPressed,
                            ]}
                            android_ripple={{
                                color: 'rgba(0, 0, 0, 0.1)',
                                borderless: false,
                            }}>
                            <Text style={[styles.buttonText,{color:actionButtonTextColor}]}>{buttonText}</Text>
                        </Pressable>
                    )}
                </View>
            </View>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        borderRadius: 15,
        overflow: 'hidden',
        marginVertical:10,
    } as ViewStyle,
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 15,
        paddingHorizontal: 15,
    } as ViewStyle,
    leftSection: {
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    } as ViewStyle,
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 40,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',

    } as ViewStyle,
    avatarText: {
        fontSize: FontSize.Size.medium_2x,
        fontFamily: FontFamily.OSWALD.BOLD,
        // fontWeight: 'bold',
        color: '#1F2937',
    } as TextStyle,
    middleSection: {
        flex: 1,
        justifyContent: 'center',
        marginRight: 12,
    } as ViewStyle,
    title: {
        fontSize: FontSize.Size.medium_2x,
        fontFamily: FontFamily.OSWALD.BOLD,
        // fontWeight: 'bold',
        // marginBottom: 4,
    } as TextStyle,
    subtitle: {
        fontSize: FontSize.Size.small_1x,
        fontFamily: FontFamily.INTER.MEDIUM,
        opacity: 0.9,
        marginTop: 2,
    } as TextStyle,
    rightSection: {
        // backgroundColor:"red",
        flex: 1,

        flexDirection: 'column',
        // justifyContent: 'center',
        alignItems: 'flex-end',
        gap: 12,
    } as ViewStyle,
    kebabButton: {
        padding: 8,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    } as ViewStyle,
    kebabButtonPressed: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
    } as ViewStyle,
    kebabIcon: {
        alignItems: 'center',
        justifyContent: 'center',
    } as ViewStyle,
    dot: {
        width: 5,
        height: 5,
        borderRadius: 2.5,
        marginVertical: 2,
    } as ViewStyle,
    actionButton: {
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 80,
    } as ViewStyle,
    actionButtonPressed: {
        opacity: 0.8,
    } as ViewStyle,
    buttonText: {
        fontSize: FontSize.Size.small_1x,
        fontFamily: FontFamily.INTER.BOLD,
        color: '#1F2937',
    } as TextStyle,
});

export default GradientCard;