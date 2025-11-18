// hooks/useAnimatedStyles.ts
import { useMemo } from 'react';
import { AnimationRefs } from '../types/animation.types';

/**
 * Custom hook to generate animated styles from animation refs
 */
export const useAnimatedStyles = (refs: AnimationRefs) => {
    return useMemo(() => {
        const transforms = [];

        // Transform properties
        transforms.push({ translateX: refs.translateX.current });
        transforms.push({ translateY: refs.translateY.current });
        transforms.push({ scale: refs.scale.current });

        // Rotation transforms
        transforms.push({
            rotate: refs.rotate.current.interpolate({
                inputRange: [-360, 360],
                outputRange: ['-360deg', '360deg'],
            })
        });
        transforms.push({
            rotateX: refs.rotateX.current.interpolate({
                inputRange: [-360, 360],
                outputRange: ['-360deg', '360deg'],
            })
        });
        transforms.push({
            rotateY: refs.rotateY.current.interpolate({
                inputRange: [-360, 360],
                outputRange: ['-360deg', '360deg'],
            })
        });

        // Skew transforms
        transforms.push({
            skewX: refs.skewX.current.interpolate({
                inputRange: [-45, 45],
                outputRange: ['-45deg', '45deg'],
            })
        });
        transforms.push({
            skewY: refs.skewY.current.interpolate({
                inputRange: [-45, 45],
                outputRange: ['-45deg', '45deg'],
            })
        });

        return {
            opacity: refs.opacity.current,
            transform: transforms,
        };
    }, [refs]);
};