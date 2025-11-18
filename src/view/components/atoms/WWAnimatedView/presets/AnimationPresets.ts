// presets/AnimationPresets.ts
import { WWAnimationType } from '../types/animation.types';

/**
 * Predefined animation sequences for common use cases
 */
export interface AnimationSequence {
    name: string;
    animations: {
        type: WWAnimationType;
        delay?: number;
        duration?: number;
    }[];
}

export const ANIMATION_PRESETS = {
    // Loading sequences
    loadingDots: {
        name: 'Loading Dots',
        animations: [
            { type: 'pulse' as WWAnimationType, delay: 0 },
            { type: 'pulse' as WWAnimationType, delay: 200 },
            { type: 'pulse' as WWAnimationType, delay: 400 },
        ]
    },

    // Card sequences
    cardReveal: {
        name: 'Card Reveal',
        animations: [
            { type: 'slideInUp' as WWAnimationType, delay: 0, duration: 400 },
            { type: 'fadeIn' as WWAnimationType, delay: 200, duration: 300 },
        ]
    },

    // List item sequences
    listStagger: {
        name: 'Staggered List',
        animations: Array.from({ length: 5 }, (_, i) => ({
            type: 'slideInLeft' as WWAnimationType,
            delay: i * 100,
            duration: 300,
        }))
    },

    // Button sequences
    buttonPress: {
        name: 'Button Press',
        animations: [
            { type: 'scaleIn' as WWAnimationType, duration: 150 },
            { type: 'pulse' as WWAnimationType, delay: 150, duration: 200 },
        ]
    },

    // Modal sequences
    modalEntry: {
        name: 'Modal Entry',
        animations: [
            { type: 'fadeIn' as WWAnimationType, delay: 0, duration: 200 },
            { type: 'scaleIn' as WWAnimationType, delay: 100, duration: 300 },
        ]
    },

    // Success sequences
    successCelebration: {
        name: 'Success Celebration',
        animations: [
            { type: 'bounceIn' as WWAnimationType, delay: 0 },
            { type: 'tada' as WWAnimationType, delay: 500 },
            { type: 'pulse' as WWAnimationType, delay: 1000 },
        ]
    },

    // Error sequences
    errorShake: {
        name: 'Error Shake',
        animations: [
            { type: 'shake' as WWAnimationType, delay: 0, duration: 500 },
            { type: 'flash' as WWAnimationType, delay: 200, duration: 300 },
        ]
    },

    // Navigation sequences
    pageTransition: {
        name: 'Page Transition',
        animations: [
            { type: 'slideInRight' as WWAnimationType, delay: 0, duration: 400 },
            { type: 'fadeIn' as WWAnimationType, delay: 200, duration: 300 },
        ]
    }
};

/**
 * Get animation preset by name
 */
export const getAnimationPreset = (name: keyof typeof ANIMATION_PRESETS): AnimationSequence => {
    return ANIMATION_PRESETS[name];
};

/**
 * Get all available preset names
 */
export const getAvailablePresets = (): string[] => {
    return Object.keys(ANIMATION_PRESETS);
};

/**
 * Create a custom staggered animation sequence
 */
export const createStaggeredSequence = (
    animationType: WWAnimationType,
    count: number,
    staggerDelay: number = 100,
    baseDuration: number = 300
): AnimationSequence => {
    return {
        name: `Staggered ${animationType}`,
        animations: Array.from({ length: count }, (_, i) => ({
            type: animationType,
            delay: i * staggerDelay,
            duration: baseDuration,
        }))
    };
};

/**
 * Create a sequential animation (one after another)
 */
export const createSequentialAnimation = (
    animations: { type: WWAnimationType; duration?: number }[]
): AnimationSequence => {
    let totalDelay = 0;
    
    const sequentialAnimations = animations.map(anim => {
        const delay = totalDelay;
        const duration = anim.duration || 300;
        totalDelay += duration;
        
        return {
            type: anim.type,
            delay,
            duration,
        };
    });

    return {
        name: 'Sequential Animation',
        animations: sequentialAnimations,
    };
};