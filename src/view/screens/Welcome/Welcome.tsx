import React, { useCallback, useMemo, useRef, useState } from 'react';
import { GradientCard, LineHeading, ModalHeader, PageBackground } from '../../sections';
import { WWBlankSpace, WWButton, WWModal, WWScrollView, WWText, WWView } from '../../components';
import { AnimatedFile, ImageName } from '../../../assets';
import LottieView from 'lottie-react-native';
import { hp, useStylesheet } from '../../../controller';
import { welcomeStyles } from './Style';
import TutorialModal, { TutorialModalRef, TutorialStep } from '../../sections/TutorialModal/TutorialModal';
import { useNavigation } from '@react-navigation/native';
import { ScreenParamList, Screens } from '../../../types';
import { StackNavigationProp } from '@react-navigation/stack';
import ReusableModal, { ReusableModalRef } from '../../sections/SubstitutionModal/SubstitutionModal';
import { Alert, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import DraggableFlatList, { NestableScrollContainer, RenderItemParams, ScaleDecorator } from 'react-native-draggable-flatlist';
import { mmkvStorage, StorageController } from '../../../store/mmkv/StorageController';
import { PersistanceStorageKey } from '../../../store/mmkv/PersistanceStorageKey';
import { generateUUID } from '../../../utils/uuid';
import { useSoftballRulesEngine } from '../../../hooks/useMockLineUpRulesEngine';
import { View } from 'react-native/types_generated/index';
import { Text } from 'react-native-svg';
import { FontFamily } from '../../../assets/fonts';
import { FontSize } from '../../../constants';

// Player Interface
interface Player {
  id: string;
  player: string;
  starter: boolean;
  isBenched: boolean;
  batting: boolean;
  fielding: boolean;
  battingOrder: number;
  position: string | null;
  originalPosition: string;
  type: 'regular' | 'DP' | 'FLEX' | 'BENCH';
  originalType: 'regular' | 'DP' | 'FLEX';
  reentriesUsed: number;
}

const Welcome = () => {
  const styles = useStylesheet(welcomeStyles);
  const tutorialRef = useRef<TutorialModalRef>(null);
  const modalRef = useRef<ReusableModalRef>(null);
  const navigation = useNavigation<StackNavigationProp<ScreenParamList>>();
  const [openMockUpModal, setOpenMockUpModal] = useState(false);
  const { gameState } = useSoftballRulesEngine()

  const tutorialSteps: TutorialStep[] = [
    {
      imageSource: ImageName.tutorialBanner1,
      title: "Tutorial",
      description: "Set your batting order by dragging and dropping players. They can also be dragged to the bench."
    },
    {
      imageSource: ImageName.tutorialBanner2,
      title: "Tutorial",
      description: "Once your line-up is ready, click Submit. This action in a real game is the umpire telling you that all line-ups are now official at the pre-game home plate meeting. Once submitted, you can only make changes that follow the official substitution rules from the rulebook."
    },
    {
      imageSource: ImageName.tutorialBanner3,
      title: "Tutorial",
      description: "After submitting, click here to make in-game changes."
    }
  ];

  const MOCK_INITIAL_STATE: any = useMemo(() => [
    {
      id: generateUUID(),
      player: 'Sarah Johnson',
      starter: true,
      isBenched: false,
      batting: true,
      fielding: true,
      battingOrder: 1,
      position: 'LF',
      originalPosition: 'LF',
      type: 'regular',
      originalType: 'regular',
      reentriesUsed: 0
    },
    {
      id: generateUUID(),
      player: 'Emily Carter',
      starter: true,
      isBenched: false,
      batting: true,
      fielding: true,
      battingOrder: 2,
      position: 'CF',
      originalPosition: 'CF',
      type: 'regular',
      originalType: 'regular',
      reentriesUsed: 0
    },
    {
      id: generateUUID(),
      player: 'Olivia Brown',
      starter: true,
      isBenched: false,
      batting: true,
      fielding: true,
      battingOrder: 3,
      position: 'RF',
      originalPosition: 'RF',
      type: 'regular',
      originalType: 'regular',
      reentriesUsed: 0
    },
    {
      id: generateUUID(),
      player: 'Chloe Wilson',
      starter: true,
      isBenched: false,
      batting: true,
      fielding: true,
      battingOrder: 4,
      position: '1B',
      originalPosition: '1B',
      type: 'regular',
      originalType: 'regular',
      reentriesUsed: 0
    },
    {
      id: generateUUID(),
      player: 'Grace Miller',
      starter: true,
      isBenched: false,
      batting: true,
      fielding: true,
      battingOrder: 5,
      position: '2B',
      originalPosition: '2B',
      type: 'regular',
      originalType: 'regular',
      reentriesUsed: 0
    },
    {
      id: generateUUID(),
      player: 'Ava Davis',
      starter: true,
      isBenched: false,
      batting: true,
      fielding: true,
      battingOrder: 6,
      position: '3B',
      originalPosition: '3B',
      type: 'regular',
      originalType: 'regular',
      reentriesUsed: 0
    },
    {
      id: generateUUID(),
      player: 'Casey Thompson',
      starter: true,
      isBenched: false,
      batting: true,
      fielding: false,
      battingOrder: 7,
      position: null,
      originalPosition: 'DP',
      type: 'DP',
      originalType: 'DP',
      reentriesUsed: 0
    },
    {
      id: generateUUID(),
      player: 'Zoe Parker',
      starter: true,
      isBenched: false,
      batting: true,
      fielding: true,
      battingOrder: 8,
      position: 'SS',
      originalPosition: 'SS',
      type: 'regular',
      originalType: 'regular',
      reentriesUsed: 0
    },
    {
      id: generateUUID(),
      player: 'Lauren King',
      starter: true,
      isBenched: false,
      batting: true,
      fielding: true,
      battingOrder: 9,
      position: 'C',
      originalPosition: 'C',
      type: 'regular',
      originalType: 'regular',
      reentriesUsed: 0
    },
    {
      id: generateUUID(),
      player: 'Megan Flores',
      starter: true,
      isBenched: false,
      batting: false,
      fielding: true,
      battingOrder: 10,
      position: 'P',
      originalPosition: 'P',
      type: 'FLEX',
      originalType: 'FLEX',
      reentriesUsed: 0
    },
    {
      id: generateUUID(),
      player: 'Hannah Martinez',
      starter: false,
      isBenched: true,
      batting: false,
      fielding: false,
      battingOrder: 11,
      position: null,
      originalPosition: 'Bench',
      type: 'BENCH',
      originalType: 'regular',
      reentriesUsed: 0
    },
    {
      id: generateUUID(),
      player: 'Sophia Lee',
      starter: false,
      isBenched: true,
      batting: false,
      fielding: false,
      battingOrder: 12,
      position: null,
      originalPosition: 'Bench',
      type: 'BENCH',
      originalType: 'regular',
      reentriesUsed: 0
    },
    {
      id: generateUUID(),
      player: 'Isabella White',
      starter: false,
      isBenched: true,
      batting: false,
      fielding: false,
      battingOrder: 13,
      position: null,
      originalPosition: 'Bench',
      type: 'BENCH',
      originalType: 'regular',
      reentriesUsed: 0
    },
    {
      id: generateUUID(),
      player: 'Emma Taylor',
      starter: false,
      isBenched: true,
      batting: false,
      fielding: false,
      battingOrder: 14,
      position: null,
      originalPosition: 'Bench',
      type: 'BENCH',
      originalType: 'regular',
      reentriesUsed: 0
    }
  ], []);

  const [players, setPlayers] = useState<Player[]>(() => {
    const savedData = mmkvStorage.getString(PersistanceStorageKey.MOCKUP_LINEUP_STATE);
    if (savedData) {
      try {
        return JSON.parse(savedData);
      } catch (e) {
        console.error("Failed to parse saved game", e);
        return MOCK_INITIAL_STATE;
      }
    }
    return MOCK_INITIAL_STATE;
  });

  console.log('====================================');
  console.log('INITIAL PLAYERS');
  console.log(players);
  console.log('====================================');

  // Save to MMKV
  const saveGame = useCallback((newPlayers: Player[]) => {
    setPlayers(newPlayers);
    StorageController.SET_DATA(
      PersistanceStorageKey.MOCKUP_LINEUP_STATE,
      JSON.stringify(newPlayers)
    );
  }, []);

  // Variant helper
  const getVariant = useCallback((type: string) => {
    if (type === 'DP') return 'blue';
    if (type === 'FLEX') return 'orange';
    if (type === 'BENCH') return 'grey';
    return 'white';
  }, []);


  // Render active player
  const renderActiveItem = useCallback(({ item, drag, isActive }: RenderItemParams<Player>) => {
    const displayPosition = item.fielding && item.position
      ? item.position
      : item.type === 'DP' ? 'DP (Bat Only)' : item.type === 'BENCH' ? 'BENCH' : 'FLEX (Field)';

    return (
      <ScaleDecorator>
        <WWView>
          <GradientCard
            title={item.player}
            playingPosition={displayPosition}
            originalPosition={item.originalPosition}
            number={item.battingOrder}
            variant={getVariant(item.type)}
            showKebabIcon={true}
            onEdit={(id) => {}}
            notAllowedDelete={true}
            showButton={false}
            showAvatar={true}
            onLongPress={drag}
            isActive={isActive}
          />
        </WWView>
      </ScaleDecorator>
    );
  }, [getVariant]);


  return (
    <PageBackground ballImage={true}>
      <WWView style={styles.container}>
        <WWScrollView>
          <WWView style={styles.itemContainer}>
            <WWBlankSpace height={hp(15)} />
            <WWText style={styles.headreText}>Optimize.{"\n"}Compete.{"\n"}Win Together.</WWText>
            <WWBlankSpace height={hp(1)} />
            <WWView style={styles.bodyContainer}>
              <WWText style={styles.bodyText}>
                Welcome to the Softball Flex/DP Training Simulator. Create your line-up, save starting line-ups, and master all of the nuances of the Flex/DP rule.
              </WWText>
            </WWView>
            <WWBlankSpace height={hp(2)} />
            <WWButton
              type='outline'
              label="CREATE YOUR LINE-UP"
              rightIcon={<LottieView style={styles.lottieContainer} source={AnimatedFile.BlueArrow} autoPlay loop />}
              onPress={() => {
                if (gameState.name) {
                  navigation.navigate(Screens.CreateGameLinesUp)
                } else {
                  navigation.navigate(Screens.CreateLineUp)
                }
              }}
            />
            <WWBlankSpace height={hp(2)} />
            <WWButton
              type='outline'
              label="USE MOCK LINE UP"
              rightIcon={<LottieView style={styles.lottieContainer} source={AnimatedFile.BlueArrow} autoPlay loop />}
              onPress={() => {
                setOpenMockUpModal(true);
              }
              }
            />
            <WWBlankSpace height={hp(2)} />
            <WWButton
              label="LOAD A PREVIOUS SAVE LINE-UP"
              rightIcon={<LottieView style={styles.lottieContainer} source={AnimatedFile.WhiteArrow} autoPlay loop />}
              onPress={() => modalRef.current?.open()}
            />
            <WWBlankSpace height={hp(2)} />
            <WWText style={styles.bottomText} onPress={() => tutorialRef.current?.start(tutorialSteps)}>
              VIEW TUTORIAL
            </WWText>
            <WWBlankSpace height={hp(2)} />
            <WWText style={styles.bottomText}>VIEW STRATEGY VIDEOS</WWText>
            <WWBlankSpace height={hp(2)} />
            <WWText style={styles.bottomText} onPress={() => navigation.navigate(Screens.Rules)}>
              VIEW DP/FLEX RULES
            </WWText>
            <WWBlankSpace height={hp(2)} />
          </WWView>
        </WWScrollView>
      </WWView>

      <TutorialModal ref={tutorialRef} />

      <ReusableModal
        ref={modalRef}
        headerTitle="Load Saved Lineup"
        headerSubtitle="Select a previous lineup"
        type="singleButton"
        confirmText="OK"
        confirmType="primary"
        onConfirm={() => modalRef.current?.close()}
        modalHeight="50%"
      >
        <WWText>Saved lineups will appear here</WWText>
      </ReusableModal>

      <WWModal
        isVisible={openMockUpModal}
        onRequestClose={() => setOpenMockUpModal(false)}
        additionalStyles={{ maxHeight: "90%" }}
      >
        <ModalHeader
          title="Mock Line-up"
          subHeading='Hold and drag to reorder batting positions. Field positions stay fixed.'
        />
        <GestureHandlerRootView style={{ height: '90%' , backgroundColor : '#fff' , paddingBottom : 50}}>
          <DraggableFlatList
            data={players}
            keyExtractor={(item) => item.id}
            renderItem={renderActiveItem}
            // onDragEnd={({ from, to }) => {
            //   if (from === to) return;

            //   // Get the two players being swapped
            //   const playerMoving = players[from];
            //   const playerDisplaced = players[to];

            //   // Swap their batting orders
            //   const newPlayers = players.map((p) => {
            //     if (p.id === playerMoving.id) {
            //       return { ...p, battingOrder: playerDisplaced.battingOrder };
            //     }
            //     if (p.id === playerDisplaced.id) {
            //       return { ...p, battingOrder: playerMoving.battingOrder };
            //     }
            //     return p;
            //   });

            //   // Sort by batting order to reflect the swap in UI
            //   saveGame(newPlayers.sort((a, b) => a.battingOrder - b.battingOrder));
            // }}
            onDragEnd={({ from, to }) => {
              if (from === to) return;

              const playerMoving = players[from];
              const playerDisplaced = players[to];


              // if (playerMoving.type === 'FLEX') {
              //   if (playerDisplaced.type !== 'DP') {
              //     Alert.alert("Invalid Move", "FLEX can only swap positions with the DP (to take over batting).");
              //     return; // ❌ Cancel the move
              //   }
              // }

              // if (playerDisplaced.type === 'FLEX') {
              //   if (playerMoving.type !== 'DP') {
              //     Alert.alert("Invalid Move", "Only the DP can swap into the FLEX position.");
              //     return; // ❌ Cancel the move
              //   }
              // }

              // if (playerMoving.type === 'BENCH' || playerDisplaced.type === 'BENCH') {
              //   // Add logic here if dragging from bench is allowed in this specific list
              //   // For now, assuming this list is only active players:
              //   Alert.alert("Lineup Locked", "Please use the substitution menu to bring in bench players.");
              //   return;
              // }


              // Swap their batting orders
              const newPlayers = players.map((p) => {
                if (p.id === playerMoving.id) {
                  return { ...p, battingOrder: playerDisplaced.battingOrder };
                }
                if (p.id === playerDisplaced.id) {
                  return { ...p, battingOrder: playerMoving.battingOrder };
                }
                return p;
              });

              // If Flex swapped with DP, we might need to update their types/fielding status
              // based on 'flexBatsForDP' logic from your engine.
              // This is a basic implementation updates the order, but you might want to 
              // toggle properties here if your engine requires it:
              /* 
              if (playerMoving.type === 'FLEX' && playerDisplaced.type === 'DP') {
                 // Logic to set Flex to batting=true, etc.
              }
              */

              console.log('====================================');
              console.log('SWAPPED', playerMoving.player, 'with', playerDisplaced.player);
              console.log('NEW PLAYERS');
              console.log(newPlayers);
              console.log('====================================');

              // Sort by batting order to reflect the swap in UI
              saveGame(newPlayers.sort((a, b) => a.battingOrder - b.battingOrder));
            }}
            showsVerticalScrollIndicator={false}
            activationDistance={120}
            autoscrollThreshold={100}
            autoscrollSpeed={200}
            contentContainerStyle={{
              paddingHorizontal: 16,
              paddingVertical: 8,
              backgroundColor: '#fff',
            }}
          />       
          <WWView style={{ paddingHorizontal: 16 }}>
            <WWButton label="SUBMIT" labelStyle={{ fontFamily: FontFamily.OSWALD.MEDIUM, fontSize: FontSize.Size.small_4x, fontWeight: 500 }} type="filled" size="medium" rightIcon={<LottieView style={styles.lottieContainer} source={AnimatedFile.WhiteArrow} autoPlay loop />} onPress={() => {navigation.navigate(Screens.CreateGameLinesUp)}} />
          </WWView>

            {/* </WWScrollView> */}
          {/* </NestableScrollContainer> */}
        </GestureHandlerRootView>
      </WWModal>
    </PageBackground>
  );
};

export default Welcome;
