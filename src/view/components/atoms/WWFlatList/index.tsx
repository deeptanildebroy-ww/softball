import React, { useState, useRef, useMemo } from 'react';
import { FlatList, RefreshControl, StyleSheet, FlatListProps, View, Animated, Dimensions, DimensionValue } from 'react-native';
import { WWActivityIndicator } from '../WWActivityIndicator';
import { WWView } from '../WWView';
import { WWText } from '../WWText';
import { WWLinearGradient } from '../WWLinearGradient';
import { useColor } from '../../../../model';

const { height: screenHeight } = Dimensions.get('window');

interface WWFlatListProps<T> extends Omit<FlatListProps<T>, 'data' | 'renderItem' | 'keyExtractor' | 'onRefresh' | 'onEndReached' | 'showsVerticalScrollIndicator' | 'showsHorizontalScrollIndicator'> {
    data: T[];
    renderItem: ({ item, index }: { item: T; index: number }) => React.JSX.Element;
    keyExtractor?: (item: T, index: number) => string;
    onRefresh?: () => void;
    onEndReached?: () => void;
    isLoading?: boolean;
    isRefreshing?: boolean;
    isPaginating?: boolean;
    contentContainerStyle?: any;
    ListEmptyComponent?: React.JSX.Element;
    showsVerticalScrollIndicator?: boolean;
    numColumns?: number;
    onScroll?: (event: any) => void;
    ListHeaderComponent?: React.ReactElement | null;
    
    // Custom scroll indicator props (matching WWScrollView)
    showCustomScrollIndicator?: boolean;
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
    viewHeight?: DimensionValue | undefined;
}

