import React, { useCallback, useMemo, useRef, useState } from 'react';
import { GradientCard, LineHeading, ModalHeader, PageBackground } from '../../sections';
import { WWBlankSpace, WWButton, WWModal, WWScrollView, WWText, WWView } from '../../components';
import { AnimatedFile, ImageName } from '../../../assets';
import LottieView from 'lottie-react-native';
import { hp, useStylesheet, wp } from '../../../controller';
import { welcomeStyles } from './Style';
import TutorialModal, { TutorialModalRef, TutorialStep } from '../../sections/TutorialModal/TutorialModal';
import { useNavigation } from '@react-navigation/native';
import { ScreenParamList, Screens } from '../../../types';
import { StackNavigationProp } from '@react-navigation/stack';
import ReusableModal, { ReusableModalRef } from '../../sections/SubstitutionModal/SubstitutionModal';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import DraggableFlatList, { RenderItemParams, ScaleDecorator } from 'react-native-draggable-flatlist';
import { mmkvStorage, StorageController } from '../../../store/mmkv/StorageController';
import { PersistanceStorageKey } from '../../../store/mmkv/PersistanceStorageKey';
import { generateUUID } from '../../../utils/uuid';
import { FontFamily } from '../../../assets/fonts';
import { FontSize } from '../../../constants';
import { MOCK_INITIAL_STATE } from '../../../model/data/constants';
import { ToastMessage } from '../../../adapter/alert/ToastMessage';
import { StatusBar } from 'react-native';
import { useSoftballRulesEngine } from '../../../contextapi/SoftballContext';
import { showToast } from '../../../utils/showToast';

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
  const { gameState, validateFullLineup, resetGame ,isSubmitted} = useSoftballRulesEngine();
  const [ConfirmationModal, setConfirmationModal] = useState(false);

  const tutorialSteps: TutorialStep[] = [
    {
      imageSource: ImageName.tutorialBanner1,
      title: "Tutorial",
      description: "Set your batting order by clicking on the number button next to the player's name.  Set their fielding position by clicking the button to the right of their name."
    },
    {
      imageSource: ImageName.tutorialBanner2,
      title: "Tutorial",
      description: "Once your line-up is ready, click Submit.  This action in a real game is the umpire telling you now that 'all line-ups are official at the pre-game home plate meeting.  Once submitted, you will only be allowed to make changes that follow the official substitution rules from the rulebook."
    },
    {
      imageSource: ImageName.tutorialBanner3,
      title: "Tutorial",
      description: "After submitting your line-up, click here to make in-game changes."
    }
  ];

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
            onEdit={(id) => { }}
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
    <PageBackground ballImage={true} source={ImageName.WelcomeScreenBG} statusBarStyle={"dark-content"}>
      <WWView style={styles.container}>
        <WWScrollView>
          <WWView style={styles.itemContainer}>
            <WWBlankSpace height={hp(10)} />
            <WWText style={styles.headreText}>Optimize.{"\n"}Compete.{"\n"}Win Together.</WWText>
            <WWBlankSpace height={hp(1.5)} />
            <WWView style={styles.bodyContainer}>
              <WWText style={styles.bodyText}>
                Welcome to the Softball Flex/DP Training Simulator. Create your line-up, save starting line-ups, and master all of the nuances of the Flex/DP rule.
              </WWText>
            </WWView>
            <WWBlankSpace height={hp(1.5)} />
            <WWButton
              type='outline'
              label="CREATE YOUR LINE-UP"
              rightIcon={<LottieView style={styles.lottieContainer} source={AnimatedFile.BlueArrow} autoPlay loop />}
              onPress={() => {
                if (gameState.lineup.length == 0) {
                  navigation.navigate(Screens.CreateLineUp);
                } else if (validateFullLineup().error) {
                  navigation.navigate(Screens.CreateGameLinesUp);
                } else {
                  setConfirmationModal(true)
                }
              }}
            />
            <WWBlankSpace height={hp(2)} />
            <WWButton
              type='outline'
              label="USE MOCK LINE UP"
              rightIcon={<LottieView style={styles.lottieContainer} source={AnimatedFile.BlueArrow} autoPlay loop />}
              onPress={() => {
                navigation.navigate(Screens.MockUpLinesUpDragScreen)
              }
              }
            />
            <WWBlankSpace height={hp(2)} />
            <WWButton
              label="LOAD A PREVIOUS SAVE LINE-UP"
              rightIcon={<LottieView style={styles.lottieContainer} source={AnimatedFile.WhiteArrow} autoPlay loop />}
              onPress={() => {

                if (gameState.lineup.length == 0) {
                  navigation.navigate(Screens.CreateLineUp);
                  ToastMessage.TOAST_LONG_CENTER("No lineup has been added yet!")
                } else if (validateFullLineup().error && !isSubmitted) {
                  navigation.navigate(Screens.CreateGameLinesUp);
                } else {
                  navigation.navigate(Screens.TabScreen)
                }
              }}
            />
            <WWBlankSpace height={hp(2)} />
            <WWText style={[styles.bottomText]} onPress={() => tutorialRef.current?.start(tutorialSteps)}>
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
        <GestureHandlerRootView style={{ height: '90%', backgroundColor: '#fff', paddingBottom: 50 }}>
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
            <WWButton label="SUBMIT" labelStyle={{ fontFamily: FontFamily.OSWALD.MEDIUM, fontSize: FontSize.Size.small_4x, fontWeight: 500 }} type="filled" size="medium" rightIcon={<LottieView style={styles.lottieContainer} source={AnimatedFile.WhiteArrow} autoPlay loop />} onPress={() => { navigation.navigate(Screens.CreateGameLinesUp) }} />
          </WWView>

          {/* </WWScrollView> */}
          {/* </NestableScrollContainer> */}
        </GestureHandlerRootView>
      </WWModal>

      <WWModal isVisible={ConfirmationModal} onRequestClose={() => setConfirmationModal(false)} >
        <ModalHeader
          title="Removing Previous Lineup and Player"
        // onClose={()=>setConfirmationModal(false)}
        />

        <WWView style={{
          backgroundColor: "white", paddingVertical: hp(2), paddingHorizontal: 16, borderBottomLeftRadius: 16,
          borderBottomRightRadius: 16,
        }}>

          <WWView style={{
            // flex: 1,
            flexDirection: "row",
            marginTop: 10,

          }}>
            <WWView style={{
              flex: 1
            }}>

              <WWButton
                label='Cancel'
                type="outline"
                rightIcon={<LottieView style={{
                  height: 30,
                  width: 40
                }} source={AnimatedFile.BlueArrow} autoPlay loop />}
                onPress={() => { setConfirmationModal(false) }}
              />
            </WWView>
            <WWBlankSpace width={wp(2)} />
            <WWView style={{
              flex: 1
            }}>

              <WWButton
                label='Proceed'
                 type='filled'
                backgroundColor="#F5523C"
                // backgroundColor="#F5523C"
                rightIcon={<LottieView style={{
                  height: 30,
                  width: 40
                }} source={AnimatedFile.WhiteArrow} autoPlay loop />}
                onPress={() => {
                  resetGame();
                  navigation.replace(Screens.CreateLineUp)
                }}
              />
            </WWView>
          </WWView>

        </WWView>
      </WWModal>


    </PageBackground>

  );
};

export default Welcome;
