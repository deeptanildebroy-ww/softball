// components/GestureAnimatedView.tsx
import React, { memo, useRef, useMemo } from 'react';
import { View, Animated, PanResponder, Dimensions, StyleSheet, ViewStyle } from 'react-native';
import { WWAnimationType } from '../types/animation.types';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface GestureAnimatedViewProps {
    children: React.ReactNode;
    onSwipeLeft?: () => void;
    onSwipeRight?: () => void;
    onSwipeUp?: () => void;
    onSwipeDown?: () => void;
    swipeThreshold?: number;
    enablePan?: boolean;
    enablePinch?: boolean;
    onPinch?: (scale: number) => void;
    onPan?: (x: number, y: number) => void;
    style?: ViewStyle;
    animateOnGesture?: WWAnimationType;
    swipeAnimationType?: WWAnimationType;
}

/**
 * Enhanced animated view with gesture support
 */
const GestureAnimatedView: React.FC<GestureAnimatedViewProps> = memo(({
    children,
    onSwipeLeft,
    onSwipeRight,
    onSwipeUp,
    onSwipeDown,
    swipeThreshold = 50,
    enablePan = false,
    enablePinch = false,
    onPinch,
    onPan,
    style = {},
    animateOnGesture,
    swipeAnimationType,
}) => {
    const translateX = useRef(new Animated.Value(0)).current;
    const translateY = useRef(new Animated.Value(0)).current;
    const scale = useRef(new Animated.Value(1)).current;
    const opacity = useRef(new Animated.Value(1)).current;

    // Pan responder for gesture handling
    const panResponder = useMemo(() => {
        return PanResponder.create({
            onMoveShouldSetPanResponder: () => true,
            onPanResponderGrant: () => {
                // Start gesture
                if (animateOnGesture) {
                    // Could trigger entrance animation
                }
            },
            onPanResponderMove: (evt, gestureState) => {
                if (enablePan) {
                    translateX.setValue(gestureState.dx);
                    translateY.setValue(gestureState.dy);
                    onPan?.(gestureState.dx, gestureState.dy);
                }

                // Calculate opacity based on distance (for swipe preview)
                const distance = Math.sqrt(
                    gestureState.dx * gestureState.dx + gestureState.dy * gestureState.dy
                );
                const maxDistance = screenWidth / 2;
                const newOpacity = Math.max(0.3, 1 - (distance / maxDistance));
                opacity.setValue(newOpacity);
            },
            onPanResponderRelease: (evt, gestureState) => {
                const { dx, dy } = gestureState;
                
                // Check for swipe gestures
                if (Math.abs(dx) > swipeThreshold || Math.abs(dy) > swipeThreshold) {
                    if (Math.abs(dx) > Math.abs(dy)) {
                        // Horizontal swipe
                        if (dx > 0) {
                            onSwipeRight?.();
                            performSwipeAnimation('right');
                        } else {
                            onSwipeLeft?.();
                            performSwipeAnimation('left');
                        }
                    } else {
                        // Vertical swipe
                        if (dy > 0) {
                            onSwipeDown?.();
                            performSwipeAnimation('down');
                        } else {
                            onSwipeUp?.();
                            performSwipeAnimation('up');
                        }
                    }
                } else {
                    // Return to original position
                    returnToOriginal();
                }
            },
        });
    }, [
        enablePan,
        swipeThreshold,
        onSwipeLeft,
        onSwipeRight,
        onSwipeUp,
        onSwipeDown,
        onPan,
        animateOnGesture,
    ]);

    const performSwipeAnimation = (direction: 'left' | 'right' | 'up' | 'down') => {
        const animations: Animated.CompositeAnimation[] = [];
        
        switch (direction) {
            case 'left':
                animations.push(Animated.timing(translateX, {
                    toValue: -screenWidth,
                    duration: 300,
                    useNativeDriver: true,
                }));
                break;
            case 'right':
                animations.push(Animated.timing(translateX, {
                    toValue: screenWidth,
                    duration: 300,
                    useNativeDriver: true,
                }));
                break;
            case 'up':
                animations.push(Animated.timing(translateY, {
                    toValue: -screenHeight,
                    duration: 300,
                    useNativeDriver: true,
                }));
                break;
            case 'down':
                animations.push(Animated.timing(translateY, {
                    toValue: screenHeight,
                    duration: 300,
                    useNativeDriver: true,
                }));
                break;
        }

        animations.push(Animated.timing(opacity, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
        }));

        Animated.parallel(animations).start(() => {
            // Reset after animation
            translateX.setValue(0);
            translateY.setValue(0);
            opacity.setValue(1);
        });
    };

    const returnToOriginal = () => {
        Animated.parallel([
            Animated.spring(translateX, {
                toValue: 0,
                tension: 100,
                friction: 8,
                useNativeDriver: true,
            }),
            Animated.spring(translateY, {
                toValue: 0,
                tension: 100,
                friction: 8,
                useNativeDriver: true,
            }),
            Animated.timing(opacity, {
                toValue: 1,
                duration: 200,
                useNativeDriver: true,
            }),
        ]).start();
    };

    const animatedStyle = useMemo(() => ({
        opacity,
        transform: [
            { translateX },
            { translateY },
            { scale },
        ],
    }), [opacity, translateX, translateY, scale]);

    return (
        <View style={styles.container}>
            <Animated.View
                style={[animatedStyle, style]}
                {...panResponder.panHandlers}
            >
                {children}
            </Animated.View>
        </View>
    );
});

GestureAnimatedView.displayName = 'GestureAnimatedView';

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});

export default GestureAnimatedView;