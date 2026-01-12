import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Pressable,
    ViewStyle,
    TextStyle,
    Modal,
    findNodeHandle,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { KebabIcon } from '../../../assets/iconsComponents';
import { FontFamily } from '../../../assets/fonts';
import { FontSize } from '../../../constants';
import { IconComponent } from '../../../assets';
import { useColor } from '../../../model';
import { WWAnimatedView, WWView } from '../../components';
import { AnimatedView } from 'react-native-reanimated/lib/typescript/component/View';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, runOnJS } from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

type CardVariant = 'blue' | 'orange' | 'white' | 'grey' | 'green' | 'purple';
type ButtonVariant = 'white' | 'orange';

interface GradientCardProps {
    id?: string | number;
    title?: string;
    titleStyle?: TextStyle;
    playingPosition?: string;
    originalPosition?: string;
    showNumber?: boolean;
    number?: number | string;
    variant?: CardVariant;
    showKebabIcon?: boolean;
    onKebabPress?: () => void;
    showButton?: boolean;
    buttonText?: string;
    buttonColor?: string;
    onButtonPress?: (id?: string | number) => void;
    buttonVariant?: ButtonVariant;
    onEdit?: (id?: string | number) => void;
    onDelete?: (id?: string | number) => void;
    showAvatar?: boolean;
    onLabelClick?: () => void;
    isActive?: boolean;
    notAllowedDelete?: boolean;
    isTwoButtonEnabled?: boolean;
    OnClickUponChangeButton?: (id?: string | number) => void;
    playerRole?: string;
    onPlayRolePress?: () => void;
    playerUnavailable?: boolean;
    IsChangeIconRequired?: boolean;
    isEditAllowed?: boolean;
    gradientColors?: string[];
    buttonLabelColor?: string;
    jiggle?: boolean;
}

const GRADIENTS: Record<CardVariant, string[]> = {
    blue: ['#233ACC', '#586EF6'],
    orange: ['#FF6B35', '#FF8F5C'],
    white: ['#F0F0F0', '#F0F0F0'],
    grey: ['#F0F0F0', '#F0F0F0'],
    green: ['#10B981', '#34D399'],
    purple: ['#8B5CF6', '#A78BFA'],
};

