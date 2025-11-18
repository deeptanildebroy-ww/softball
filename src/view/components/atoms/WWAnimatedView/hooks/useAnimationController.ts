// hooks/useAnimationController.ts
import { useCallback, useEffect, useRef } from 'react';
import { WWAnimationType } from '../types/animation.types';
import { AnimationEngine } from '../core/AnimationEngine';
import { useAnimationRefs } from './useAnimationRefs';
import { calculateStaggerDelay } from '../utils/animation.utils';
import { useAnimationConfig } from './useAnimationConfig';
import { useAnimationState } from './useAnimationState';

export interface UseAnimationControllerOptions {
    type: WWAnimationType;
    duration?: number;
    delay?: number;
    stagger?: number;
    index?: number;
    loop?: boolean;
    autoStart?: boolean;
    
    // Exit animation props
    shouldExit?: boolean;
    exitType?: WWAnimationType;
    exitDuration?: number;
    exitDelay?: number;
    useOppositeExit?: boolean;
    
    // Callbacks
    onStart?: () => void;
    onComplete?: () => void;
    onExitStart?: () => void;
    onExitComplete?: () => void;
}

/**
 * Main animation controller hook that orchestrates all animation logic
 */
export const useAnimationController = (options: UseAnimationControllerOptions) => {
    const {
        type,
        duration,
        delay = 0,
        stagger = 0,
        index = 0,
        loop: propLoop,
        autoStart = true,
        shouldExit = false,
        exitType,
        exitDuration,
        exitDelay = 0,
        useOppositeExit = true,
        onStart,
        onComplete,
        onExitStart,
        onExitComplete,
    } = options;

    // Get animation configurations
    const { entranceConfig, exitConfig } = useAnimationConfig(type, exitType, useOppositeExit);
    
    // Initialize animation refs with entrance config
    const refs = useAnimationRefs(entranceConfig);
    
    // Animation state management
    const animationState = useAnimationState();
    
    // Animation engine instance
    const engineRef = useRef<AnimationEngine>(null);
    
    // Initialize engine
    if (!engineRef.current) {
        engineRef.current = new AnimationEngine();
    }

    // Current config based on state
    const currentConfig = shouldExit ? exitConfig : entranceConfig;
    const currentDuration = shouldExit ? exitDuration : duration;
    const currentDelay = shouldExit ? exitDelay : delay;

    // Determine if should loop (prop overrides config, but not during exit)
    const shouldLoop = !shouldExit && (propLoop !== undefined ? propLoop : currentConfig.loop);

    // Start animation function
    const startAnimation = useCallback((isExit: boolean = false) => {
        if (animationState.isAnimating) return;

        const config = isExit ? exitConfig : entranceConfig;
        const animDuration = (isExit ? exitDuration : duration) || config.duration || 300;
        const animDelay = isExit ? exitDelay : delay;
        const totalDelay = calculateStaggerDelay(index, isExit ? 0 : stagger, animDelay);

        animationState.setAnimating(true);
        animationState.setCurrentType(isExit ? 'exit' : 'entrance');

        // Set initial values for exit animation
        if (isExit) {
            engineRef.current?.setValues(config.initial as Record<string, number>, refs);
        }

        engineRef.current?.start({
            config,
            refs,
            duration: animDuration,
            delay: totalDelay,
            shouldLoop,
            onStart: () => {
                if (isExit) {
                    onExitStart?.();
                } else {
                    onStart?.();
                }
            },
            onComplete: () => {
                animationState.setAnimating(false);
                animationState.setCompleted(true);
                
                if (isExit) {
                    onExitComplete?.();
                } else {
                    onComplete?.();
                }
            },
        });
    }, [
        entranceConfig,
        exitConfig,
        duration,
        exitDuration,
        delay,
        exitDelay,
        stagger,
        index,
        shouldLoop,
        refs,
        animationState,
        onStart,
        onComplete,
        onExitStart,
        onExitComplete,
    ]);

    // Stop animation function
    const stopAnimation = useCallback(() => {
        engineRef.current?.stop();
        animationState.setAnimating(false);
    }, [animationState]);

    // Reset animation function
    const resetAnimation = useCallback(() => {
        stopAnimation();
        engineRef.current?.setValues(entranceConfig.initial as Record<string, number>, refs);
        animationState.reset();
    }, [stopAnimation, entranceConfig.initial, refs, animationState]);

    // Handle shouldExit changes
    useEffect(() => {
        if (shouldExit) {
            startAnimation(true);
        }
    }, [shouldExit, startAnimation]);

    // Auto start entrance animation
    useEffect(() => {
        if (autoStart && !shouldExit && !animationState.isCompleted) {
            startAnimation(false);
        }
    }, [autoStart, shouldExit, animationState.isCompleted, startAnimation]);

    return {
        refs,
        animationState,
        startAnimation,
        stopAnimation,
        resetAnimation,
        engine: engineRef.current,
    };
};