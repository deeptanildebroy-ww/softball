import React, { useState, useCallback } from 'react';
import { FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import dayjs from 'dayjs';

import {
  PageBackground,
  Header,
  ModalHeader,
} from '../../sections';
import {
  WWView,
  WWText,
  WWButton,
  WWImage,
  WWModal,
  WWTextInput,
  WWBlankSpace,
  WWAnimatedView
} from '../../components';
import EmptyState from '../../components/ui/EmptyState/EmptyState';
import { useSoftballRulesEngine } from '../../../contextapi/SoftballContext';
import { useGameLogEngine } from '../../../contextapi/GameLogContext';
import { hp, useStylesheet, createStyle } from '../../../controller';
import { ScreenParamList, Screens } from '../../../types';
import { ColorName, useColor } from '../../../model';
import { FontFamily } from '../../../assets/fonts';
import { FontSize } from '../../../constants';
import { AnimatedFile, IconComponent, ImageName } from '../../../assets';
import { showToast } from '../../../utils/showToast';
import LottieView from 'lottie-react-native';

// --- INTERNAL COMPONENT: GAME CARD ---
const GameCard: React.FC<{
  item: any;
  isActive: boolean;
  onPress: () => void;
  onDelete: () => void;
}> = ({ item, isActive, onPress, onDelete }) => {
  const color = useColor();

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      style={[
        localStyles.cardContainer,
        { borderColor: isActive ? color[ColorName.primaryIndigo70] : 'transparent' },
        isActive && localStyles.activeCardShadow
      ]}
    >
      <WWView style={localStyles.cardHeaderRow}>
        <WWView style={localStyles.iconPlaceholder}>
          <WWText color="#FFF" size={FontSize.Size.medium_2x} family={FontFamily.OSWALD.BOLD}>
            {item.name?.charAt(0).toUpperCase()}
          </WWText>
        </WWView>

        <WWView style={{ flex: 1, paddingLeft: 12 }}>
          <WWText
            color={color[ColorName.black]}
            size={FontSize.Size.medium_2x}
            family={FontFamily.INTER.BOLD}
            numberOfLines={1}
          >
            {item.name}
          </WWText>
        </WWView>
      </WWView>

      <WWView style={localStyles.cardFooter}>
        <WWText color={color[ColorName.grey2]} size={12}>
          Players : {item.lineup?.length || 0}
        </WWText>

        <TouchableOpacity onPress={onDelete} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <IconComponent.DeleteIcon width={24} height={24} fill="#ff0000ff" />
        </TouchableOpacity>
      </WWView>
    </TouchableOpacity>
  );
};

