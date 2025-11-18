// utils/animation.utils.ts
import { WWAnimationType } from '../types/animation.types';
import { OPPOSITE_ANIMATIONS, WW_ANIMATIONS } from '../constants/animation.constants';

/**
 * Get the opposite animation type for a given animation
 */
export const getOppositeAnimation = (animationType: WWAnimationType): WWAnimationType => {
    return OPPOSITE_ANIMATIONS[animationType] || 'fadeOut';
};

/**
 * Get animation configuration for a given type
 */
export const getAnimationConfig = (animationType: WWAnimationType) => {
    return WW_ANIMATIONS[animationType] || WW_ANIMATIONS.fadeIn;
};

/**
 * Check if an animation is an entrance animation
 */
export const isEntranceAnimation = (animationType: WWAnimationType): boolean => {
    const entranceAnimations = [
        'fadeIn', 'slideInLeft', 'slideInRight', 'slideInUp', 'slideInDown',
        'scaleIn', 'bounceIn', 'rotateIn', 'flipIn', 'zoomIn',
        'slideScale', 'elastic', 'rubberBand', 'lightSpeedIn'
    ];
    return entranceAnimations.includes(animationType);
};

/**
 * Check if an animation is an exit animation
 */
export const isExitAnimation = (animationType: WWAnimationType): boolean => {
    const exitAnimations = [
        'fadeOut', 'scaleOut', 'slideOutLeft', 'slideOutRight',
        'slideOutUp', 'slideOutDown', 'shrinkOut', 'rotateOut',
        'flipOut', 'zoomOut', 'lightSpeedOut'
    ];
    return exitAnimations.includes(animationType);
};

/**
 * Check if an animation is a special/looping animation
 */
export const isSpecialAnimation = (animationType: WWAnimationType): boolean => {
    const specialAnimations = [
        'pulse', 'wobble', 'swing', 'tada', 'heartBeat', 'flash',
        'bounce', 'shake', 'jello', 'flip'
    ];
    return specialAnimations.includes(animationType);
};

/**
 * Get all available animations by category
 */
export const getAnimationsByCategory = () => {
    const allAnimations = Object.keys(WW_ANIMATIONS) as WWAnimationType[];
    
    return {
        entrance: allAnimations.filter(isEntranceAnimation),
        exit: allAnimations.filter(isExitAnimation),
        special: allAnimations.filter(isSpecialAnimation)
    };
};

/**
 * Validate animation configuration
 */
export const validateAnimationConfig = (config: any): boolean => {
    if (!config || typeof config !== 'object') return false;
    
    const requiredProps = ['initial', 'animate'];
    return requiredProps.every(prop => prop in config);
};

/**
 * Calculate staggered delay for multiple animations
 */
export const calculateStaggerDelay = (index: number, stagger: number, baseDelay: number = 0): number => {
    return baseDelay + (stagger * index);
};

/**
 * Get default duration for animation type
 */
export const getDefaultDuration = (animationType: WWAnimationType): number => {
    const config = getAnimationConfig(animationType);
    return config.duration || 300;
};

/**
 * Check if animation should use spring
 */
export const shouldUseSpring = (animationType: WWAnimationType): boolean => {
    const config = getAnimationConfig(animationType);
    return Boolean(config.useSpring || config.springConfig);
};

/**
 * Get spring configuration for animation
 */
export const getSpringConfig = (animationType: WWAnimationType) => {
    const config = getAnimationConfig(animationType);
    return config.springConfig || { tension: 100, friction: 8 };
};