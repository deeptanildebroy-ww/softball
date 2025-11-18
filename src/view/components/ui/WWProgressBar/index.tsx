import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import {
  Text,
  View,
  Animated,
  Dimensions,
  StyleSheet,
  ViewStyle,
  TextStyle,
  Easing,
  LayoutChangeEvent,
} from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ==================== TYPES ====================

type ProgressBarType = 'shake' | 'smooth' | 'gradient' | 'pulse';

type AnimationEasing = 
  | 'linear'
  | 'ease'
  | 'easeIn'
  | 'easeOut'
  | 'easeInOut'
  | 'bounce'
  | 'elastic';

interface WWProgressBarProps {
  /** Progress percentage (0-100) */
  progress?: number;
  /** Animation type */
  type?: ProgressBarType;
  /** Hide the progress bar */
  isHidden?: boolean;
  /** Bar height */
  height?: number;
  /** Border radius */
  borderRadius?: number;
  /** Progress bar color */
  progressColor?: string;
  /** Background color of the container */
  containerColor?: string;
  /** Show percentage text */
  showText?: boolean;
  /** Text color */
  textColor?: string;
  /** Text font size */
  textSize?: number;
  /** Animation duration in ms */
  duration?: number;
  /** Animation delay in ms */
  delay?: number;
  /** Animation easing */
  easing?: AnimationEasing;
  /** Enable gradient effect */
  enableGradient?: boolean;
  /** Gradient colors */
  gradientColors?: string[];
  /** Custom container style */
  containerStyle?: ViewStyle;
  /** Custom progress bar style */
  progressStyle?: ViewStyle;
  /** Custom text style */
  textStyle?: TextStyle;
  /** Callback when animation completes */
  onAnimationComplete?: () => void;
  /** Enable striped pattern */
  enableStripes?: boolean;
  /** Stripe animation speed */
  stripeSpeed?: number;
}

// ==================== UTILITY FUNCTIONS ====================

const getEasingFunction = (easing: AnimationEasing): ((value: number) => number) => {
  const easingMap: Record<AnimationEasing, (value: number) => number> = {
    linear: Easing.linear,
    ease: Easing.ease,
    easeIn: Easing.in(Easing.ease),
    easeOut: Easing.out(Easing.ease),
    easeInOut: Easing.inOut(Easing.ease),
    bounce: Easing.bounce,
    elastic: Easing.elastic(2),
  };
  return easingMap[easing];
};

const clamp = (value: number, min: number, max: number): number => {
  return Math.min(Math.max(value, min), max);
};

// ==================== SUB-COMPONENTS ====================

interface ShakeProgressBarProps {
  progress: number;
  height: number;
  borderRadius: number;
  progressColor: string;
  duration: number;
  delay: number;
  onComplete?: () => void;
  progressStyle?: ViewStyle;
  enableGradient?: boolean;
  gradientColors?: string[];
}

const ShakeProgressBar: React.FC<ShakeProgressBarProps> = ({
  progress,
  height,
  borderRadius,
  progressColor,
  duration,
  delay,
  onComplete,
  progressStyle,
  enableGradient,
  gradientColors,
}) => {
  const barWidth = useRef(new Animated.Value(0)).current;
  const [containerWidth, setContainerWidth] = useState(SCREEN_WIDTH);

  const finalWidth = useMemo(() => {
    return (containerWidth * clamp(progress, 0, 100)) / 100;
  }, [progress, containerWidth]);

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout;
    setContainerWidth(width);
  }, []);

  useEffect(() => {
    const animation = Animated.spring(barWidth, {
      toValue: finalWidth,
      bounciness: 10,
      speed: 5,
      useNativeDriver: false,
      delay,
    });

    animation.start(({ finished }) => {
      if (finished && onComplete) {
        onComplete();
      }
    });

    return () => animation.stop();
  }, [finalWidth, delay, onComplete]);

  return (
    <View onLayout={handleLayout} style={{ width: '100%' }}>
      <Animated.View
        style={[
          {
            backgroundColor: progressColor,
            height,
            borderRadius,
          },
          progressStyle,
          { width: barWidth },
        ]}
      />
    </View>
  );
};

interface SmoothProgressBarProps {
  progress: number;
  height: number;
  borderRadius: number;
  progressColor: string;
  duration: number;
  delay: number;
  easing: AnimationEasing;
  showText: boolean;
  textColor: string;
  textSize: number;
  textStyle?: TextStyle;
  onComplete?: () => void;
  progressStyle?: ViewStyle;
}

