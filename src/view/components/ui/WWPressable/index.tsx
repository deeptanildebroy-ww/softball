import React, { ReactNode, useRef } from 'react';
import {
    Pressable,
    PressableProps,
    ViewStyle,
    StyleProp,
    Animated,
    Platform,
    Easing
} from 'react-native';

export interface WWPressableProps extends Omit<PressableProps, 'style'> {
    children: ReactNode;
    style?: StyleProp<ViewStyle>;
    pressedStyle?: StyleProp<ViewStyle>;
    onPress?: () => void;
    onLongPress?: () => void;
    disabled?: boolean;
    activeOpacity?: number;
    withOpacity?: boolean;
    withAnimation?: boolean;
    scaleValue?: number;
    animationDuration?: number;
    rippleConfig?: {
        color?: string;
        borderless?: boolean;
    };
}

export const WWPressable: React.FC<WWPressableProps> = ({
    children,
    style,
    pressedStyle,
    onPress,
    onLongPress,
    disabled = false,
    activeOpacity = 0.7,
    withOpacity = true,
    withAnimation = true,
    scaleValue = 0.98,
    animationDuration = 150,
    rippleConfig,
    ...rest
}) => {
    const scaleAnim = useRef(new Animated.Value(1)).current;
    const opacityAnim = useRef(new Animated.Value(1)).current;

    const animateIn = () => {
        if (!withAnimation) return;

        Animated.parallel([
            Animated.timing(scaleAnim, {
                toValue: scaleValue,
                duration: animationDuration,
                easing: Easing.out(Easing.ease),
                useNativeDriver: true,
            }),
            Animated.timing(opacityAnim, {
                toValue: activeOpacity,
                duration: animationDuration,
                easing: Easing.out(Easing.ease),
                useNativeDriver: true,
            }),
        ]).start();
    };

    const animateOut = () => {
        if (!withAnimation) return;

        Animated.parallel([
            Animated.timing(scaleAnim, {
                toValue: 1,
                duration: animationDuration,
                easing: Easing.out(Easing.ease),
                useNativeDriver: true,
            }),
            Animated.timing(opacityAnim, {
                toValue: 1,
                duration: animationDuration,
                easing: Easing.out(Easing.ease),
                useNativeDriver: true,
            }),
        ]).start();
    };

    return (
        <Animated.View
            style={
                withAnimation
                    ? { transform: [{ scale: scaleAnim }], opacity: opacityAnim }
                    : undefined
            }
        >
            <Pressable
                android_ripple={
                    Platform.OS === 'android'
                        ? {
                            color: rippleConfig?.color ?? 'rgba(0, 0, 0, 0.1)',
                            borderless: rippleConfig?.borderless ?? false,
                        }
                        : undefined
                }
                onPressIn={animateIn}
                onPressOut={animateOut}
                onPress={onPress}
                onLongPress={onLongPress}
                disabled={disabled}
                style={({ pressed }) => [
                    style,
                    pressed && pressedStyle,
                    !withAnimation && withOpacity && pressed && { opacity: activeOpacity },
                ]}
                {...rest}
            >
                {children}
            </Pressable>
        </Animated.View>
    );
};



// Usage

{/* <WWPressable
    onPress={() => console.log('Pressed!')}
    style={{ backgroundColor: 'blue', padding: 10 }}
>
    <Text style={{ color: "red" }}>Press Me</Text>
</WWPressable> */}