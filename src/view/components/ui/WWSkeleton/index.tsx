import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, Animated, ViewStyle, StyleProp, DimensionValue } from 'react-native';

type AnimationDirection = 'leftToRight' | 'rightToLeft' | 'topToBottom' | 'bottomToTop' | 'diagonal';

export interface WWSkeletonProps {
    width?: DimensionValue;
    height?: DimensionValue;
    borderRadius?: number;
    style?: StyleProp<ViewStyle>;
    backgroundColor?: string;
    highlightColor?: string;
    duration?: number;
    direction?: AnimationDirection;
    shimmerWidth?: number;
}

export const WWSkeleton: React.FC<WWSkeletonProps> = ({
    width = '100%',
    height = 20,
    borderRadius = 4,
    style,
    backgroundColor = '#e0e0e0',
    highlightColor = '#f5f5f5',
    duration = 1200,
    direction = 'leftToRight',
    shimmerWidth = 350,
}) => {
    const animatedValue = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const animation = Animated.loop(
            Animated.sequence([
                Animated.timing(animatedValue, {
                    toValue: 1,
                    duration: duration,
                    useNativeDriver: true,
                }),
                Animated.timing(animatedValue, {
                    toValue: 0,
                    duration: duration,
                    useNativeDriver: true,
                }),
            ])
        );

        animation.start();

        return () => animation.stop();
    }, [animatedValue, duration]);

    // Dynamic transform based on direction
    const getTransform = () => {
        switch (direction) {
            case 'leftToRight':
                return [
                    {
                        translateX: animatedValue.interpolate({
                            inputRange: [0, 1],
                            outputRange: [-shimmerWidth, shimmerWidth],
                        }),
                    },
                ];
            case 'rightToLeft':
                return [
                    {
                        translateX: animatedValue.interpolate({
                            inputRange: [0, 1],
                            outputRange: [shimmerWidth, -shimmerWidth],
                        }),
                    },
                ];
            case 'topToBottom':
                return [
                    {
                        translateY: animatedValue.interpolate({
                            inputRange: [0, 1],
                            outputRange: [-shimmerWidth, shimmerWidth],
                        }),
                    },
                ];
            case 'bottomToTop':
                return [
                    {
                        translateY: animatedValue.interpolate({
                            inputRange: [0, 1],
                            outputRange: [shimmerWidth, -shimmerWidth],
                        }),
                    },
                ];
            case 'diagonal':
                return [
                    {
                        translateX: animatedValue.interpolate({
                            inputRange: [0, 1],
                            outputRange: [-shimmerWidth, shimmerWidth],
                        }),
                    },
                    {
                        translateY: animatedValue.interpolate({
                            inputRange: [0, 1],
                            outputRange: [-shimmerWidth / 2, shimmerWidth / 2],
                        }),
                    },
                ];
            default:
                return [
                    {
                        translateX: animatedValue.interpolate({
                            inputRange: [0, 1],
                            outputRange: [-shimmerWidth, shimmerWidth],
                        }),
                    },
                ];
        }
    };

    const opacity = animatedValue.interpolate({
        inputRange: [0, 0.5, 1],
        outputRange: [0.3, 1, 0.3],
    });

    return (
        <View
            style={[
                styles.container,
                {
                    width,
                    height,
                    borderRadius,
                    backgroundColor,
                } as ViewStyle,
                style,
            ]}
        >
            <Animated.View
                style={[
                    styles.shimmer,
                    {
                        backgroundColor: highlightColor,
                        opacity,
                        transform: getTransform(),
                    },
                ]}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        overflow: 'hidden',
    },
    shimmer: {
        width: '100%',
        height: '100%',
    },
});


// usage
{/* <View style={styles.container}>
    <WWSkeleton
        width={100}
        height={100}
        borderRadius={50}
        direction="rightToLeft"
    />
    <WWSkeleton width="80%" height={50} />
    <WWSkeleton width="60%" height={20} style={{ marginTop: 8 }} />
    <WWSkeleton width="90%" height={20} style={{ marginTop: 8 }} />
</View> */}