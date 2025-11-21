import React from 'react';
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
import CardTriangle from '../../../assets/iconsComponents/CardTriangle';
import { FontFamily } from '../../../assets/fonts';
import { FontSize } from '../../../constants';

type CardVariant = 'blue' | 'orange' | 'white' | 'grey' | 'green';
type ButtonVariant = 'white' | 'orange';

interface GradientCardProps {
    title?: string;
    playingPosition?: string;
    originalPosition?: string;
    showNumber?: boolean;
    number?: number;
    variant?: CardVariant;
    showKebabIcon: boolean;
    onKebabPress?: () => void;
    showButton?: boolean;
    buttonText?: string;
    buttonColor?: string;
    onButtonPress?: () => void;
    buttonVariant?: ButtonVariant;
}

const GRADIENTS: Record<CardVariant, string[]> = {
    blue: ['#233ACC', '#586EF6'],
    orange: ['#FF6B35', '#FF8F5C'],
    white: ['#FFFFFF', '#F5F5F5'],
    grey: ['#F0F0F0', '#F0F0F0'],
    green: ['#10B981', '#34D399'],
};

const TEXT_COLORS: Record<CardVariant, string> = {
    blue: '#FFFFFF',
    orange: '#FFFFFF',
    white: '#1F2937',
    grey: '#1F2937',
    green: '#FFFFFF',
};

const BUTTON_STYLES = {
    white: {
        backgroundColor: '#FFFFFF',
        textColor: '#233ACC',
        borderColor: '#B7E0FF',
        borderWidth: 1,
    },
    orange: {
        backgroundColor: '#FF6B35',
        textColor: '#FFFFFF',
        borderColor: 'transparent',
        borderWidth: 0,
    },
};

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
    buttonColor,
    buttonVariant = 'white',
    onButtonPress = () => { },
}) => {
    const getInitial = (): string => title.charAt(0).toUpperCase();

    const colors = GRADIENTS[variant];
    const textColor = TEXT_COLORS[variant];

    const isLightVariant = variant === 'white' || variant === 'grey' || variant === 'orange';

    const avatarStyles = {
        backgroundColor: variant === 'white' ? '#233ACC' : '#FFFFFF',
        color: variant === 'white' ? '#FFFFFF' : '#1F2937',
    };

    const whiteVariantBorder = variant === 'white' ? {
        borderWidth: 2,
        borderColor: '#B7E0FF',
        borderRadius: 15,
    } : {};

    const buttonStyles = BUTTON_STYLES[buttonVariant];

    return (
        <LinearGradient
            colors={colors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.container}>
            <View style={styles.triangleContainer}>
                <CardTriangle height={160} width={160} />
            </View>

            <View style={[styles.content, whiteVariantBorder]}>
                {/* Left Section - Avatar */}
                <View style={styles.leftSection}>
                    <View style={[styles.avatar, { backgroundColor: avatarStyles.backgroundColor }]}>
                        <Text style={[styles.avatarText, { color: avatarStyles.color }]}>
                            {showNumber ? number : getInitial()}
                        </Text>
                    </View>
                </View>

                {/* Middle Section - Info */}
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

                {/* Right Section - Actions */}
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
                            <KebabIcon
                                height={20}
                                width={20}
                                stroke={isLightVariant ? 'black' : 'white'}
                            />
                        </Pressable>
                    )}

                    {showButton && (
                        <Pressable
                            onPress={onButtonPress}
                            style={({ pressed }) => [
                                styles.actionButton,
                                {
                                    backgroundColor: buttonColor || buttonStyles.backgroundColor,
                                    borderWidth: buttonStyles.borderWidth,
                                    borderColor: buttonStyles.borderColor,
                                },
                                pressed && styles.actionButtonPressed,
                            ]}
                            android_ripple={{
                                color: 'rgba(0, 0, 0, 0.1)',
                                borderless: false,
                            }}>
                            <Text style={[styles.buttonText, { color: buttonStyles.textColor }]}>
                                {buttonText}
                            </Text>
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
        marginVertical: 10,
    } as ViewStyle,
    triangleContainer: {
        position: 'absolute',
        right: -40,
        top: -50,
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
        alignItems: 'center',
        justifyContent: 'center',
    } as ViewStyle,
    avatarText: {
        fontSize: FontSize.Size.medium_2x,
        fontFamily: FontFamily.OSWALD.BOLD,
    } as TextStyle,
    middleSection: {
        flex: 1,
        justifyContent: 'center',
        marginRight: 12,
    } as ViewStyle,
    title: {
        fontSize: FontSize.Size.medium_2x,
        fontFamily: FontFamily.OSWALD.BOLD,
    } as TextStyle,
    subtitle: {
        fontSize: FontSize.Size.small_1x,
        fontFamily: FontFamily.INTER.MEDIUM,
        opacity: 0.9,
        marginTop: 2,
    } as TextStyle,
    rightSection: {
        flex: 1,
        flexDirection: 'column',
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
    } as TextStyle,
});

export default GradientCard;