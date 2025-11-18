// hooks/useAnimationRefs.ts
import { useRef } from 'react';
import { Animated } from 'react-native';
import { AnimationRefs, WWAnimationConfig } from '../types/animation.types';

/**
 * Custom hook to manage animation references
 */
export const useAnimationRefs = (initialConfig: WWAnimationConfig): AnimationRefs => {
    const opacity = useRef(new Animated.Value(initialConfig.initial.opacity ?? 1));
    const translateX = useRef(new Animated.Value(initialConfig.initial.translateX ?? 0));
    const translateY = useRef(new Animated.Value(initialConfig.initial.translateY ?? 0));
    const scale = useRef(new Animated.Value(initialConfig.initial.scale ?? 1));
    const rotate = useRef(new Animated.Value(initialConfig.initial.rotate ?? 0));
    const rotateX = useRef(new Animated.Value(initialConfig.initial.rotateX ?? 0));
    const rotateY = useRef(new Animated.Value(initialConfig.initial.rotateY ?? 0));
    const skewX = useRef(new Animated.Value(initialConfig.initial.skewX ?? 0));
    const skewY = useRef(new Animated.Value(initialConfig.initial.skewY ?? 0));

    return {
        opacity,
        translateX,
        translateY,
        scale,
        rotate,
        rotateX,
        rotateY,
        skewX,
        skewY,
    };
};