// --- MAIN SCREEN COMPONENT ---
const MyLineUps: React.FC = () => {
  const styles = useStylesheet(GameListingStyles);
  const color = useColor();
  const navigation = useNavigation<StackNavigationProp<ScreenParamList>>();

  // Context Hooks
  const {
    lineupList,
    startNewLineup,
    deleteLineup,
    switchLineup,
    activeId
  } = useSoftballRulesEngine();

  const { setActiveLogId } = useGameLogEngine();

  // Local State
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null);

  // --- HANDLERS ---

    const handleGameSelect = useCallback((gameId: string) => {
        // 1. Sync Contexts
        switchLineup(gameId);
        setActiveLogId(gameId);

        // 2. FIND THE GAME DIRECTLY from the list (Synchronous check)
        const selectedGame = lineupList.find(g => g.id === gameId);

        if (!selectedGame) return; // Safety check

        // 3. RUN VALIDATION LOGIC MANUALLY on this specific game object
        // (We can't use validateFullLineup because it reads the *old* gameState)

        const lineup = selectedGame.lineup || [];
        const corePositions = ["P", "C", "1B", "2B", "3B", "SS", "LF", "CF", "RF"];
        const coreFilledPositions = lineup
            .filter(p => p.fielding)
            .map(p => p.position)
            .filter(pos => corePositions.includes(pos));

        const missingCore = corePositions.filter(pos => !coreFilledPositions.includes(pos));
        const isInvalid = missingCore.length > 0; // Simplified check for redirection

        // 4. DECIDE NAVIGATION
        if (isInvalid) {
            console.log("Game incomplete, going to Editor");
            navigation.navigate(Screens.CreateGameLinesUp);
        } else {
            console.log("Game ready, going to Home");
            navigation.navigate(Screens.TabScreen);
        }

    }, [switchLineup, setActiveLogId, navigation, lineupList]); 

    const confirmDelete = useCallback(() => {
        if (selectedGameId) {
            deleteLineup(selectedGameId);
            setDeleteModalVisible(false);
            setSelectedGameId(null);
            showToast({ type: "success", title: "Deleted", message: "Lineup deleted successfully." });
        }
    }, [selectedGameId, deleteLineup]);

  // --- RENDER ITEM ---
  const renderItem = useCallback(({ item }: { item: any }) => (
    <GameCard
      item={item}
      isActive={item.id === activeId}
      onPress={() => handleGameSelect(item.id)}
      onDelete={() => {
        setSelectedGameId(item.id);
        setDeleteModalVisible(true);
      }}
    />
  ), [activeId, handleGameSelect]);

  return (
    <PageBackground>
      <Header
        title="Saved LineUps"
        isBack={true}
        backPress={() => navigation.goBack()}
      />

      <WWView safeArea={{ bottom: true }} style={styles.container}>
        <WWAnimatedView style={{ flex: 1, paddingHorizontal: 16 }}>

          {/* Intro Section */}
          <WWView style={{ marginTop: 10, marginBottom: 20 }}>
            <WWText color={color[ColorName.primaryIndigo100]} size={FontSize.Size.large_1x}>
              Manage Your Games
            </WWText>
            <WWText color={color[ColorName.grey1]} size={FontSize.Size.small_2x} style={{ marginTop: 6 }}>
              Select a lineup to enter in the game.
            </WWText>
          </WWView>

          {/* List Section */}
          <FlatList
            data={lineupList}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderItem}
            contentContainerStyle={{ paddingBottom: 100 }}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <WWView style={{ marginTop: hp(10) }}>
                <EmptyState message="No lineups found. Create your first game!" />
                <WWBlankSpace height={10} />
                <WWButton
                  label="Create New LineUp"
                  labelStyle={{ textAlign: 'center' }}
                  onPress={() =>navigation.navigate(Screens.CreateLineUp)}
                />
              </WWView>
            }
            ItemSeparatorComponent={() => <WWBlankSpace height={16} />}
          />

        </WWAnimatedView>
      </WWView>

      {/* --- DELETE MODAL --- */}
      <WWModal
        isVisible={deleteModalVisible}
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <ModalHeader title="Delete Lineup?" />

        <WWView style={styles.modalContent}>
          <WWText color={color[ColorName.grey1]} style={{ textAlign: 'center' }}>
            This action cannot be undone. Are you sure you want to delete this lineup?
          </WWText>

          <WWBlankSpace height={30} />

          <WWView style={{ flexDirection: 'row', gap: 12 }}>
            <WWView style={{ flex: 1 }}>
              <WWButton
                label="Keep It"
                type="outline"
                onPress={() => setDeleteModalVisible(false)}
                rightIcon={
                  <LottieView
                    style={{ height: 30, width: 40 }}
                    source={AnimatedFile.BlueArrow}
                    autoPlay
                    loop
                  />}
              />
            </WWView>
            <WWView style={{ flex: 1 }}>
              <WWButton
                label="Delete"
                type="filled"
                backgroundColor="#F5523C"
                onPress={confirmDelete}
                rightIcon={
                  <LottieView
                    style={{ height: 30, width: 40 }}
                    source={AnimatedFile.WhiteArrow}
                    autoPlay
                    loop
                  />
                }
              />
            </WWView>
          </WWView>
        </WWView>
      </WWModal>
    </PageBackground>
  );
};

export default MyLineUps;

// --- STYLES ---

const localStyles = StyleSheet.create({
  cardContainer: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1.5,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  activeCardShadow: {
    elevation: 6,
    shadowOpacity: 0.15,
    backgroundColor: '#F9FAFF'
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12
  },
  iconPlaceholder: {
    height: 48,
    width: 48,
    borderRadius: 12,
    backgroundColor: '#6366F1',
    alignItems: 'center',
    justifyContent: 'center'
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 12
  }
});

const GameListingStyles = createStyle(({ wp, hp }) => ({
  container: {
    flex: 1,
  },
  fabContainer: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
  },
  createButton: {
    height: 56,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  modalContent: {
    backgroundColor: "white",
    paddingVertical: hp(3),
    paddingHorizontal: 20,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  }
}));
