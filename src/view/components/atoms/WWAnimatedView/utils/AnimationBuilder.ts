// utils/AnimationBuilder.ts
import { WWAnimationType, WWAnimationConfig, EasingType, AnimationValues } from '../types/animation.types';

/**
 * Builder pattern for creating custom animations
 */
export class AnimationBuilder {
    private config: Partial<WWAnimationConfig> = {
        initial: {},
        animate: {},
    };

    /**
     * Set initial animation values
     */
    initial(values: AnimationValues): AnimationBuilder {
        this.config.initial = { ...this.config.initial, ...values };
        return this;
    }

    /**
     * Set target animation values
     */
    animate(values: AnimationValues): AnimationBuilder {
        this.config.animate = { ...this.config.animate, ...values };
        return this;
    }

    /**
     * Set animation duration
     */
    duration(ms: number): AnimationBuilder {
        this.config.duration = ms;
        return this;
    }

    /**
     * Set easing function
     */
    easing(easingType: EasingType): AnimationBuilder {
        this.config.easing = easingType;
        return this;
    }

    /**
     * Enable spring animation
     */
    spring(config?: {
        tension?: number;
        friction?: number;
        bounciness?: number;
        speed?: number;
    }): AnimationBuilder {
        this.config.useSpring = true;
        if (config) {
            this.config.springConfig = config;
        }
        return this;
    }

    /**
     * Enable looping
     */
    loop(yoyo: boolean = false): AnimationBuilder {
        this.config.loop = true;
        this.config.yoyo = yoyo;
        return this;
    }

    /**
     * Build the animation configuration
     */
    build(): WWAnimationConfig {
        if (!this.config.initial || !this.config.animate) {
            throw new Error('Initial and animate values must be set');
        }

        return {
            initial: this.config.initial,
            animate: this.config.animate,
            duration: this.config.duration || 300,
            easing: this.config.easing || 'easeOut',
            useSpring: this.config.useSpring,
            springConfig: this.config.springConfig,
            loop: this.config.loop,
            yoyo: this.config.yoyo,
        };
    }

    /**
     * Create a new animation builder instance
     */
    static create(): AnimationBuilder {
        return new AnimationBuilder();
    }
}

// Convenience functions for common animations
export const createFadeAnimation = (duration = 300): WWAnimationConfig => {
    return AnimationBuilder.create()
        .initial({ opacity: 0 })
        .animate({ opacity: 1 })
        .duration(duration)
        .easing('easeOut')
        .build();
};

export const createSlideAnimation = (
    direction: 'left' | 'right' | 'up' | 'down',
    distance = 100,
    duration = 400
): WWAnimationConfig => {
    const initial: AnimationValues = { opacity: 0 };
    const animate: AnimationValues = { opacity: 1 };

    switch (direction) {
        case 'left':
            initial.translateX = -distance;
            animate.translateX = 0;
            break;
        case 'right':
            initial.translateX = distance;
            animate.translateX = 0;
            break;
        case 'up':
            initial.translateY = distance;
            animate.translateY = 0;
            break;
        case 'down':
            initial.translateY = -distance;
            animate.translateY = 0;
            break;
    }

    return AnimationBuilder.create()
        .initial(initial)
        .animate(animate)
        .duration(duration)
        .easing('easeOut')
        .build();
};

export const createScaleAnimation = (
    fromScale = 0,
    toScale = 1,
    duration = 350
): WWAnimationConfig => {
    return AnimationBuilder.create()
        .initial({ scale: fromScale, opacity: 0 })
        .animate({ scale: toScale, opacity: 1 })
        .duration(duration)
        .easing('easeOut')
        .build();
};

export const createBounceAnimation = (
    scale = 1.2,
    tension = 100,
    friction = 8
): WWAnimationConfig => {
    return AnimationBuilder.create()
        .initial({ scale: 0, opacity: 0 })
        .animate({ scale: 1, opacity: 1 })
        .spring({ tension, friction })
        .build();
};