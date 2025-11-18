// index.ts - Main export file
export { default as WWAnimatedView } from './components/WWAnimatedView';
export { default as GestureAnimatedView } from './components/GestureAnimatedView';

// Types
export type {
    WWAnimationType,
    EasingType,
    AnimationValues,
    WWAnimationConfig,
    WWAnimatedViewProps,
    AnimationRefs,
} from './types/animation.types';

// Constants
export {
    OPPOSITE_ANIMATIONS,
    WW_ANIMATIONS,
    EASING_FUNCTIONS,
} from './constants/animation.constants';

// Utils
export {
    getOppositeAnimation,
    getAnimationConfig,
    isEntranceAnimation,
    isExitAnimation,
    isSpecialAnimation,
    getAnimationsByCategory,
    validateAnimationConfig,
    calculateStaggerDelay,
    getDefaultDuration,
    shouldUseSpring,
    getSpringConfig,
} from './utils/animation.utils';

// Animation Builder
export {
    AnimationBuilder,
    createFadeAnimation,
    createSlideAnimation,
    createScaleAnimation,
    createBounceAnimation,
} from './utils/AnimationBuilder';

// Presets
export {
    ANIMATION_PRESETS,
    getAnimationPreset,
    getAvailablePresets,
    createStaggeredSequence,
    createSequentialAnimation,
} from './presets/AnimationPresets';

// Hooks
export {
    useAnimationRefs
} from './hooks/useAnimationRefs';
export { useAnimationController } from './hooks/useAnimationController';
export { useAnimatedStyles } from './hooks/useAnimatedStyles';

// Core
export { AnimationEngine } from './core/AnimationEngine';

// Example usage components
export { default as AnimationShowcase } from './examples/AnimationShowcase';