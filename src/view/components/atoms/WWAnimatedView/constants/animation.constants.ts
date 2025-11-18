// constants/animation.constants.ts
import { Dimensions, Easing } from 'react-native';
import { WWAnimationType, WWAnimationConfig, EasingType } from '../types/animation.types';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Automatic opposite animation mapping
export const OPPOSITE_ANIMATIONS: Record<string, WWAnimationType> = {
    // Entrance -> Exit mappings
    'fadeIn': 'fadeOut',
    'slideInLeft': 'slideOutLeft',
    'slideInRight': 'slideOutRight',
    'slideInUp': 'slideOutUp',
    'slideInDown': 'slideOutDown',
    'scaleIn': 'scaleOut',
    'bounceIn': 'scaleOut',
    'rotateIn': 'rotateOut',
    'flipIn': 'flipOut',
    'zoomIn': 'zoomOut',
    'slideScale': 'shrinkOut',
    'elastic': 'scaleOut',
    'rubberBand': 'scaleOut',
    'lightSpeedIn': 'lightSpeedOut',

    // Exit -> Entrance mappings (reverse)
    'fadeOut': 'fadeIn',
    'slideOutLeft': 'slideInLeft',
    'slideOutRight': 'slideInRight',
    'slideOutUp': 'slideInUp',
    'slideOutDown': 'slideInDown',
    'scaleOut': 'scaleIn',
    'shrinkOut': 'slideScale',
    'rotateOut': 'rotateIn',
    'flipOut': 'flipIn',
    'zoomOut': 'zoomIn',
    'lightSpeedOut': 'lightSpeedIn',

    // Special animations (self-reverse or similar)
    'pulse': 'pulse',
    'wobble': 'wobble',
    'swing': 'swing',
    'tada': 'scaleOut',
    'heartBeat': 'heartBeat',
    'flash': 'flash',
    'bounce': 'bounce',
    'shake': 'shake',
    'jello': 'jello',
    'flip': 'flip',
};

