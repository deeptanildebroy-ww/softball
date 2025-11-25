// SwappableFlatList.tsx
import React, { useState, useCallback, useRef, memo } from 'react';
import {
  View,
  StyleSheet,
  Text,
  LayoutAnimation,
  Platform,
  UIManager,
  Vibration,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import DraggableFlatList, {
  RenderItemParams,
  ScaleDecorator,
  ShadowDecorator,
  OpacityDecorator,
} from 'react-native-draggable-flatlist';
import Animated, {
  useAnimatedStyle,
  withSpring,
  useSharedValue,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// ============== TYPES ==============
export interface SwappableItem {
  id: string;
  title: string;
  position: number;
  [key: string]: any; // Allow additional properties
}

export interface SwappableFlatListProps<T extends SwappableItem> {
  data: T[];
  onDataChange: (newData: T[]) => void;
  renderItem: (params: RenderItemParams<T> & {
    swapIndicator?: boolean;
    dragStartIndex?: number | null;
  }) => React.ReactElement;
  keyExtractor?: (item: T, index: number) => string;
  enableHapticFeedback?: boolean;
  enableSwapAnimation?: boolean;
  swapThreshold?: number; // Minimum drag distance to trigger swap (in pixels)
  headerComponent?: React.ReactElement | null;
  footerComponent?: React.ReactElement | null;
  emptyComponent?: React.ReactElement | null;
  containerStyle?: any;
  contentContainerStyle?: any;
  activationDistance?: number;
  autoscrollThreshold?: number;
  autoscrollSpeed?: number;
  onSwapStart?: (fromIndex: number) => void;
  onSwapComplete?: (fromIndex: number, toIndex: number) => void;
  onSwapCancel?: () => void;
  debug?: boolean;
}

// ============== MAIN COMPONENT ==============
function SwappableFlatList<T extends SwappableItem>({
  data,
  onDataChange,
  renderItem,
  keyExtractor = (item) => item.id,
  enableHapticFeedback = true,
  enableSwapAnimation = true,
  swapThreshold = 50,
  headerComponent,
  footerComponent,
  emptyComponent,
  containerStyle,
  contentContainerStyle,
  activationDistance = 120,
  autoscrollThreshold = 100,
  autoscrollSpeed = 200,
  onSwapStart,
  onSwapComplete,
  onSwapCancel,
  debug = false,
}: SwappableFlatListProps<T>) {

  // ============== STATE ==============
  const [localData, setLocalData] = useState<T[]>(data);
  const dragStartIndexRef = useRef<number | null>(null);
  const releaseIndexRef = useRef<number | null>(null);
  const isDraggingRef = useRef<boolean>(false);

  // ============== HAPTIC FEEDBACK ==============
  const triggerHaptic = useCallback((type: 'light' | 'medium' | 'heavy' = 'light') => {
    if (!enableHapticFeedback) return;

    if (Platform.OS === 'ios') {
      const impact = require('react-native').Haptic || require('expo-haptics');
      if (impact?.impactAsync) {
        const impactStyle = {
          light: 'light',
          medium: 'medium',
          heavy: 'heavy',
        }[type];
        impact.impactAsync(impactStyle);
      }
    } else {
      // Android vibration
      const duration = { light: 10, medium: 20, heavy: 30 }[type];
      Vibration.vibrate(duration);
    }
  }, [enableHapticFeedback]);

  // ============== SWAP LOGIC ==============
  const performSwap = useCallback((fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) {
      if (debug) console.log('⏭️ No swap - same index');
      onSwapCancel?.();
      return;
    }

    if (debug) {
      console.log(`🔄 SWAP INITIATED:`);
      console.log(`   From [${fromIndex}]: ${localData[fromIndex]?.title}`);
      console.log(`   To [${toIndex}]: ${localData[toIndex]?.title}`);
    }

    // Layout animation
    if (enableSwapAnimation) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    }

    // Perform swap
    setLocalData((prevData) => {
      const newData = [...prevData];

      // TRUE SWAP - only exchange these two items
      [newData[fromIndex], newData[toIndex]] = [newData[toIndex], newData[fromIndex]];

      // Update positions
      newData[fromIndex] = { ...newData[fromIndex], position: fromIndex + 1 };
      newData[toIndex] = { ...newData[toIndex], position: toIndex + 1 };

      if (debug) {
        console.log(`✅ SWAP COMPLETE:`);
        console.log(`   [${fromIndex}]: ${newData[fromIndex].title} (pos ${newData[fromIndex].position})`);
        console.log(`   [${toIndex}]: ${newData[toIndex].title} (pos ${newData[toIndex].position})`);
      }

      // Callback with new data
      onDataChange(newData);
      onSwapComplete?.(fromIndex, toIndex);

      return newData;
    });

    // Heavy haptic for successful swap
    triggerHaptic('heavy');
  }, [localData, enableSwapAnimation, onDataChange, onSwapComplete, onSwapCancel, triggerHaptic, debug]);

  // ============== DRAG HANDLERS ==============
  const handleDragBegin = useCallback((index: number) => {
    dragStartIndexRef.current = index;
    isDraggingRef.current = true;

    if (debug) console.log('🎯 Drag started at index:', index);

    triggerHaptic('light');
    onSwapStart?.(index);
  }, [triggerHaptic, onSwapStart, debug]);

  const handleRelease = useCallback((index: number) => {
    releaseIndexRef.current = index;

    if (debug) {
      console.log('📱 onRelease at index:', index);
      console.log('   Drag started at:', dragStartIndexRef.current);
    }

    // Medium haptic on release
    if (dragStartIndexRef.current !== null && dragStartIndexRef.current !== index) {
      triggerHaptic('medium');
    }
  }, [triggerHaptic, debug]);

  const handleDragEnd = useCallback(({ from, to }: { from: number; to: number; data: T[] }) => {
    isDraggingRef.current = false;

    if (debug) {
      console.log('🏁 onDragEnd - from:', from, 'to:', to);
    }

    // Perform swap using from/to indices only
    performSwap(from, to);

    // Reset refs
    dragStartIndexRef.current = null;
    releaseIndexRef.current = null;
  }, [performSwap, debug]);

  // ============== RENDER ==============
  const enhancedRenderItem = useCallback((params: RenderItemParams<T>) => {
    const { item, getIndex, drag, isActive } = params;
    const index = getIndex();

    return renderItem({
      ...params,
      swapIndicator: isActive,
      dragStartIndex: dragStartIndexRef.current,
    });
  }, [renderItem]);

  // Empty state
  if (localData.length === 0 && emptyComponent) {
    return (
      <View style={[styles.container, containerStyle]}>
        {headerComponent}
        <View style={styles.emptyContainer}>
          {emptyComponent}
        </View>
        {footerComponent}
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={[styles.container, containerStyle]}>
      <DraggableFlatList
        data={localData}
        keyExtractor={keyExtractor}
        renderItem={enhancedRenderItem}
        onDragBegin={handleDragBegin}
        onRelease={handleRelease}
        onDragEnd={handleDragEnd}
        showsVerticalScrollIndicator={false}
        activationDistance={activationDistance}
        autoscrollThreshold={autoscrollThreshold}
        autoscrollSpeed={autoscrollSpeed}
        contentContainerStyle={[styles.contentContainer, contentContainerStyle]}
        ListHeaderComponent={headerComponent}
        ListFooterComponent={footerComponent}
        // Accessibility
        accessible={true}
        accessibilityLabel="Swappable list"
        accessibilityHint="Long press and drag items to swap positions"
      />
    </GestureHandlerRootView>
  );
}

// ============== STYLES ==============
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
});

export default memo(SwappableFlatList) as typeof SwappableFlatList;
