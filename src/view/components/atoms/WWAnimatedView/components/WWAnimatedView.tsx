// components/WWAnimatedView.tsx
import React, { memo } from 'react';
import { Animated } from 'react-native';
import { WWAnimatedViewProps } from '../types/animation.types';
import { useAnimationController } from '../hooks/useAnimationController';
import { useAnimatedStyles } from '../hooks/useAnimatedStyles';

/**
 * Main animated view component - now much cleaner and focused
 */
const WWAnimatedView: React.FC<WWAnimatedViewProps> = memo(({
    children,
    type = "scaleIn",
    duration,
    delay = 0,
    stagger = 0,
    index = 0,
    loop,
    autoStart = true,
    onStart,
    onComplete,
    style = {},

    // Exit animation props
    shouldExit = false,
    exitType,
    exitDuration,
    exitDelay = 0,
    useOppositeExit = true,
    onExitStart,
    onExitComplete,
}) => {
    // Use the animation controller hook
    const { refs } = useAnimationController({
        type,
        duration,
        delay,
        stagger,
        index,
        loop,
        autoStart,
        shouldExit,
        exitType,
        exitDuration,
        exitDelay,
        useOppositeExit,
        onStart,
        onComplete,
        onExitStart,
        onExitComplete,
    });

    // Generate animated styles
    const animatedStyle = useAnimatedStyles(refs);

    return (
        <Animated.View style={[animatedStyle, style]}>
            {children}
        </Animated.View>
    );
});

WWAnimatedView.displayName = 'WWAnimatedView';

export default WWAnimatedView;