// Complete animation configurations
export const WW_ANIMATIONS: Record<WWAnimationType, WWAnimationConfig> = {
    // === ENTRANCE ANIMATIONS ===
    fadeIn: {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        duration: 300,
        easing: 'easeOut',
    },
    slideInLeft: {
        initial: { translateX: -screenWidth, opacity: 0 },
        animate: { translateX: 0, opacity: 1 },
        duration: 400,
        easing: 'easeOut',
    },
    slideInRight: {
        initial: { translateX: screenWidth, opacity: 0 },
        animate: { translateX: 0, opacity: 1 },
        duration: 400,
        easing: 'easeOut',
    },
    slideInUp: {
        initial: { translateY: screenHeight, opacity: 0 },
        animate: { translateY: 0, opacity: 1 },
        duration: 400,
        easing: 'easeOut',
    },
    slideInDown: {
        initial: { translateY: -screenHeight, opacity: 0 },
        animate: { translateY: 0, opacity: 1 },
        duration: 400,
        easing: 'easeOut',
    },
    scaleIn: {
        initial: { scale: 0, opacity: 0 },
        animate: { scale: 1, opacity: 1 },
        duration: 350,
        easing: 'easeOut',
    },
    bounceIn: {
        initial: { scale: 0, opacity: 0 },
        animate: { scale: 1, opacity: 1 },
        useSpring: true,
        springConfig: { tension: 100, friction: 8 },
    },
    rotateIn: {
        initial: { rotate: 180, opacity: 0, scale: 0.5 },
        animate: { rotate: 0, opacity: 1, scale: 1 },
        duration: 500,
        easing: 'easeOut',
    },
    flipIn: {
        initial: { rotateY: 90, opacity: 0 },
        animate: { rotateY: 0, opacity: 1 },
        duration: 400,
        easing: 'easeOut',
    },
    zoomIn: {
        initial: { scale: 0.3, opacity: 0 },
        animate: { scale: 1, opacity: 1 },
        duration: 300,
        easing: 'cubic',
    },
    slideScale: {
        initial: { translateY: 50, scale: 0.8, opacity: 0 },
        animate: { translateY: 0, scale: 1, opacity: 1 },
        useSpring: true,
        springConfig: { tension: 150, friction: 15 },
    },
    elastic: {
        initial: { scale: 0, opacity: 0 },
        animate: { scale: 1, opacity: 1 },
        useSpring: true,
        springConfig: { bounciness: 20, speed: 20 },
    },
    rubberBand: {
        initial: { scale: 1, opacity: 1 },
        animate: { scale: 1, opacity: 1 },
        useSpring: true,
        springConfig: { tension: 200, friction: 3 },
    },

    // === EXIT ANIMATIONS ===
    fadeOut: {
        initial: { opacity: 1 },
        animate: { opacity: 0 },
        duration: 300,
        easing: 'easeIn',
    },
    scaleOut: {
        initial: { scale: 1, opacity: 1 },
        animate: { scale: 0, opacity: 0 },
        duration: 350,
        easing: 'easeIn',
    },
    slideOutLeft: {
        initial: { translateX: 0, opacity: 1 },
        animate: { translateX: -screenWidth, opacity: 0 },
        duration: 400,
        easing: 'easeIn',
    },
    slideOutRight: {
        initial: { translateX: 0, opacity: 1 },
        animate: { translateX: screenWidth, opacity: 0 },
        duration: 400,
        easing: 'easeIn',
    },
    slideOutUp: {
        initial: { translateY: 0, opacity: 1 },
        animate: { translateY: -screenHeight, opacity: 0 },
        duration: 400,
        easing: 'easeIn',
    },
    slideOutDown: {
        initial: { translateY: 0, opacity: 1 },
        animate: { translateY: screenHeight, opacity: 0 },
        duration: 400,
        easing: 'easeIn',
    },
    shrinkOut: {
        initial: { scale: 1, opacity: 1, translateY: 0 },
        animate: { scale: 0.3, opacity: 0, translateY: -50 },
        duration: 350,
        easing: 'easeIn',
    },
    rotateOut: {
        initial: { rotate: 0, opacity: 1, scale: 1 },
        animate: { rotate: 180, opacity: 0, scale: 0.3 },
        duration: 450,
        easing: 'easeIn',
    },
    flipOut: {
        initial: { rotateY: 0, opacity: 1 },
        animate: { rotateY: 90, opacity: 0 },
        duration: 350,
        easing: 'easeIn',
    },
    zoomOut: {
        initial: { scale: 1, opacity: 1 },
        animate: { scale: 2, opacity: 0 },
        duration: 300,
        easing: 'easeIn',
    },

    // === SPECIAL ANIMATIONS ===
    pulse: {
        initial: { scale: 1 },
        animate: { scale: 1.1 },
        duration: 500,
        loop: true,
        yoyo: true,
        easing: 'easeInOut',
    },
    wobble: {
        initial: { rotate: 0 },
        animate: { rotate: 15 },
        duration: 100,
        loop: true,
        yoyo: true,
    },
    swing: {
        initial: { rotate: 0 },
        animate: { rotate: 20 },
        duration: 600,
        loop: true,
        yoyo: true,
        easing: 'easeInOut',
    },
    tada: {
        initial: { scale: 1, rotate: 0 },
        animate: { scale: 1.2, rotate: 10 },
        duration: 400,
        easing: 'easeOut',
    },
    heartBeat: {
        initial: { scale: 1 },
        animate: { scale: 1.3 },
        duration: 300,
        loop: true,
        yoyo: true,
        useSpring: true,
        springConfig: { tension: 100, friction: 3 },
    },
    flash: {
        initial: { opacity: 1 },
        animate: { opacity: 0 },
        duration: 200,
        loop: true,
        yoyo: true,
    },
    bounce: {
        initial: { translateY: 0 },
        animate: { translateY: -20 },
        duration: 400,
        loop: true,
        yoyo: true,
        useSpring: true,
        springConfig: { tension: 200, friction: 8 },
    },
    shake: {
        initial: { translateX: 0 },
        animate: { translateX: 10 },
        duration: 50,
        loop: true,
        yoyo: true,
    },
    jello: {
        initial: { skewX: 0, skewY: 0 },
        animate: { skewX: 12, skewY: 12 },
        duration: 300,
        loop: true,
        yoyo: true,
        easing: 'easeInOut',
    },
    flip: {
        initial: { rotateX: 0 },
        animate: { rotateX: 180 },
        duration: 600,
        easing: 'easeInOut',
    },
    lightSpeedIn: {
        initial: { translateX: screenWidth, opacity: 0, skewX: -30 },
        animate: { translateX: 0, opacity: 1, skewX: 0 },
        duration: 500,
        easing: 'easeOut',
    },
    lightSpeedOut: {
        initial: { translateX: 0, opacity: 1, skewX: 0 },
        animate: { translateX: screenWidth, opacity: 0, skewX: 30 },
        duration: 500,
        easing: 'easeIn',
    },
};

export const EASING_FUNCTIONS: Record<EasingType, any> = {
    linear: Easing.linear,
    ease: Easing.ease,
    easeIn: Easing.in(Easing.ease),
    easeOut: Easing.out(Easing.ease),
    easeInOut: Easing.inOut(Easing.ease),
    bounce: Easing.bounce,
    elastic: Easing.elastic(4),
    back: Easing.back(1.5),
    cubic: Easing.bezier(0.4, 0, 0.2, 1),
};