export function WWFlatList<T>({
    data,
    renderItem,
    keyExtractor,
    onRefresh,
    onEndReached,
    isLoading = false,
    isRefreshing = false,
    isPaginating,
    contentContainerStyle,
    ListEmptyComponent,
    showsVerticalScrollIndicator = false,
    numColumns,
    onScroll,
    ListHeaderComponent,
    
    // Custom indicator props (matching WWScrollView defaults)
    showCustomScrollIndicator = false,
    indicatorColors = ['#15AE99', '#A6E4DC'],
    indicatorTrackColor = 'rgba(0, 0, 0, 0.08)',
    indicatorWidth = 4,
    trackWidth = 10,
    borderRadius = 5,
    trackPadding = 2,
    indicatorOpacity = 0.85,
    trackOpacity = 0.4,
    autoHideDelay = 1500,
    horizontal = false,
    viewHeight = undefined,
    ...restProps
}: WWFlatListProps<T>) {

    const colors = useColor();
    const flatListRef = useRef<FlatList>(null);
    const scrollY = useRef(new Animated.Value(0)).current;
    const indicatorOpacityAnim = useRef(new Animated.Value(0)).current;
    const hideTimer = useRef<NodeJS.Timeout | null>(null);
    
    const [contentHeight, setContentHeight] = useState(0);
    const [containerHeight, setContainerHeight] = useState(0);
    const [isScrolling, setIsScrolling] = useState(false);
    const [isDragging, setIsDragging] = useState(false);

    // Ref to track if onEndReached has been called
    const onEndReachedCalledDuringMomentum = useRef(true);

    // Convert indicatorColors to gradient array (same logic as WWScrollView)
    const gradientColors = useMemo(
        () => (Array.isArray(indicatorColors) ? indicatorColors : [indicatorColors, indicatorColors]),
        [indicatorColors]
    );

    const isInitialLoading = isLoading && data?.length === 0;
    const showPaginating = typeof isPaginating === 'boolean'
        ? isPaginating
        : (isLoading && data?.length > 0);
    const showNoData = !isLoading && !isRefreshing && !showPaginating && data?.length === 0;

    const showIndicator = showCustomScrollIndicator && contentHeight > containerHeight;

    // Clear any existing timeout when user starts interacting
    const clearHideTimeout = () => {
        if (hideTimer.current) {
            clearTimeout(hideTimer.current);
            hideTimer.current = null;
        }
    };

    // Set timeout to hide indicator
    const setHideTimeout = () => {
        clearHideTimeout();
        hideTimer.current = setTimeout(() => {
            setIsScrolling(false);
        }, autoHideDelay);
    };

    const handleScrollBegin = () => {
        clearHideTimeout();
        setIsDragging(true);
        setIsScrolling(true);
        onEndReachedCalledDuringMomentum.current = false;
    };

    const handleScrollEnd = () => {
        setIsDragging(false);
        setHideTimeout();
    };

    const handleScroll = (event: any) => {
        if (showIndicator) {
            const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
            const scrollPosition = horizontal ? contentOffset.x : contentOffset.y;
            const contentLength = horizontal ? contentSize.width : contentSize.height;
            const containerLength = horizontal ? layoutMeasurement.width : layoutMeasurement.height;
            
            // Update scroll position
            scrollY.setValue(scrollPosition);
            
            // Handle scrolling state for auto-hide
            if (!isDragging) {
                setIsScrolling(true);
                clearHideTimeout();
            }
            
            setContentHeight(contentLength);
            setContainerHeight(containerLength);
        }
        
        // Call original onScroll
        onScroll?.(event);
    };

    const handleMomentumScrollEnd = () => {
        if (!isDragging) {
            setHideTimeout();
        }
        onEndReachedCalledDuringMomentum.current = false;
    };

    const handleContentSizeChange = (width: number, height: number) => {
        if (showCustomScrollIndicator) {
            setContentHeight(horizontal ? width : height);
        }
    };

    const handleLayout = (event: any) => {
        if (showCustomScrollIndicator) {
            const { width, height } = event.nativeEvent.layout;
            setContainerHeight(horizontal ? width : height);
        }
    };

    // Fixed onEndReached handler
    const handleOnEndReached = () => {
        console.log("🎯 WWFlatList onEndReached called", {
            onEndReachedCalledDuringMomentum: onEndReachedCalledDuringMomentum.current,
            hasOnEndReached: !!onEndReached,
            dataLength: data.length
        });

        if (!onEndReachedCalledDuringMomentum.current && onEndReached) {
            console.log("✅ Calling parent onEndReached");
            onEndReached();
            onEndReachedCalledDuringMomentum.current = true;
        } else {
            console.log("⚠️ Skipping onEndReached call");
        }
    };

    if (isInitialLoading) {
        return (
            <WWView style={styles.loaderContainer}>
                <WWActivityIndicator color={colors.primaryIndigo100} />
            </WWView>
        );
    }

    const flatListProps = {
        ref: flatListRef,
        onScroll: handleScroll,
        onContentSizeChange: handleContentSizeChange,
        onLayout: handleLayout,
        onScrollBeginDrag: handleScrollBegin,
        onScrollEndDrag: handleScrollEnd,
        onMomentumScrollBegin: () => {
            onEndReachedCalledDuringMomentum.current = false;
        },
        onMomentumScrollEnd: handleMomentumScrollEnd,
        scrollEventThrottle: 16,
        data,
        numColumns,
        renderItem,
        keyExtractor: keyExtractor ?? ((_, index) => index.toString()),
        contentContainerStyle,
        showsVerticalScrollIndicator: showCustomScrollIndicator ? false : showsVerticalScrollIndicator,
        showsHorizontalScrollIndicator: false,
        refreshControl: onRefresh ? (
            <RefreshControl 
                refreshing={isRefreshing} 
                onRefresh={onRefresh}
                tintColor={colors.backgroundSlide10}
                colors={[colors.primaryIndigo100]}
            />
        ) : undefined,
        onEndReached: handleOnEndReached,
        onEndReachedThreshold: 0.3,
        ListHeaderComponent,
        ListFooterComponent: showPaginating ? (
            <WWView style={styles.footerLoader}>
                <WWActivityIndicator color={colors.primaryIndigo100} />
            </WWView>
        ) : null,
        ListEmptyComponent: showNoData ? (
            ListEmptyComponent || (
                <WWView style={styles.emptyContainer}>
                    {/* <WWActivityIndicator style={{ opacity: 0 }} /> */}
                    <WWView>
                        <WWText style={styles.emptyText}>No data found</WWText>
                    </WWView>
                </WWView>
            )
        ) : null,
        ...restProps
    };

    // Calculate indicator position and size (same logic as WWScrollView)
    const indicatorLength = Math.max((containerHeight / contentHeight) * containerHeight, 35);

    const indicatorPosition = scrollY.interpolate({
        inputRange: [0, Math.max(contentHeight - containerHeight, 1)],
        outputRange: [5, containerHeight - indicatorLength - 5],
        extrapolate: 'clamp',
    });

    // Show indicator when content is larger than container and either not auto-hide or currently scrolling
    const shouldShowIndicator = showIndicator && (!isScrolling === false || isScrolling);

    return (
        <View style={{ flex: 1, height:viewHeight }}>
            <FlatList {...flatListProps} />
            
            {shouldShowIndicator && (
                <View style={[
                    styles.scrollIndicatorTrack,
                    {
                        backgroundColor: indicatorTrackColor,
                        width: trackWidth,
                        right: trackPadding,
                        borderRadius,
                        opacity: trackOpacity,
                    }
                ]} />
            )}
            
            {shouldShowIndicator && (
                <Animated.View
                    style={[
                        styles.scrollIndicator,
                        {
                            width: indicatorWidth,
                            height: indicatorLength,
                            right: trackPadding + (trackWidth - indicatorWidth) / 2,
                            borderRadius,
                            opacity: indicatorOpacity,
                            overflow: 'hidden',
                            shadowColor: gradientColors[0] || '#000',
                            shadowOffset: { width: 0, height: 1 },
                            shadowOpacity: 0.2,
                            shadowRadius: 2,
                            elevation: 3,
                            transform: [{ translateY: indicatorPosition }],
                        }
                    ]}
                >
                    <WWLinearGradient
                        colors={gradientColors}
                        direction="bottom"
                        style={{
                            flex: 1,
                            borderRadius,
                        }}
                    />
                </Animated.View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    loaderContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    footerLoader: {
        paddingVertical: 16,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 40
    },
    emptyText: {
        fontSize: 16,
        color: '#888',
        textAlign: 'center'
    },
    scrollIndicatorTrack: {
        position: 'absolute',
        top: 5,
        bottom: 5,
    },
    scrollIndicator: {
        position: 'absolute',
        top: 5,
    },
});