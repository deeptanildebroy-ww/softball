import React, { useState, useRef, ReactNode, useEffect, useMemo } from 'react';
import {
    ScrollView,
    View,
    Animated,
    ScrollViewProps,
    ViewStyle,
} from 'react-native';
import { WWLinearGradient } from '../WWLinearGradient';

interface WWScrollViewProps extends Omit<ScrollViewProps, 'showsVerticalScrollIndicator' | 'showsHorizontalScrollIndicator'> {
    children: ReactNode;
    showIndicator?: boolean;
    autoHide?: boolean;
    indicatorColors?: string[] | string;
    indicatorTrackColor?: string;
    indicatorWidth?: number;
    trackWidth?: number;
    borderRadius?: number;
    trackPadding?: number;
    indicatorOpacity?: number;
    trackOpacity?: number;
    autoHideDelay?: number;
    horizontal?: boolean;
}

export const WWScrollView: React.FC<WWScrollViewProps> = ({
    children,
    showIndicator = true,
    autoHide = true,
    indicatorColors = ['#233ACC', '#3850E4','#586EF6'],
    indicatorTrackColor = 'rgba(0, 0, 0, 0.08)',
    indicatorWidth = 4,
    trackWidth = 10,
    borderRadius = 5,
    trackPadding = 2,
    indicatorOpacity = 0.85,
    trackOpacity = 0.4,
    autoHideDelay = 1500,
    horizontal = false,
    ...scrollViewProps
}) => {
    const scrollValue = useRef(new Animated.Value(0)).current;
    const [contentSize, setContentSize] = useState(1);
    const [containerSize, setContainerSize] = useState(0);
    const [isScrolling, setIsScrolling] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const scrollTimeout = useRef<NodeJS.Timeout | null>(null);

    const gradientColors = useMemo(
        () => (Array.isArray(indicatorColors) ? indicatorColors : [indicatorColors, indicatorColors]),
        [indicatorColors]
    );

    const indicatorLength = Math.max((containerSize / contentSize) * containerSize, 35);

    const indicatorPosition = scrollValue.interpolate({
        inputRange: [0, Math.max(contentSize - containerSize, 1)],
        outputRange: [5, containerSize - indicatorLength - 5],
        extrapolate: 'clamp',
    });

    // Clear any existing timeout when user starts interacting
    const clearHideTimeout = () => {
        if (scrollTimeout.current) {
            clearTimeout(scrollTimeout.current);
            scrollTimeout.current = null;
        }
    };

    // Set timeout to hide indicator
    const setHideTimeout = () => {
        clearHideTimeout();
        scrollTimeout.current = setTimeout(() => {
            setIsScrolling(false);
        }, autoHideDelay);
    };

    const handleScrollBegin = () => {
        if (autoHide) {
            clearHideTimeout(); // Clear any existing timeout
            setIsDragging(true);
            setIsScrolling(true);
        }
    };

    const handleScrollEnd = () => {
        if (autoHide) {
            setIsDragging(false);
            setHideTimeout(); // Set new timeout
        }
    };

    // Handle scroll events (for momentum scrolling detection)
    const handleScroll = () => {
        if (autoHide && !isDragging) {
            // If not dragging but scrolling (momentum), show indicator
            setIsScrolling(true);
            clearHideTimeout();
        }
    };

    // Handle momentum scroll end
    const handleMomentumScrollEnd = () => {
        if (autoHide && !isDragging) {
            setHideTimeout();
        }
    };

    useEffect(() => {
        return () => {
            clearHideTimeout();
        };
    }, []);

    // Show indicator when:
    // 1. showIndicator is true
    // 2. Content is larger than container
    // 3. Either autoHide is false OR user is currently scrolling
    const shouldShowIndicator =
        showIndicator && contentSize > containerSize && (!autoHide || isScrolling);

    const trackStyle: ViewStyle = useMemo(
        () =>
            horizontal
                ? {
                    position: 'absolute',
                    left: 5,
                    right: 5,
                    bottom: trackPadding,
                    height: trackWidth,
                    backgroundColor: indicatorTrackColor,
                    borderRadius,
                    opacity: trackOpacity,
                }
                : {
                    position: 'absolute',
                    right: trackPadding,
                    top: 5,
                    bottom: 5,
                    width: trackWidth,
                    backgroundColor: indicatorTrackColor,
                    borderRadius,
                    opacity: trackOpacity,
                },
        [horizontal, trackPadding, trackWidth, indicatorTrackColor, borderRadius, trackOpacity]
    );

    const indicatorStyle: ViewStyle = useMemo(
        () =>
            horizontal
                ? {
                    position: 'absolute',
                    bottom: trackPadding + (trackWidth - indicatorWidth) / 2,
                    height: indicatorWidth,
                    width: indicatorLength,
                    borderRadius,
                    opacity: indicatorOpacity,
                    overflow: 'hidden',
                    shadowColor: gradientColors?.[0] || '#000',
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.2,
                    shadowRadius: 2,
                    elevation: 3,
                }
                : {
                    position: 'absolute',
                    right: trackPadding + (trackWidth - indicatorWidth) / 2,
                    width: indicatorWidth,
                    height: indicatorLength,
                    borderRadius,
                    opacity: indicatorOpacity,
                    overflow: 'hidden',
                    shadowColor: gradientColors?.[0] || '#000',
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.2,
                    shadowRadius: 2,
                    elevation: 3,
                },
        [
            horizontal,
            trackPadding,
            trackWidth,
            indicatorWidth,
            indicatorLength,
            borderRadius,
            indicatorOpacity,
            gradientColors,
        ]
    );

    return (
        <View style={{ flex: 1 }}>
            <ScrollView
                {...scrollViewProps}
                horizontal={horizontal}
                showsVerticalScrollIndicator={false}
                showsHorizontalScrollIndicator={false}
                onContentSizeChange={(w, h) => setContentSize(horizontal ? w : h)}
                onLayout={(e) => setContainerSize(horizontal ? e.nativeEvent.layout.width : e.nativeEvent.layout.height)}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: horizontal ? { x: scrollValue } : { y: scrollValue } } }],
                    {
                        useNativeDriver: false,
                        listener: handleScroll, // Add scroll listener
                    }
                )}
                onScrollBeginDrag={handleScrollBegin}
                onScrollEndDrag={handleScrollEnd}
                onMomentumScrollBegin={() => {
                    // When momentum scrolling starts, ensure indicator is visible
                    if (autoHide) {
                        clearHideTimeout();
                        setIsScrolling(true);
                    }
                }}
                onMomentumScrollEnd={handleMomentumScrollEnd}
                scrollEventThrottle={16}
            >
                {children}
            </ScrollView>

            {shouldShowIndicator && <View style={trackStyle} />}

            {shouldShowIndicator && (
                <Animated.View
                    style={[
                        indicatorStyle,
                        horizontal ? { left: indicatorPosition } : { top: indicatorPosition },
                    ]}
                >
                    <WWLinearGradient
                        colors={gradientColors}
                        direction={horizontal ? 'left' : 'bottom'}
                        style={{
                            flex: 1,
                            borderRadius,
                            flexDirection: horizontal ? 'row' : 'column',
                        }}
                    />
                </Animated.View>
            )}
        </View>
    );
};
