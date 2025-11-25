// DraggableModalContent.tsx
import React, { useRef, useState } from 'react';
import { View, StyleSheet, Dimensions, ScrollView } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import LottieView from 'lottie-react-native';
import GradientCard from '../Card/GradientCard';
import LineHeading from '../LineHeading/LineHeading';
import ModalHeader from '../ModalHeader/ModalHeader';
import { runOnJS } from 'react-native-worklets';
import { WWButton } from '../../components';
import { AnimatedScrollView } from 'react-native-reanimated/lib/typescript/component/ScrollView';
import { AnimatedFile } from '../../../assets';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const ITEM_HEIGHT = 120; // Adjust based on your card height
const MARGIN = 10;

interface PlayerItem {
  id: string;
  type: 'player';
  title: string;
  playingPosition: string;
  originalPosition: string;
  position: number;
  variant: 'blue' | 'orange' | 'white' | 'green';
  originalIndex: number; // Track original position for reordering
}

interface BenchItem {
  id: string;
  type: 'bench';
  title?: string;
}

interface HeadingItem {
  id: string;
  type: 'heading';
  title: string;
}

type ListItem = PlayerItem | BenchItem | HeadingItem;

interface DraggableModalProps {
  listData: ListItem[];
  onCancel: () => void;
  onSave?: (updatedList: ListItem[]) => void;
}

