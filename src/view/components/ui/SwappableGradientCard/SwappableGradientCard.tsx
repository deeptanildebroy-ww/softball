// SwappableGradientCard.tsx
import React from 'react';
import { StyleSheet } from 'react-native';
import { ScaleDecorator, ShadowDecorator, OpacityDecorator } from 'react-native-draggable-flatlist';
import Animated, {
  useAnimatedStyle,
  withSpring,
  interpolate,
} from 'react-native-reanimated';
import { GradientCard } from '../../../sections';

interface SwappableGradientCardProps {
  item: any;
  isActive: boolean;
  onLongPress: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  swapIndicator?: boolean;
  showSwapTarget?: boolean;
}

export const SwappableGradientCard: React.FC<SwappableGradientCardProps> = ({
  item,
  isActive,
  onLongPress,
  onEdit,
  onDelete,
  swapIndicator,
  showSwapTarget,
}) => {
  return (
    <ScaleDecorator>
      <ShadowDecorator>
        <OpacityDecorator activeOpacity={0.95}>
          <Animated.View
            style={[
              styles.cardWrapper,
              isActive && styles.activeCard,
              showSwapTarget && styles.swapTarget,
            ]}
          >
            <GradientCard
              title={item.title}
              playingPosition={item.playingPosition || `Pos ${item.position}`}
              originalPosition={item.originalPosition || `Pos ${item.position}`}
              number={item.position}
              variant={item.variant}
              showKebabIcon={!isActive}
              showButton={false}
              showAvatar={true}
              isActive={isActive}
              onLongPress={onLongPress}
              onEdit={onEdit}
              onDelete={onDelete}
            />

            {/* Swap indicator overlay */}
            {isActive && (
              <Animated.View style={styles.dragIndicator}>
                <Animated.View style={styles.dragIndicatorDot} />
              </Animated.View>
            )}
          </Animated.View>
        </OpacityDecorator>
      </ShadowDecorator>
    </ScaleDecorator>
  );
};

const styles = StyleSheet.create({
  cardWrapper: {
    marginVertical: 4,
    position: 'relative',
  },
  activeCard: {
    borderWidth: 2,
    borderColor: '#3B82F6',
    borderRadius: 16,
  },
  swapTarget: {
    borderWidth: 3,
    borderColor: '#10B981',
    borderRadius: 16,
    backgroundColor: 'rgba(16, 185, 129, 0.05)',
  },
  dragIndicator: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#3B82F6',
    borderRadius: 999,
    padding: 6,
  },
  dragIndicatorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'white',
  },
});
