// core/AnimationEngine.ts
import { Animated } from 'react-native';
import { WWAnimationConfig, AnimationRefs } from '../types/animation.types';
import { EASING_FUNCTIONS } from '../constants/animation.constants';

export interface AnimationEngineOptions {
    config: WWAnimationConfig;
    refs: AnimationRefs;
    duration?: number;
    delay?: number;
    onStart?: () => void;
    onComplete?: () => void;
    shouldLoop?: boolean;
}

export class AnimationEngine {
    private isRunning = false;
    private currentAnimation?: Animated.CompositeAnimation;

    /**
     * Start an animation with the given configuration
     */
    start(options: AnimationEngineOptions): void {
        if (this.isRunning) {
            this.stop();
        }

        const {
            config,
            refs,
            duration: propDuration,
            delay = 0,
            onStart,
            onComplete,
            shouldLoop = false,
        } = options;

        const animDuration = propDuration || config.duration || 300;
        const easing = EASING_FUNCTIONS[config.easing || 'easeOut'];

        this.isRunning = true;
        onStart?.();

        const animations = this.createAnimations(config, refs, animDuration, easing);
        const parallelAnimation = Animated.parallel(animations);

        const runAnimation = () => {
            if (delay > 0) {
                this.currentAnimation = Animated.sequence([
                    Animated.delay(delay),
                    parallelAnimation
                ]);
            } else {
                this.currentAnimation = parallelAnimation;
            }

            this.currentAnimation.start(({ finished }) => {
                if (finished && this.isRunning) {
                    this.isRunning = false;

                    if (shouldLoop) {
                        if (config.yoyo) {
                            this.resetToInitialValues(config, refs);
                        }
                        setTimeout(() => {
                            if (this.isRunning === false) { // Check if not stopped
                                this.start(options);
                            }
                        }, 100);
                    } else {
                        onComplete?.();
                    }
                }
            });
        };

        runAnimation();
    }

    /**
     * Stop the current animation
     */
    stop(): void {
        if (this.currentAnimation) {
            this.currentAnimation.stop();
            this.currentAnimation = undefined;
        }
        this.isRunning = false;
    }

    /**
     * Check if animation is currently running
     */
    get isAnimating(): boolean {
        return this.isRunning;
    }

    /**
     * Create individual animations for each property
     */
    private createAnimations(
        config: WWAnimationConfig,
        refs: AnimationRefs,
        duration: number,
        easing: any
    ): Animated.CompositeAnimation[] {
        const animations: Animated.CompositeAnimation[] = [];

        Object.entries(config.animate).forEach(([key, value]) => {
            if (value !== undefined) {
                const animatedValue = refs[key as keyof AnimationRefs]?.current;
                if (animatedValue) {
                    const animation = this.createSingleAnimation(
                        animatedValue,
                        value,
                        config,
                        duration,
                        easing
                    );
                    animations.push(animation);
                }
            }
        });

        return animations;
    }

    /**
     * Create a single animation (spring or timing)
     */
    private createSingleAnimation(
        animatedValue: Animated.Value,
        toValue: number,
        config: WWAnimationConfig,
        duration: number,
        easing: any
    ): Animated.CompositeAnimation {
        if (config.useSpring || config.springConfig) {
            return this.createSpringAnimation(animatedValue, toValue, config);
        }

        return Animated.timing(animatedValue, {
            toValue,
            duration,
            easing,
            useNativeDriver: true,
        });
    }

    /**
     * Create a spring animation
     */
    private createSpringAnimation(
        animatedValue: Animated.Value,
        toValue: number,
        config: WWAnimationConfig
    ): Animated.CompositeAnimation {
        const springConfig = config.springConfig || { tension: 100, friction: 8 };

        if ('tension' in springConfig && 'friction' in springConfig) {
            return Animated.spring(animatedValue, {
                toValue,
                tension: springConfig.tension,
                friction: springConfig.friction,
                useNativeDriver: true,
            });
        } else if ('bounciness' in springConfig && 'speed' in springConfig) {
            return Animated.spring(animatedValue, {
                toValue,
                bounciness: springConfig.bounciness,
                speed: springConfig.speed,
                useNativeDriver: true,
            });
        }

        // Fallback to tension/friction
        return Animated.spring(animatedValue, {
            toValue,
            tension: 100,
            friction: 8,
            useNativeDriver: true,
        });
    }

    /**
     * Reset animation values to initial state
     */
    private resetToInitialValues(config: WWAnimationConfig, refs: AnimationRefs): void {
        Object.entries(config.initial).forEach(([key, value]) => {
            const animatedValue = refs[key as keyof AnimationRefs]?.current;
            if (animatedValue && value !== undefined) {
                animatedValue.setValue(value);
            }
        });
    }

    /**
     * Set animation values to specific state
     */
    setValues(values: Record<string, number>, refs: AnimationRefs): void {
        Object.entries(values).forEach(([key, value]) => {
            const animatedValue = refs[key as keyof AnimationRefs]?.current;
            if (animatedValue && value !== undefined) {
                animatedValue.setValue(value);
            }
        });
    }
}