const TEXT_COLORS: Record<CardVariant, string> = {
    blue: '#FFFFFF',
    orange: '#FFFFFF',
    white: '#7F7F7F',
    grey: '#7F7F7F',
    green: '#FFFFFF',
    purple: '#FFFFFF',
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
    id,
    title = 'Casey Weiss',
    titleStyle,
    playingPosition = '',
    originalPosition = '',
    showNumber = true,
    number,
    variant = 'blue',
    showKebabIcon = true,
    onKebabPress,
    showButton = false,
    buttonText = 'Action',
    buttonColor,
    buttonVariant = 'white',
    onButtonPress,
    onEdit,
    onDelete,
    showAvatar = true,
    onLabelClick,
    isActive = false,
    notAllowedDelete = false,
    isTwoButtonEnabled = false,
    OnClickUponChangeButton,
    playerRole,
    onPlayRolePress,
    playerUnavailable = false,
    IsChangeIconRequired = false,
    isEditAllowed = true,
    gradientColors,
    buttonLabelColor,
    jiggle = false
}) => {
    const [localVerient, setLocalVerient] = useState(variant);
    

    const scale = useSharedValue(1);
    const rotation = useSharedValue(0);

    // Continuous jiggle animation when enabled
    useEffect(() => {
        if (jiggle) {
            const jiggleAnimation = () => {
                rotation.value = withSpring(
                    Math.random() * 10 - 5, // Random rotation between -5 and 5 degrees
                    { damping: 2, stiffness: 100 }
                );
                scale.value = withSpring(
                    1.05 + Math.random() * 0.05, // Random scale between 1.05 and 1.1
                    { damping: 2, stiffness: 100 }
                );
            };

            const interval = setInterval(jiggleAnimation, 800);
            return () => clearInterval(interval);
        } else {
            // Reset to normal when jiggle is disabled
            rotation.value = withSpring(0);
            scale.value = withSpring(1);
        }
    }, [jiggle]);

    // Define tap gesture
    const tapGesture = Gesture.Tap()
        .onBegin(() => {
            // Scale down on press
            scale.value = withSpring(1.25, {
                damping: 10,
                stiffness: 100,
            });
        })
        .onFinalize(() => {
            // Bounce back with overshoot
            scale.value = withSpring(jiggle ? 1.05 : 1, {
                damping: 3,
                stiffness: 100,
                overshootClamping: false,
            });
        })
        // .onEnd(() => {
        //     // Call your onPress handler
        //     if (onLabelClick) {
        //         runOnJS(onLabelClick)();
        //     }
        // });

    // Animated style
    const animatedStyle = useAnimatedStyle(() => {
        return {
            transform: [{ scale: scale.value }, { rotate: `${rotation.value}deg` }],
        };
    });

    const [isMenuVisible, setIsMenuVisible] = useState(false);
    const [menuPosition, setMenuPosition] = useState({ top: 0, right: 0 });
    const kebabRef = useRef<View>(null);

    const getInitial = (): string => title.charAt(0).toUpperCase();
    const colorModel = useColor();

    useEffect(() => {
        setLocalVerient(variant);
    }, [variant]);

    const colors = GRADIENTS[localVerient];
    const textColor = TEXT_COLORS[localVerient];
    const isLightVariant = localVerient === 'white' || localVerient === 'grey' || localVerient === 'orange';

    const avatarStyles = {
        backgroundColor: localVerient === 'white' ? '#233ACC' : '#FFFFFF',
        color: localVerient === 'white' ? '#FFFFFF' : '#1F2937',
    };

    // Fixed border logic - now properly handles all variants
    const getContentBorderStyles = (): ViewStyle => {
        switch (localVerient) {
            case 'white':
                return {
                    borderWidth: 1,
                    borderColor: '#B7E0FF',
                    borderRadius: 15,
                };
            case 'grey':
                return {
                    borderWidth: 1,
                    borderColor: '#d4d0d0ff',
                    borderRadius: 15,
                };
            case 'blue':
            case 'orange':
            case 'green':
            default:
                return {
                    borderWidth: 0,
                    borderColor: 'transparent',
                };
        }
    };

    const contentBorderStyles = getContentBorderStyles();

    const buttonStyles = BUTTON_STYLES[buttonVariant];

    const handleKebabPress = useCallback(() => {
        if (isActive) return;

        // Measure kebab button position before showing menu
        kebabRef.current?.measureInWindow((x, y, width, height) => {
            setMenuPosition({
                top: y + height + 5, // Position below kebab icon
                right: 15, // Adjust based on your needs
            });
            setIsMenuVisible(prev => !prev);
        });

        onKebabPress?.();
    }, [onKebabPress, isActive]);

    const handleCloseMenu = useCallback(() => {
        setIsMenuVisible(false);
    }, []);

    const handleEdit = useCallback(() => {
        if (isActive) return;
        setIsMenuVisible(false);
        onEdit?.(id);
    }, [onEdit, isActive, id]);

    const handleDelete = useCallback(() => {
        if (isActive) return;
        setIsMenuVisible(false);
        onDelete?.(id);
    }, [onDelete, isActive, id]);

    const handleButtonPress = useCallback(() => {
        if (isActive) return;
        onButtonPress?.(id);
    }, [onButtonPress, isActive, id]);

    return (
        <>
            {/* Modal with transparent backdrop for full-screen click detection */}
            <Modal
                visible={isMenuVisible}
                transparent
                animationType="none"
                onRequestClose={handleCloseMenu}
            >
                <Pressable style={styles.modalBackdrop} onPress={handleCloseMenu}>
                    {/* Dropdown Menu positioned absolutely in Modal */}
                    <View
                        style={[
                            styles.dropdownMenuInModal,
                            {
                                top: menuPosition.top,
                                right: menuPosition.right,
                            },
                        ]}
                    >
                        {IsChangeIconRequired && (
                            <Pressable
                                onPress={() => {
                                    if (isActive) return;
                                    setIsMenuVisible(false);
                                    OnClickUponChangeButton?.(id);
                                }}
                                style={({ pressed }) => [styles.menuItem]}
                            >
                                <IconComponent.ChangeIcon
                                    height={20}
                                    width={20}
                                    color={colorModel.primaryIndigo100}
                                />
                            </Pressable>
                        )}

                        {isEditAllowed && (
                            <Pressable
                                onPress={handleEdit}
                                style={({ pressed }) => [
                                    styles.menuItem,
                                    pressed && styles.menuItemPressed,
                                ]}
                            >
                                <IconComponent.EditIcon
                                    height={20}
                                    width={20}
                                    fill={colorModel.primaryIndigo100}
                                />
                            </Pressable>
                        )}

                        <View style={styles.menuDivider} />

                        {notAllowedDelete === false && (
                            <Pressable
                                onPress={handleDelete}
                                style={({ pressed }) => [
                                    styles.menuItem,
                                    pressed && styles.menuItemPressed,
                                ]}
                            >
                                <IconComponent.DeleteIcon height={20} width={20} fill={colorModel.red} />
                            </Pressable>
                        )}
                    </View>
                </Pressable>
            </Modal>

            <Pressable
                // onPress={onLabelClick}
                disabled={isActive}
                style={({ pressed }) => [
                    styles.wrapper,
                    pressed && styles.wrapperPressed,
                ]}
            >
                <LinearGradient
                    colors={colors}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={[
                        styles.container,
                        isActive && styles.activeContainer,
                    ]}
                >
                    <View style={styles.triangleContainer}>
                        {localVerient === 'white' ? (
                            <IconComponent.CardTriangleOrange height={160} width={160} />
                        ) : (
                            <IconComponent.CardTriangle height={160} width={160} />
                        )}
                    </View>

                    <View style={[styles.content, contentBorderStyles]}>
                        {/* Left Section - Avatar */}
                        {showAvatar && (
                            <GestureDetector gesture={tapGesture}>
                                <Animated.View style={[styles.leftSection, animatedStyle]} onTouchEnd={() => onLabelClick?.()}>
                                    <View
                                        style={{
                                            width: 45,
                                            height: 45,
                                            borderRadius: 40,
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                            overflow: 'hidden',
                                            backgroundColor: playerUnavailable
                                                ? '#8b8c91ff'
                                                : localVerient === 'white' || localVerient === 'grey'
                                                    ? '#233ACC'
                                                    : '#ffffff',
                                        }}
                                    >
                                        <Text
                                            style={[
                                                styles.avatarText,
                                                {
                                                    color:
                                                        localVerient === 'white' || localVerient === 'grey'
                                                            ? '#FFFFFF'
                                                            : '#3544A7',
                                                },
                                            ]}
                                        >
                                            {showNumber ? number : getInitial()}
                                        </Text>
                                    </View>
                                </Animated.View>
                            </GestureDetector>
                        )}

                        {/* Middle Section - Info */}
                        <View style={styles.middleSection}>
                            <Text
                                style={[
                                    styles.title,
                                    {
                                        color: localVerient === 'blue' || localVerient === 'green' || localVerient === 'orange'
                                            ? '#FFFFFF'
                                            : '#3544A7',
                                    },
                                    titleStyle,
                                ]}
                                numberOfLines={1}
                            >
                                {title}
                            </Text>
                            <Text style={[styles.subtitle, { color: textColor }]}>{playingPosition}</Text>
                            <Text style={[styles.subtitle, { color: textColor }]}>{originalPosition}</Text>
                        </View>

                        {/* Right Section - Actions */}
                        <View style={styles.rightSection}>
                            {showKebabIcon && !isTwoButtonEnabled && (
                                <View style={styles.kebabWrapper} ref={kebabRef}>
                                    <Pressable
                                        onPress={handleKebabPress}
                                        disabled={isActive}
                                        style={({ pressed }) => [
                                            styles.kebabButton,
                                            pressed && styles.kebabButtonPressed,
                                        ]}
                                        android_ripple={{ color: 'rgba(255, 255, 255, 0.2)', borderless: true }}
                                    >
                                        <KebabIcon height={20} width={20} stroke={isLightVariant ? 'black' : 'white'} />
                                    </Pressable>
                                </View>
                            )}

                            {/* Single Button */}
                            {showButton && !isActive && !isTwoButtonEnabled && (
                                <Pressable
                                    onPress={handleButtonPress}
                                    disabled={isActive}
                                    style={({ pressed }) => [
                                        styles.actionButton,
                                        {
                                            backgroundColor: buttonColor || buttonStyles.backgroundColor,
                                            borderWidth: buttonStyles.borderWidth,
                                            borderColor: buttonStyles.borderColor,
                                        },
                                        pressed && styles.actionButtonPressed,
                                    ]}
                                >
                                    <Text style={[styles.buttonText, { color: buttonLabelColor || buttonStyles.textColor }]}>
                                        {buttonText}
                                    </Text>
                                </Pressable>
                            )}

                            {/* Two Buttons Mode */}
                            {isMenuVisible === false && isTwoButtonEnabled && (
                                <WWView style={{ gap: 4 }}>
                                    <Pressable
                                        onPress={() => OnClickUponChangeButton?.(id)}
                                        style={({ pressed }) => [
                                            styles.actionButton,
                                            {
                                                backgroundColor: localVerient === 'orange' ? 'white' : '#FF8017',
                                                borderWidth: buttonStyles.borderWidth,
                                                borderColor: localVerient === 'orange' ? 'white' : '#FF8017',
                                            },
                                            pressed && styles.actionButtonPressed,
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.buttonText,
                                                { color: localVerient === 'orange' ? '#3544A7' : 'white' },
                                            ]}
                                        >
                                            Change
                                        </Text>
                                    </Pressable>

                                    {isEditAllowed && (
                                        <Pressable
                                            onPress={() => onEdit?.(id)}
                                            style={({ pressed }) => [
                                                styles.actionButton,
                                                {
                                                    backgroundColor: buttonColor || buttonStyles.backgroundColor,
                                                    borderWidth: buttonStyles.borderWidth,
                                                    borderColor:
                                                        localVerient === 'orange' ? 'white' : buttonStyles.borderColor,
                                                },
                                                pressed && styles.actionButtonPressed,
                                            ]}
                                        >
                                            <Text style={[styles.buttonText, { color: buttonStyles.textColor }]}>
                                                Edit
                                            </Text>
                                        </Pressable>
                                    )}
                                </WWView>
                            )}

                            {/* Player Role Badge */}
                            {playerRole && (
                                <View
                                    style={
                                        localVerient === 'orange'
                                            ? styles.FlexBackground
                                            : localVerient === 'blue'
                                                ? styles.DpBackground
                                                : localVerient === 'green'
                                                    ? styles.OPBackground
                                                    : styles.NormalBackground
                                    }
                                >
                                    <Text
                                        onPress={() => onPlayRolePress?.()}
                                        style={
                                            localVerient === 'orange'
                                                ? styles.FlexRoleText
                                                : localVerient === 'blue'
                                                    ? styles.DpRoleText
                                                    : styles.NormalRoleText
                                        }
                                    >
                                        {playerRole}
                                    </Text>
                                </View>
                            )}
                        </View>
                    </View>
                </LinearGradient>
            </Pressable>
        </>
    );
};