const SmoothProgressBar: React.FC<SmoothProgressBarProps> = ({
  progress,
  height,
  borderRadius,
  progressColor,
  duration,
  delay,
  easing,
  showText,
  textColor,
  textSize,
  textStyle,
  onComplete,
  progressStyle,
}) => {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const [displayPercent, setDisplayPercent] = useState(0);

  useEffect(() => {
    const listener = animatedValue.addListener(({ value }) => {
      setDisplayPercent(Math.round(clamp(value, 0, 100)));
    });

    const animation = Animated.timing(animatedValue, {
      toValue: clamp(progress, 0, 100),
      duration,
      delay,
      easing: getEasingFunction(easing),
      useNativeDriver: false,
    });

    animation.start(({ finished }) => {
      if (finished && onComplete) {
        onComplete();
      }
    });

    return () => {
      animatedValue.removeListener(listener);
      animation.stop();
    };
  }, [progress, duration, delay, easing, onComplete]);

  const widthInterpolation = animatedValue.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.smoothContainer}>
      <Animated.View
        style={[
          {
            height,
            borderRadius,
            backgroundColor: progressColor,
            width: widthInterpolation,
          },
          progressStyle,
        ]}
      />
      {showText && (
        <Text
          style={[
            styles.percentText,
            {
              color: textColor,
              fontSize: textSize,
            },
            textStyle,
          ]}
        >
          {displayPercent}%
        </Text>
      )}
    </View>
  );
};

interface PulseProgressBarProps {
  progress: number;
  height: number;
  borderRadius: number;
  progressColor: string;
  duration: number;
  delay: number;
  onComplete?: () => void;
  progressStyle?: ViewStyle;
}

const PulseProgressBar: React.FC<PulseProgressBarProps> = ({
  progress,
  height,
  borderRadius,
  progressColor,
  duration,
  delay,
  onComplete,
  progressStyle,
}) => {
  const barWidth = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const [containerWidth, setContainerWidth] = useState(SCREEN_WIDTH);

  const finalWidth = useMemo(() => {
    return (containerWidth * clamp(progress, 0, 100)) / 100;
  }, [progress, containerWidth]);

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout;
    setContainerWidth(width);
  }, []);

  useEffect(() => {
    // Reset animated values
    barWidth.setValue(0);
    pulseAnim.setValue(1);

    const widthAnimation = Animated.timing(barWidth, {
      toValue: finalWidth,
      duration,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });

    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
      ])
    );

    widthAnimation.start(({ finished }) => {
      if (finished && onComplete) {
        onComplete();
      }
    });

    pulseAnimation.start();

    return () => {
      widthAnimation.stop();
      pulseAnimation.stop();
    };
  }, [finalWidth, duration, delay, onComplete]);

  const scaleY = pulseAnim.interpolate({
    inputRange: [1, 1.05],
    outputRange: [1, 1.05],
  });

  return (
    <View onLayout={handleLayout} style={{ width: '100%' }}>
      <Animated.View
        style={[
          {
            backgroundColor: progressColor,
            height,
            borderRadius,
          },
          progressStyle,
          { 
            width: barWidth,
            transform: [{ scaleY: scaleY }],
          },
        ]}
      />
    </View>
  );
};

interface GradientProgressBarProps {
  progress: number;
  height: number;
  borderRadius: number;
  duration: number;
  delay: number;
  gradientColors: string[];
  showText: boolean;
  textColor: string;
  textSize: number;
  textStyle?: TextStyle;
  onComplete?: () => void;
  progressStyle?: ViewStyle;
}

const GradientProgressBar: React.FC<GradientProgressBarProps> = ({
  progress,
  height,
  borderRadius,
  duration,
  delay,
  gradientColors,
  showText,
  textColor,
  textSize,
  textStyle,
  onComplete,
  progressStyle,
}) => {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const [displayPercent, setDisplayPercent] = useState(0);

  useEffect(() => {
    const listener = animatedValue.addListener(({ value }) => {
      setDisplayPercent(Math.round(clamp(value, 0, 100)));
    });

    const animation = Animated.timing(animatedValue, {
      toValue: clamp(progress, 0, 100),
      duration,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });

    animation.start(({ finished }) => {
      if (finished && onComplete) {
        onComplete();
      }
    });

    return () => {
      animatedValue.removeListener(listener);
      animation.stop();
    };
  }, [progress, duration, delay, onComplete]);

  const widthInterpolation = animatedValue.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  // Create gradient effect with multiple colored segments
  const gradientSegments = gradientColors.map((color, index) => {
    const segmentWidth = `${100 / gradientColors.length}%`;
    return (
      <View
        key={index}
        style={{
          backgroundColor: color,
          width: segmentWidth,
          height: '100%',
        }}
      />
    );
  });

  return (
    <View style={styles.smoothContainer}>
      <Animated.View
        style={[
          {
            height,
            borderRadius,
            width: widthInterpolation,
            overflow: 'hidden',
            flexDirection: 'row',
          },
          progressStyle,
        ]}
      >
        {gradientSegments}
      </Animated.View>
      {showText && (
        <Text
          style={[
            styles.percentText,
            {
              color: textColor,
              fontSize: textSize,
            },
            textStyle,
          ]}
        >
          {displayPercent}%
        </Text>
      )}
    </View>
  );
};