export default function DraggableModalContent({ listData: initialData, onCancel, onSave }: DraggableModalProps) {
  const [listData, setListData] = useState(initialData);

  // Track draggable player positions separately
  const playerPositions = useSharedValue(
    initialData
      .map((item, index) => ({
        index,
        isDraggable: item.type === 'player',
      }))
      .filter(item => item.isDraggable)
      .map((_, playerIndex) => playerIndex)
  );

  const scrollY = useSharedValue(0);
  const scrollRef = useRef<AnimatedScrollView | null>(null)

  const handlePlayerReorder = (fromIndex: number, toIndex: number) => {
    const players = listData.filter(item => item.type === 'player');
    const nonPlayers = listData.filter(item => item.type !== 'player');

    // Extract player info from original list positions
    const playerItems = players.map((player, playerIndex) => ({
      ...player,
      originalIndex: listData.findIndex(item => item.id === player.id),
    }));

    // Reorder players
    const [movedPlayer] = playerItems.splice(fromIndex, 1);
    playerItems.splice(toIndex, 0, movedPlayer);

    // Recreate full list with players in new order
    const newList: ListItem[] = [];
    let playerOffset = 0;

    initialData.forEach((item) => {
      if (item.type !== 'player') {
        newList.push(item);
      } else {
        const newPlayerIndex = toIndex + playerOffset;
        newList.push(playerItems[newPlayerIndex]);
        playerOffset++;
      }
    });

    setListData(newList);
    playerPositions.value = playerItems.map((_, i) => i);
  };

  const DraggablePlayerCard = ({ item, globalIndex, isDragging }: {
    item: PlayerItem;
    globalIndex: number;
    isDragging: boolean;
  }) => {
    const translateY = useSharedValue(0);
    const isActive = useSharedValue(false);

    const gesture = Gesture.Pan()
      .onStart(() => {
        isActive.value = true;
      })
      .onUpdate((event) => {
        translateY.value = event.translationY;

        // Auto-scroll logic
        const scrollThreshold = 80;
        const topEdge = scrollY.value + scrollThreshold;
        const bottomEdge = scrollY.value + SCREEN_HEIGHT - scrollThreshold - 100; // Account for modal padding

        if (globalIndex * ITEM_HEIGHT < topEdge) {
          scrollY.value = withSpring(Math.max(0, scrollY.value - 15));
        } else if (globalIndex * ITEM_HEIGHT > bottomEdge) {
          scrollY.value = withSpring(scrollY.value + 15);
        }
      })
      .onEnd((event) => {
        const dragDistance = event.translationY;
        const threshold = ITEM_HEIGHT * 0.5;
        const newGlobalIndex = Math.round((globalIndex * ITEM_HEIGHT + dragDistance) / ITEM_HEIGHT);

        // Find the player index in the full list
        const playerCount = listData.filter(item => item.type === 'player').length;
        const oldPlayerIndex = listData
          .map(item => item.type === 'player' ? item.originalIndex : -1)
          .filter(index => index >= 0)
          .indexOf(item.originalIndex);

        const newPlayerIndex = Math.max(0, Math.min(playerCount - 1, oldPlayerIndex + (newGlobalIndex > globalIndex ? 1 : -1)));

        isActive.value = false;
        translateY.value = withSpring(0);

        if (newPlayerIndex !== oldPlayerIndex) {
          runOnJS(handlePlayerReorder)(oldPlayerIndex, newPlayerIndex);
        }
      });

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [
        { translateY: withSpring(translateY.value) },
        { scale: withSpring(isActive.value ? 1.02 : 1) },
      ],
      zIndex: isActive.value ? 100 : 1,
      shadowOpacity: isActive.value ? 0.25 : 0.1,
      elevation: isActive.value ? 8 : 2,
    }));

    return (
      <GestureDetector gesture={gesture}>
        <Animated.View style={[styles.cardWrapper, animatedStyle]}>
          <GradientCard
            title={item.title}
            playingPosition={item.playingPosition}
            originalPosition={item.originalPosition}
            variant={item.variant}
            showKebabIcon={true}
            showNumber={true}
            number={item.position}
            // isActive={isActive.value}
            onEdit={() => console.log('Edit player:', item.id)}
            onDelete={() => handleDeletePlayer(item.id)}
          />
        </Animated.View>
      </GestureDetector>
    );
  };

  const handleDeletePlayer = (playerId: string) => {
    setListData(prev => prev.filter(item => item.id !== playerId));
  };

  const handleAddToLineup = (benchIndex: number) => {
    // Logic to move player from bench to starting lineup
    console.log('Add player from bench to lineup at index:', benchIndex);
  };

  const renderItem = ({ item, index }: { item: ListItem; index: number }) => {
    if (item.type === 'heading') {
      return <LineHeading title={item.title}/>;
    }

    if (item.type === 'player') {
      return <DraggablePlayerCard item={item} globalIndex={index} isDragging={false} />;
    }

    if (item.type === 'bench') {
      return (
        <GradientCard
          variant="grey"
          showKebabIcon={false}
          showButton={true}
          buttonText="Add to starting line-up"
          showNumber={false}
          showAvatar={true}
          onButtonPress={() => handleAddToLineup(index)}
        />
      );
    }

    return null;
  };

  const handleSave = () => {
    onSave?.(listData);
  };

  return (
    <GestureHandlerRootView style={styles.container}>
      <ModalHeader
        title="Hold and drag your player's name to move their spot in the batting order, or to the bench."
      />

      <Animated.ScrollView
        ref={scrollRef}
        style={styles.scrollContainer}
        contentContainerStyle={styles.contentContainer}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        onScroll={(event) => {
          scrollY.value = event.nativeEvent.contentOffset.y;
        }}
      >
        {listData.map((item, index) => (
          <View key={item.id} style={styles.itemWrapper}>
            {renderItem({ item, index })}
          </View>
        ))}
      </Animated.ScrollView>

      <View style={styles.footer}>
        <WWButton
          label="Cancel"
          type="filled"
          backgroundColor="#F5523C"
          rightIcon={
            <LottieView style={styles.lottieContainer} source={AnimatedFile.WhiteArrow} autoPlay loop />
          }
          onPress={onCancel}
          style={styles.cancelButton}
        />

        <WWButton
          label="Save Order"
          type="filled"
          backgroundColor="#10B981"
          onPress={handleSave}
          style={styles.saveButton}
        />
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  scrollContainer: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
    paddingBottom: 100,
    paddingHorizontal: 10,
  },
  itemWrapper: {
    marginVertical: MARGIN / 2,
  },
  heading: {
    marginVertical: 20,
  },
  benchCard: {
    marginVertical: MARGIN,
  },
  cardWrapper: {
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  cancelButton: {
    flex: 1,
    marginRight: 8,
  },
  saveButton: {
    flex: 1,
    marginLeft: 8,
  },
  lottieContainer: {
    height: 30,
    width: 40
  }
});