const styles = StyleSheet.create({
    modalBackdrop: {
        flex: 1,
        backgroundColor: 'transparent', // Fully transparent backdrop
    } as ViewStyle,
    wrapper: {
        position: 'relative',
        zIndex: 2,
    } as ViewStyle,
    wrapperPressed: {
        opacity: 0.95,
    } as ViewStyle,
    container: {
        borderRadius: 15,
        overflow: 'hidden',
        marginVertical: 10,
    } as ViewStyle,
    activeContainer: {
        transform: [{ scale: 1.02 }],
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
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
        width: 45,
        height: 45,
        borderRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
    } as ViewStyle,
    avatarText: {
        fontSize: FontSize.Size.small_4x,
        fontFamily: FontFamily.OSWALD.BOLD,
    } as TextStyle,
    middleSection: {
        flex: 1,
        justifyContent: 'center',
        marginRight: 12,
    } as ViewStyle,
    title: {
        fontSize: FontSize.Size.small_4x,
        fontFamily: FontFamily.OSWALD.BOLD,
    } as TextStyle,
    subtitle: {
        fontSize: FontSize.Size.small_1x,
        fontFamily: FontFamily.INTER.EXTRA_BOLD,
        opacity: 0.9,
        marginTop: 2,
    } as TextStyle,
    rightSection: {
        flex: 1,
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: 12,
    } as ViewStyle,
    kebabWrapper: {
        position: 'relative',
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
    // NEW: Dropdown menu positioned in Modal (absolute to screen)
    dropdownMenuInModal: {
        position: 'absolute',
        paddingVertical: 10,
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
        minWidth: 100,
        flexDirection: 'row',
        justifyContent: 'center',
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
    } as ViewStyle,
    menuItem: {
        paddingVertical: 10,
        paddingHorizontal: 16,
    } as ViewStyle,
    menuItemPressed: {
        backgroundColor: '#F3F4F6',
    } as ViewStyle,
    menuItemText: {
        fontSize: FontSize.Size.small_1x,
        fontFamily: FontFamily.INTER.MEDIUM,
        color: '#1F2937',
    } as TextStyle,
    menuDivider: {
        height: 1,
        backgroundColor: '#E5E7EB',
    } as ViewStyle,
    deleteText: {
        color: '#EF4444',
    } as TextStyle,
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
        textAlign: 'center',
        fontSize: FontSize.Size.small_1x,
        fontFamily: FontFamily.INTER.BOLD,
    } as TextStyle,
    FlexBackground: {
        backgroundColor: '#FFFFFF',
        padding: 7,
        borderRadius: 11,
    } as ViewStyle,
    DpBackground: {
        backgroundColor: '#FFFFFF',
        padding: 7,
        borderRadius: 11,
    } as ViewStyle,
    OPBackground: {
        backgroundColor: '#FFFFFF',
        padding: 7,
        borderRadius: 11,
    } as ViewStyle,
    NormalBackground: {
        backgroundColor: '#c6f6d5',
        padding: 7,
        borderRadius: 11,
    } as ViewStyle,
    FlexRoleText: {
        fontSize: FontSize.Size.small_2x,
        color: '#3544A7',
        textAlign: 'center',
    } as TextStyle,
    NormalRoleText: {
        fontSize: FontSize.Size.small_2x,
        color: '#22543d',
        textAlign: 'center',
    } as TextStyle,
    DpRoleText: {
        fontSize: FontSize.Size.small_2x,
        color: '#3544A7',
        textAlign: 'center',
    } as TextStyle,
});

export default GradientCard;