// ==================== MAIN COMPONENT ====================

const WWProgressBar: React.FC<WWProgressBarProps> = ({
  progress = 0,
  type = 'smooth',
  isHidden = false,
  height = 10,
  borderRadius = 20,
  progressColor = '#005d83',
  containerColor = '#e0e0e0',
  showText = false,
  textColor = '#000000',
  textSize = 10,
  duration = 1000,
  delay = 0,
  easing = 'easeOut',
  enableGradient = false,
  gradientColors = ['#005d83', '#0088cc', '#00aaff'],
  containerStyle,
  progressStyle,
  textStyle,
  onAnimationComplete,
  enableStripes = false,
  stripeSpeed = 1000,
}) => {
  if (isHidden) return null;

  const renderProgressBar = () => {
    switch (type) {
      case 'shake':
        return (
          <ShakeProgressBar
            progress={progress}
            height={height}
            borderRadius={borderRadius}
            progressColor={progressColor}
            duration={duration}
            delay={delay}
            onComplete={onAnimationComplete}
            progressStyle={progressStyle}
            enableGradient={enableGradient}
            gradientColors={gradientColors}
          />
        );

      case 'pulse':
        return (
          <PulseProgressBar
            progress={progress}
            height={height}
            borderRadius={borderRadius}
            progressColor={progressColor}
            duration={duration}
            delay={delay}
            onComplete={onAnimationComplete}
            progressStyle={progressStyle}
          />
        );

      case 'gradient':
        return (
          <GradientProgressBar
            progress={progress}
            height={height}
            borderRadius={borderRadius}
            duration={duration}
            delay={delay}
            gradientColors={gradientColors}
            showText={showText}
            textColor={textColor}
            textSize={textSize}
            textStyle={textStyle}
            onComplete={onAnimationComplete}
            progressStyle={progressStyle}
          />
        );

      case 'smooth':
      default:
        return (
          <SmoothProgressBar
            progress={progress}
            height={height}
            borderRadius={borderRadius}
            progressColor={progressColor}
            duration={duration}
            delay={delay}
            easing={easing}
            showText={showText}
            textColor={textColor}
            textSize={textSize}
            textStyle={textStyle}
            onComplete={onAnimationComplete}
            progressStyle={progressStyle}
          />
        );
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          height,
          borderRadius,
          backgroundColor: containerColor,
        },
        containerStyle,
      ]}
    >
      {renderProgressBar()}
    </View>
  );
};

// ==================== STYLES ====================

const styles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
    position: 'relative',
  },
  smoothContainer: {
    width: '100%',
    position: 'relative',
    justifyContent: 'center',
  },
  percentText: {
    position: 'absolute',
    alignSelf: 'center',
    fontWeight: '600',
    zIndex: 1,
  },
});

export default WWProgressBar;

// ==================== USAGE EXAMPLES ====================

/*
// Basic smooth progress bar
<WWProgressBar 
  progress={75} 
  type="smooth" 
  showText={true}
/>

// Shake animation with custom colors
<WWProgressBar 
  progress={60} 
  type="shake" 
  progressColor="#4CAF50"
  containerColor="#e8f5e9"
  height={15}
/>

// Pulse effect
<WWProgressBar 
  progress={80} 
  type="pulse" 
  progressColor="#FF5722"
  duration={1500}
/>

// Gradient progress bar
<WWProgressBar 
  progress={90} 
  type="gradient" 
  gradientColors={['#667eea', '#764ba2', '#f093fb']}
  showText={true}
  height={20}
/>

// With callback
<WWProgressBar 
  progress={100} 
  type="smooth" 
  duration={2000}
  onAnimationComplete={() => console.log('Animation completed!')}
/>

// Custom styling
<WWProgressBar 
  progress={50} 
  type="smooth"
  containerStyle={{ marginVertical: 10 }}
  progressStyle={{ shadowColor: '#000', shadowOpacity: 0.2 }}
  textStyle={{ fontWeight: 'bold' }}
/>

// Multiple progress bars with different animations
<View style={{ padding: 20, gap: 20 }}>
  <WWProgressBar 
    progress={25} 
    type="smooth" 
    progressColor="#FF6B6B"
    showText={true}
  />
  <WWProgressBar 
    progress={50} 
    type="shake" 
    progressColor="#4ECDC4"
  />
  <WWProgressBar 
    progress={75} 
    type="pulse" 
    progressColor="#45B7D1"
  />
  <WWProgressBar 
    progress={100} 
    type="gradient" 
    gradientColors={['#667eea', '#764ba2', '#f093fb']}
    showText={true}
  />
</View>
*/