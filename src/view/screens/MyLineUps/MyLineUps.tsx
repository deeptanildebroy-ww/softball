import React, { useState, useCallback, useMemo } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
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
            family={FontFamily.INTER.SEMI_BOLD}
            numberOfLines={1}
          >
            {item.name}
          </WWText>
        </WWView>
      </WWView>

      <WWView style={localStyles.cardFooter}>
        <WWText color={color[ColorName.grey2]} size={FontSize.Size.small_2x} family={FontFamily.INTER.MEDIUM}>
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
    savedLineUps,
    deleteLineup,
    switchLineup,
    activeId,
    duplicateLineup,
  } = useSoftballRulesEngine();

  const { setActiveLogId } = useGameLogEngine();

  // Local State
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null);
  const [lineupActionStep, setLineupActionStep] = useState(0);
  const [pendingRenameId, setPendingRenameId] = useState<string | null>(null);
  const [pendingRenameValue, setPendingRenameValue] = useState('');

  const selectedLineup = useMemo(() => {
    if (!selectedGameId) return null;
    return lineupList.find((lineup) => String(lineup.id) === selectedGameId) ?? null;
  }, [selectedGameId, lineupList]);

  

  // --- HANDLERS ---

  const handleGameSelect = useCallback((gameId: string) => {
    const selectedGame = lineupList.find(g => String(g.id) === String(gameId));

    if (!selectedGame) return;

    const normalizedId = String(selectedGame.id);
    setSelectedGameId(normalizedId);

    // if (!selectedGame.isSubmitted) {
      // setSelectedGameId(selectedGame?.id as string);
      setLineupActionStep(1);
      return;
    // }

    // switchLineup(normalizedId);
    // setActiveLogId(normalizedId);
    // navigation.navigate(Screens.TabScreen);

    // navigation.navigate(Screens.CreateGameLinesUp);

  }, [lineupList, navigation, setActiveLogId, switchLineup]);



  const closeLineupActionModal = useCallback(() => {
    setLineupActionStep(0);
    setSelectedGameId(null);
    setPendingRenameId(null);
    setPendingRenameValue('');
  }, []);

  const handleOverwriteExisting = useCallback(() => {
    // setActiveLogId(selectedGameId as string);
    // switchLineup(selectedGameId as string);
    const duplicated = duplicateLineup(selectedGameId as string);
    if (!duplicated) return;
    closeLineupActionModal();
    navigation.navigate(Screens.CreateGameLinesUp);
    // setLineupActionStep(0);
    // navigation.navigate(Screens.TabScreen);

  }, [selectedGameId, setActiveLogId, navigation]);


  const handleCreateNewLineup = useCallback(() => {
    if (!selectedGameId) return;

    // Don't duplicate yet - just prepare the modal
    const source = savedLineUps.find(l => String(l.id) === String(selectedGameId));
    if (!source) {
      showToast({ type: "warning", title: "Lineup not found", message: "Unable to create new lineup." });
      return;
    }

    const baseName = source.name?.trim() || 'LineUp';
    const existingNames = new Set(savedLineUps.map(l => l.name));

    let counter = 1;
    let defaultName = `${baseName} Copy-${counter}`;

    while (existingNames.has(defaultName)) {
      counter += 1;
      defaultName = `${baseName} Copy-${counter}`;
    }

    // Store the source ID for later duplication
    setPendingRenameId(selectedGameId); // Keep track of source lineup
    setPendingRenameValue(defaultName); // Pre-fill with suggested name
    setLineupActionStep(2); // Show rename modal
  }, [selectedGameId, lineupList]);

  const handleRenameSubmit = useCallback(() => {
    if (!pendingRenameId) return;

    const trimmed = pendingRenameValue.trim();
    if (!trimmed) {
      showToast({ type: "warning", title: "Invalid Name", message: "Please enter a lineup name." });
      return;
    }

    // Duplicate with the custom name directly
    const duplicated = duplicateLineup(pendingRenameId, trimmed);
    if (!duplicated) return;

    closeLineupActionModal();
    navigation.navigate(Screens.CreateGameLinesUp);
  }, [pendingRenameId, pendingRenameValue, duplicateLineup, closeLineupActionModal, navigation]);

  const confirmDelete = useCallback(() => {
    if (selectedGameId) {
      deleteLineup(selectedGameId);
      setDeleteModalVisible(false);
      setSelectedGameId(null);
      showToast({ type: "success", title: "Deleted", message: "Lineup deleted successfully." });
    }
  }, [selectedGameId, deleteLineup]);

  const list = useMemo(() => {
    const sortedList = [...savedLineUps].sort((a, b) => b.createdAt?.localeCompare(a?.createdAt ?? '') ?? 0)
    return sortedList
  }
    , [savedLineUps]);
  


  // --- RENDER ITEM ---
  const renderItem = useCallback(({ item }: { item: any }) => (
    <GameCard
      item={item}
      isActive={item.id === activeId}
      onPress={() => handleGameSelect(item.id)}
      onDelete={() => {
        setSelectedGameId(String(item.id));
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
            <WWText color={color[ColorName.grey1]} size={FontSize.Size.small_2x} family={FontFamily.INTER.MEDIUM} style={{ marginTop: 6 }}>
              Select a lineup to enter in the game.
            </WWText>
          </WWView>

          {/* List Section */}
          <FlatList
            data={list}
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
                  onPress={() => navigation.navigate(Screens.CreateLineUp)}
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
        <ModalHeader title="This action cannot be undone. Are you sure you want to delete this lineup?" />

        <WWView style={styles.modalContent}>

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

      <WWModal
        isVisible={lineupActionStep > 0}
        onRequestClose={closeLineupActionModal}
      >
        {lineupActionStep === 1 ? (
          <>
            <ModalHeader title="Would you like to create a copy to save a new line-up or use the existing one ?" />

            <WWView style={styles.modalContent}>

              <WWBlankSpace height={20} />

              <WWView style={{ flexDirection: 'row', gap: 12 }}>
                <WWView style={{ flex: 1 }}>
                  <WWButton
                    label="Use Existing"
                    type="filled"
                    onPress={handleOverwriteExisting}
                    rightIcon={<LottieView
                      style={{ height: 30, width: 40 }}
                      source={AnimatedFile.WhiteArrow}
                      autoPlay
                      loop
                    />}
                  />
                </WWView>
                <WWView style={{ flex: 1 }}>
                  <WWButton
                    label="Create Copy"
                    type="outline"
                    onPress={handleCreateNewLineup}
                    rightIcon={<LottieView
                      style={{ height: 30, width: 40 }}
                      source={AnimatedFile.BlueArrow}
                      autoPlay
                      loop
                    />}
                  />
                </WWView>
              </WWView>
            </WWView>
          </>
        ) : (
          <>
            <ModalHeader title="Create a New LineUp" />

            <KeyboardAvoidingView keyboardVerticalOffset={0} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
              {/* <ScrollView
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ flexGrow: 1 }}
                bounces={false}
              > */}
              <WWView style={styles.modalContent}>


                <WWBlankSpace height={10} />

                <WWText color={color?.[ColorName.grey2]} size={FontSize.Size.small_4x} style={{ fontFamily: FontFamily.INTER.MEDIUM, marginTop: 8 }}>
                  Line-up Name
                </WWText>
                <WWTextInput
                  placeholder="Enter lineup name"
                  value={pendingRenameValue}
                  onChangeText={setPendingRenameValue}
                  autoFocus
                />

                <WWBlankSpace height={24} />

                <WWView style={{ flexDirection: 'row', gap: 12 }}>
                  {/* <WWView style={{ flex: 1 }}>
                    <WWButton
                      label="Cancel"
                      type="outline"
                      onPress={closeLineupActionModal}
                      rightIcon={<LottieView style={{ height: 30, width: 40 }} source={AnimatedFile.BlueArrow} autoPlay loop />}
                    />
                  </WWView> */}
                  <WWView style={{ flex: 1 }}>
                    <WWButton
                      label="Save"
                      type="filled"
                      onPress={handleRenameSubmit}
                      rightIcon={<LottieView style={{ height: 30, width: 40 }} source={AnimatedFile.WhiteArrow} autoPlay loop />}
                    />
                  </WWView>
                </WWView>
              </WWView>
              {/* </ScrollView> */}
            </KeyboardAvoidingView>
          </>
        )}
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
    backgroundColor: "#fff",
    // paddingTop: hp(4),
    paddingBottom: hp(4),
    // paddingTop: hp(4),
    // paddingBottom: hp(6),
    paddingHorizontal: 20,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  }
}));
