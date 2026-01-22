import { FlatList, StyleSheet, Text, View } from 'react-native'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { hp, useStylesheet, wp } from '../../../controller'
import { WWBlankSpace, WWButton, WWModal, WWText, WWView } from '../../components'
import { BlueInfoCard, GradientCard, Header, LineHeading, ModalHeader, PageBackground, ToolTipButton } from '../../sections'
import { GestureHandlerRootView, ScrollView } from 'react-native-gesture-handler'
import WWEditButton from '../../components/ui/WWEditButton'
import CustomModal, { CustomModalRef } from '../../sections/CustomModal/CustomModal'
import LottieView from 'lottie-react-native'
import { AnimatedFile, IconComponent } from '../../../assets'
import { useColor } from '../../../model'
import { FontSize } from '../../../constants'
import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import { Modal } from 'react-native/types_generated/index'
import DraggableModalContent from '../../sections/DragableModalContent/DragableModalContent'
import DraggableFlatList, { RenderItemParams, ScaleDecorator } from 'react-native-draggable-flatlist'
import WWActionSheet, { WWActionSheetRef } from '../../components/ui/WWActionSheet'
import { useNavigation } from '@react-navigation/native'
import { Screens } from '../../../types'
import ActionSheet from 'react-native-actions-sheet'
import { Player, useSoftballRulesEngine } from '../../../contextapi/SoftballContext'
import { useSoftballMockRulesEngine } from '../../../contextapi/SoftballMockContext'
import { get } from 'react-native/Libraries/TurboModule/TurboModuleRegistry'
import { logoutAuth } from '../../../store/redux/sliceStore/authSlice'
import playerRole from '../../../utils/playerRole'
import { useGameLogEngine } from '../../../contextapi/GameLogContext'
import { getOrdinalSuffix } from '../../../utils/ordinalfunction'
import { showToast } from '../../../utils/showToast'
import { FontFamily } from '../../../assets/fonts'

const Home = () => {
  const colors = useColor()
  const [openEdit, setOpenEdit] = useState(false)
  const [openSubstitution, setOpenSubstitution] = useState(false)
  const [reinstateFlexModal, setReinstateFlexModal] = useState(false);
  const [flexBackModal, setFlexBackModal] = useState(false);

  const navigation = useNavigation();

  const [changePositionStep, setChangePositionStep] = useState(0);


  const [benchSubstitutionStep, setBenchSubstitutionStep] = useState(0);
  const [reentrySubmodal, setReentrySubmodal] = useState(false);

  const [showDpTaIkeField, setShowDpTakeField] = useState(false)
  const editModalref = useRef<CustomModalRef>(null)
  const insets = useSafeAreaInsets();
  const [activeButton, setActiveButton] = useState<string>("FLEX/DP CHANGES");
  const actionSheetRef = useRef<WWActionSheetRef>(null);
  const [ConfirmationModal, setConfirmationModal] = useState(false);


  // const [players, setPlayers] = useState<any>([
  //   { id: '1', title: 'Casey Weiss', variant: 'blue', position: 1 },
  //   { id: '2', title: 'John Doe', variant: 'orange', position: 2 },
  //   { id: '3', title: 'Jane Smith', variant: 'blue', position: 3 },
  //   { id: '4', title: 'Mike Johnson', variant: 'green', position: 4 },
  //   { id: '5', title: 'Sarah Wilson', variant: 'orange', position: 5 },
  //   { id: '6', title: 'David Brown', variant: 'blue', position: 6 },
  //   { id: '7', title: 'Emily Davis', variant: 'grey', position: 7 },
  //   { id: '8', title: 'Robert Taylor', variant: 'green', position: 8 },
  //   { id: '9', title: 'Lisa Anderson', variant: 'orange', position: 9 },
  //   { id: '10', title: 'James Wilson', variant: 'blue', position: 10 },
  // ]);

  const { gameState, resetGame } = useSoftballRulesEngine();
  const [startPlayers, setStarterPlayers] = useState<any>([]);
  const [benchPlayer, setBenchPlayer] = useState<any>([]);
  const [flexBatBattingOrder, setFlexBatBattingOrder] = useState<number | null>(null);


  console.log('gameStateLineUp', gameState.lineup);


  const dpField = gameState.lineup.find(p => p.type === 'DP_FIELD');
  const flexBat = gameState.lineup.find(p => p.type === 'FLEX_BAT');
  const op = gameState.lineup.find(p => p.type === 'OP');

  console.log('dpField', dpField);
  console.log('flexBat', flexBat);
  console.log('op', op);


  // check if there is any Flex bat type player in the lineup
  const isFlexBatExists = useMemo(() => {
    return gameState.lineup.some(p => p.type === 'FLEX_BAT' && !p.isBenched);
  }, [gameState.lineup]);

  console.log('isFlexBatExists', isFlexBatExists);

  useEffect(() => {
    if (isFlexBatExists) {
      const flexBatPlayer = gameState.lineup.find(p => p.type === 'FLEX_BAT' && !p.isBenched);
      if (flexBatPlayer) {
        setFlexBatBattingOrder(flexBatPlayer.battingOrder);
      }
    }
  }, [isFlexBatExists]);






  //* Position Change Modal States
  const [fromPositionId, setFromPositionId] = useState<string | number | undefined>("");
  const [incomingId, setIncomingId] = useState<string | undefined>("");

  const [selectedBenchFlex, setSelectedBenchFlex] = useState<any>(null);
  const [selectPositionModal, setSelectPositionModal] = useState(false);

  const { flexBatsForDP, reinstateDp, reinstateFlex, reinstateOriginalFlex, swapPositions, dpPlaysDefenseForRegular, dpPlaysDefenseForFlex, substitute, substituteBenchForDP, opToFieldFlexToBatDpToBench, convertDpFieldToRegularDp, reEnterFlexPlayer , opToFieldFlexToBenchDpFieldToDp , flexBatwithOriginalDP} = useSoftballMockRulesEngine();
  const { resetGameLog } = useGameLogEngine()
  useEffect(() => {
    const filterStarterPlayers = gameState.lineup
      .filter(pl => !pl.isBenched)
      .sort((a, b) => {
        return a.battingOrder - b.battingOrder;
      });

    const filterBenchPlayers = gameState.lineup.filter(
      pl => pl.isBenched
    );

    setStarterPlayers(filterStarterPlayers);
    setBenchPlayer(filterBenchPlayers);
  }, [gameState]);

  const NonBenchedPlayers = useMemo(() => {
    return gameState.lineup.filter(p => !p.isBenched).sort((a, b) => a.battingOrder - b.battingOrder);
  }, [gameState.lineup]);


  const BenchedPlayers = useMemo(() => {
    return gameState.lineup.filter(p => {
      // Must be benched
      if (!p.isBenched) return false;

      // Starter players: can re-enter if reentriesUsed < 1 (1 re-entry allowed)
      if (p.starter && p.reentriesUsed < 2) {
        return true;
      }

      // Non-starter players: cannot re-enter (0 re-entries allowed)
      if (!p.starter && p.reentriesUsed < 1) {
        return true;
      }

      return false;
    });
  }, [gameState.lineup]);

  const getSelectedPlayer = useCallback(() => {
    return gameState.lineup.find(p => p.id === fromPositionId);
  }, [gameState.lineup, fromPositionId]);


  const getPlayerById = useCallback((id: string) => {
    return gameState.lineup.find(p => p.id === id);
  }, [gameState.lineup]);


  const getSelectedPlayerName = useCallback(() => {
    return getSelectedPlayer()?.player ?? 'N/A';
  }, [getSelectedPlayer]);

  const getSelectedPlayerBattingOrder = useCallback(() => {
    return getSelectedPlayer()?.battingOrder ?? 'N/A';
  },
    [getSelectedPlayer]);

  const getSelectedPlayerPosition = useCallback(() => {
    return getSelectedPlayer()?.position ?? 'N/A';
  }, [getSelectedPlayer]);

  const getRestUnselectedPlayers = useCallback(() => {
    const playingPlayers = gameState.lineup.filter(p => !p.isBenched);
    return playingPlayers.filter(p => p.id !== fromPositionId);
  },
    [gameState.lineup, fromPositionId]);



  const getBenchedPlayerList = useCallback(() => {
    return gameState.lineup.filter(p => {
      // Must be benched
      if (!p.isBenched) return false;


      // Starter players: can re-enter if reentriesUsed < 1 (1 re-entry allowed)
      if (p.starter && p.reentriesUsed < 2) {
        return true;
      }


      // Non-starter players: cannot re-enter (0 re-entries allowed)
      if (!p.starter && p.reentriesUsed < 1) {
        return true;
      }


      return false;
    });
  },
    [gameState]);

  const isDPFlexExists = useMemo(() => {
    return gameState.lineup.some(p => p.type === 'DP' || p.type === 'DP_FIELD' || p.type === 'FLEX' || p.type === 'FLEX_BAT');
  }, [gameState.lineup]);

  const eligibleReentryPlayers = useMemo(() => {
    return gameState.lineup.filter(p => {

      // Only Non DP players
      if (p.type === 'DP' || p.type === 'DP_FIELD') return false;

      // Must be a starter
      if (!p.starter) return false;

      // Must be currently benched
      if (!p.isBenched) return false;

      // Must have used their re-entry allowance
      if (p.reentriesUsed >= 2) return false;

      return true;
    });
  }, [gameState.lineup]);

  const outOfGamePlayers = useMemo(() => {
    return gameState.lineup.filter(p => {
      // Players completely out of game (no re-entries left)
      if (p.starter && p.reentriesUsed >= 2) {
        return true;
      }

      // Non-starters who have already played once
      if (!p.starter && p.reentriesUsed >= 1) {
        return true;
      }

      return false;
    });
  }, [gameState.lineup]);


  const getPlayingPlayerList = useCallback(() => {
    const playingPlayers = gameState.lineup.filter(p => (p.fielding || p.position === 'OP') && !p.isBenched).sort((a, b) => {
      return a.battingOrder - b.battingOrder;
    });
    return playingPlayers;
  },
    [gameState]);

  const fieldingPlayers = useMemo(() => {
    const players = getPlayingPlayerList()
      .filter((p) => p.position !== 'DP')
      .sort((a, b) => {
        // Place battingOrder 10 at the top
        if (a.battingOrder === 10) return -1;
        if (b.battingOrder === 10) return 1;

        // Rest sorted by battingOrder (1,2,3,4...)
        return a.battingOrder - b.battingOrder;
      })

    return players;
  }, [getPlayingPlayerList]);


  const getFlexPlayerName = useCallback(() => {
    return gameState.lineup.find(p => p.type === 'FLEX' && !p.isBenched)?.player ?? 'N/A';
  }, [gameState]);


  const getCurrentFlexBatPlayer = useCallback(() => {
    return gameState.lineup.find(p => p.type === 'FLEX_BAT' && !p.isBenched);
  }, [gameState]);

  const getDpPlayerName = useCallback(() => {
    return gameState.lineup.find(p => p.position === 'DP')?.player ?? 'N/A';
  }, [gameState]);

  const getDPPlayerbattingOrder = useCallback(() => {
    return gameState.lineup.find(p => p.position === 'DP')?.battingOrder ?? 'N/A';
  }, [gameState]);

  const getFlexPlayerId = useCallback(() => {
    return gameState.lineup.find(p => p.type === 'FLEX' && !p.isBenched)?.id;
  },
    [gameState]);

  const isOriginalFlexCanComeback = useCallback(() => {
    return gameState.lineup.find(p => p.originalType === 'FLEX' && p.reentriesUsed < 2) !== undefined;
  }, [gameState]);


  const getOriginalFlexPlayerId = useCallback(() => {
    return gameState.lineup.find(p => p.originalType === 'FLEX')?.id;
  },
    [gameState]);

  const getOriginalFlexPlayerName = useCallback(() => {
    return gameState.lineup.find(p => p.originalType === 'FLEX')?.player;
  },
    [gameState]);

  const getOriginalFlexPlayerOriginalPosition = useCallback(() => {
    return gameState.lineup.find(p => p.originalType === 'FLEX')?.originalPosition;
  },
    [gameState]);


  const getDpPlayerId = useCallback(() => {
    return gameState.lineup.find(p => p.position === 'DP')?.id;
  },
    [gameState]);


  const isFlexBenched = useMemo(() => {
    const flexPlayer = gameState.lineup.find(p => p.type === 'FLEX')
    if(flexPlayer){
      return flexPlayer.isBenched;
    }
    else {
      return true;
    }
  }, [gameState]);


  const isDPisFielding = useCallback(() => {
    const dpPlayer = gameState.lineup.find(p => p.type === 'DP_FIELD')
    return dpPlayer?.fielding;
  }, [gameState]);

  const isFlexisBatting = useCallback(() => {
    const flexPlayer = gameState.lineup.find(p => p.type === 'FLEX_BAT')
    return flexPlayer?.batting;
  }, [gameState]);

  const isDPisBatting = useCallback(() => {
    const dpPlayer = gameState.lineup.find(p => p.position === 'DP')
    return dpPlayer?.batting;
  }, [gameState]);

  const getOrignalDPPlayer = useCallback(() => gameState.lineup.find(p => p.originalPosition === 'DP'), [gameState]);

  const getOriginalDPPlayerName = useCallback(() => {
    return gameState.lineup.find(p => p.originalPosition === 'DP')?.player ?? 'N/A';
  }, [gameState]);

  const getOriginalDPPlayerId = useCallback(() => {
    return gameState.lineup.find(p => p.originalPosition === 'DP' && p.reentriesUsed < 2)?.id;
  }, [gameState]);


  const getOpPlayerId = useCallback(() => {
    return gameState.lineup.find(p => p.position === 'OP')?.id;
  }, [gameState]);

  const getOpPlayerName = useCallback(() => {
    return gameState.lineup.find(p => p.position === 'OP')?.player ?? 'N/A';
  }, [gameState]);

  const isInitialDPSame = useCallback(() => {
    const originalDPPlayer = getOrignalDPPlayer();
    if (originalDPPlayer) {
      return originalDPPlayer.id === getDpPlayerId();
    }
    return false;
  }, [gameState]);

  // Check whether there is player with type flex isExist

  const isExistFlexPlayer = useCallback(() => {
    return gameState.lineup.find(p => p.type === 'FLEX' && !p.isBenched) !== undefined;
  }, [gameState]);


  const renderStartPlayerCard = (item: any) => {

    return (<>
      {item.type?.toLowerCase() === "flex" && <LineHeading title='Flex Player' />}
      <GradientCard
        id={item.id}
        title={item.player}
        // playingPosition={item.position !== "DP" && item.originalType === "DP" ? `Playing: DP / ${item.position}` : item.type === 'FLEX_BAT' ? `Playing: DP / ${item.position}` : `Playing: ${item.position}`}
        playingPosition={item.type === "DP" ? `Playing: DP` : item.type === "DP_FIELD" || item.type === "FLEX_BAT" ? `Playing: DP / ${item.position}` : `Playing: ${item.position}`}
        originalPosition={`Original: ${item.originalPosition}`}
        showNumber={true}
        number={item.type === "DP" ? `${item.battingOrder}/DP` : item.type === "FLEX" ? `${item.battingOrder}/F` : item.type === "FLEX_BAT" ? `${item.battingOrder}/DP` : item.type === "DP_FIELD" ? `${item.battingOrder}/DP` : `${item.battingOrder}`}
        variant={(item.type === "DP") || (item.type === "DP_FIELD") || (item.type === "FLEX_BAT") ? 'blue' : item.type === "FLEX" ? 'orange' : item.type === "OP" ? 'green' : item.type === 'BENCH' ? 'grey' : 'white'}
        showKebabIcon={false}
        showButton={false}
        buttonText="Edit"
        buttonVariant="white"
        onDelete={(id) => {
        }}
        onEdit={(id) => {
        }}
        playerRole={playerRole({ type: item.type, position: item.position })}
      />
    </>)
  }


  const renderBenchPlayerCard = (item: Player) =>
    item.starter && item.reentriesUsed < 2 ? (
      <GradientCard
        id={item.id}
        title={item.player}
        playingPosition={`Playing: ${item.position}`}
        // originalPosition={item.originalType === 'FLEX' ? `Can re-enter as Flex` : `Can re-enter in ${`${item.battingOrder}${getOrdinalSuffix(item.battingOrder)}`} Spot`}
        // originalPosition={item.originalType === 'FLEX' ? item.battingOrder === 10 ? `Can re-enter ${isFlexBatExists && !isExistFlexPlayer() ? `in ${flexBatBattingOrder}${getOrdinalSuffix(flexBatBattingOrder ?? 0)} Spot` : 'in Flex Spot'}` : `Can re-enter in ${item.battingOrder}${getOrdinalSuffix(item.battingOrder)} Spot` : `Can re-enter in ${item.battingOrder}${getOrdinalSuffix(item.battingOrder)} Spot`}
        originalPosition={(() => {

          if(item.originalType !== 'FLEX') {
            return `Can re-enter in ${item.battingOrder}${getOrdinalSuffix(item.battingOrder)} Spot`;
          }

          const hasFlexInLineup = gameState.lineup.some(p => p.type === 'FLEX' && !p.isBenched);
          const hasFlexBatInLineup = gameState.lineup.some(p => p.type === 'FLEX_BAT' && !p.isBenched);
          
          if (hasFlexInLineup) {
            return `Can re-enter in FLEX Spot`;
          }
          
          if (hasFlexBatInLineup) {
            const flexBatPlayer = gameState.lineup.find(p => p.type === 'FLEX_BAT' && !p.isBenched);
            return `Can re-enter in ${flexBatPlayer?.battingOrder}${getOrdinalSuffix(flexBatPlayer?.battingOrder ?? 0)} Spot`;
          }
          
          return item.battingOrder === 10 ? `Can re-enter in FLEX Spot` : `Can re-enter in ${item.battingOrder}${getOrdinalSuffix(item.battingOrder)} Spot`;
        })()}
        showNumber={false}
        variant={item.position == "FLEX" ? "orange" : item.position == "DP" ? "blue" : item.position == "BENCH" ? "grey" : "white"}
        showKebabIcon={false}
        showButton={true}
        buttonText="Re-Enter"
        buttonVariant='orange'
        onButtonPress={(id) => {
          // // Auto-substitute in original batting order
          const currentOccupant = gameState.lineup.find(p => p.battingOrder === item.battingOrder && !p.isBenched);
          const tapPlayer = getPlayerById(id as string);

          console.log('currentOccupant', currentOccupant);
          console.log('tapPlayer', tapPlayer);
          

          switch (tapPlayer?.originalType) {
            case 'FLEX':
              // TODO: Implement FLEX re-entry logic
              switch (currentOccupant?.type) {
                case 'FLEX_BAT':
                  // reinstateOriginalFlex(tapPlayer.id);
                  substitute(tapPlayer.id, currentOccupant.id);
                  break;
                case 'DP_FIELD':
                  reinstateOriginalFlex(tapPlayer.id);
                  break;
                case 'DP':
                  reEnterFlexPlayer(tapPlayer.id);
                  break;
                case 'FLEX':
                  substitute(tapPlayer.id, currentOccupant.id);
                  break;
                default:
                  // TODO: Implement default re-entry logic
                  // Check Whether the currentOccupant is undefined
                  if (currentOccupant) {
                    reinstateOriginalFlex(tapPlayer.id);
                  }
                  else {
                    // Check if there is any FLEX_BAT type player in the lineUp
                    const flexBatPlayer = gameState.lineup.find(p => p.type === 'FLEX_BAT');
                    if (flexBatPlayer) {
                      substitute(tapPlayer.id, flexBatPlayer.id);
                    }
                    else {
                      reinstateOriginalFlex(tapPlayer.id);
                    }
                  }
                  break;
              }
              break;
            case 'DP':
              // TODO: Implement DP re-entry logic
              switch (currentOccupant?.type) {
                case 'FLEX_BAT':
                  reinstateDp(tapPlayer.id);
                  // flexBatwithOriginalDP(currentOccupant.id, tapPlayer.id)
                  break;
                case 'DP_FIELD':
                  substitute(tapPlayer.id, currentOccupant.id);
                  break;
                case 'DP':
                  substitute(tapPlayer.id, currentOccupant.id);
                  break;
                case 'FLEX':
                  // TODO: Implement FLEX re-entry logic
                  break;
                default:

                  break;
              }
              break;
            default:
              substitute(tapPlayer?.id, currentOccupant?.id);
              break;
          }
        }}
      />
    ) :
      (
        <>
          <GradientCard
            id={item.id}
            title={item.player}
            playingPosition={`Playing: ${item.position}`}
            originalPosition={`Original: ${item.originalPosition}`}
            showNumber={false}
            variant={item.position == "FLEX" ? "orange" : item.position == "DP" ? "blue" : item.position == "BENCH" ? "grey" : "white"}
            showKebabIcon={false}
            showButton={false}
            buttonText="Edit"
            buttonVariant="white"
            onDelete={(id) => {
            }}
            onEdit={(id) => {
            }}
            playerRole={playerRole({ type: item.type, position: item.position })}
            onPlayRolePress={() => {
              setIncomingId(item.id);
              setBenchSubstitutionStep(2);
            }}
          />
        </>
      )


  const renderOutPlayerCard = (item: any) => <><GradientCard
    id={item.id}
    title={item.player}
    titleStyle={{ color: "rgba(99, 97, 97, 0.64)", textDecorationLine: 'line-through' }}
    // playingPosition={`Playing: ${item.position}`}
    originalPosition={`Original: ${item.originalPosition}`}
    showNumber={false}
    variant='grey'
    showKebabIcon={false}
    showButton={false}
    buttonText="Edit"
    buttonVariant="white"
    onDelete={(id) => {
    }}
    onEdit={(id) => {
    }}
    playerRole={`Out of Game`}
    playerUnavailable={true}
  /></>

  return (
    <PageBackground>
      <Header
        isHeaderPickShow
        onClickFilter={() => { actionSheetRef?.current?.show() }}
      />

      <WWView
        style={{ flex: 1 }}
      >


        {/* substitution modal */}
        <WWModal
          isVisible={openSubstitution}
          onRequestClose={() => setOpenSubstitution(false)}
          additionalStyles={{ maxHeight: "90%" }}
        >
          <ModalHeader
            title="Substitutions & line-up changes."
            onClose={() => setOpenSubstitution(false)}
          />

          <WWView style={{ padding: 20, backgroundColor: "white", borderBottomLeftRadius: 21, borderBottomRightRadius: 21 }}>
            <BlueInfoCard
              heading='Flex Enters for DP'
              bulletPoints={
                getDpPlayerId()
                  ? [
                    `${getFlexPlayerName()}(Flex) will take ${getDpPlayerName()}’s batting spot #${getDPPlayerbattingOrder()}, ${getDpPlayerName()} leaves the game.`,
                    "Team drops to 9 (temporarily removing the flex)"
                  ]
                  : getOpPlayerId()
                    ? [`This will move the OP to the field`]
                    : isDPisFielding() ? ["DP is already fielding"] : isDPFlexExists ? ["Flex is already batting"] : ["Must start the game with flex to use during the game, cannot add once game starts."]
              }
            />

            <WWView style={{
              // flex: 1,
              flexDirection: "row",
              marginTop: 20,

            }}>
              <WWView style={{
                flex: 1
              }}>

                <WWButton
                  label='Cancel'
                  type='filled'
                  backgroundColor="#F5523C"
                  rightIcon={<LottieView style={{
                    height: 20,
                    width: 20
                  }} source={AnimatedFile.WhiteArrow} autoPlay loop />}
                  onPress={() => {
                    setOpenSubstitution(false)
                  }}
                />
              </WWView>
              <WWBlankSpace width={wp(2)} />
              <WWView style={{
                flex: 1
              }}>

                {getFlexPlayerName() != "N/A" && <WWButton
                  label='Confirm'
                  type='outline'
                  // backgroundColor="#F5523C"
                  rightIcon={<LottieView style={{
                    height: 20,
                    width: 20
                  }} source={AnimatedFile.BlueArrow} autoPlay loop />}
                  onPress={() => {
                    const opPlayer = gameState.lineup.find((player) => player.type === "OP")
                    const dpFieldPlayer = gameState.lineup.find((player) => player.type === "DP_FIELD")
                    const flexPlayer = gameState.lineup.find((player) => player.type === "FLEX")
                    const dpPlayer = gameState.lineup.find((player) => player.type === "DP")

                    const opPlayerId = opPlayer?.id
                    const dpFieldPlayerId = dpFieldPlayer?.id
                    const flexPlayerId = flexPlayer?.id
                    const dpPlayerId = dpPlayer?.id

                    if (opPlayerId) {
                      opToFieldFlexToBatDpToBench(opPlayerId as string, flexPlayerId as string, dpFieldPlayerId as string)
                    }
                    else {
                      flexBatsForDP(flexPlayerId as string, dpPlayerId as string)
                    }

                    setOpenSubstitution(false)
                    actionSheetRef?.current?.hide()
                  }}
                />}
              </WWView>
            </WWView>
          </WWView>

        </WWModal>

        {/* reinstate flex modal */}
        <WWModal
          isVisible={reinstateFlexModal}
          onRequestClose={() => setReinstateFlexModal(false)}
          additionalStyles={{ maxHeight: "90%" }}
        >
          <ModalHeader
            centerText={false}
            title={`Re-instate ${dpField ? 'Flex' : 'DP'}\n(return to 10 players)`}
            onClose={() => {
              setReinstateFlexModal(false)
              setSelectedBenchFlex(null)
            }
            }
          />

          {/* Case 1: No DP or FLEX exists at all */}
          {!isDPFlexExists ? (
            <WWView
              style={{
                padding: 20,
                backgroundColor: "white",
                borderBottomLeftRadius: 21,
                borderBottomRightRadius: 21,
                minHeight: hp(20)
              }}
            >
              <BlueInfoCard
                heading="Cannot Add DP/FLEX Mid-Game"
                bulletPoints={[
                  "Must start the game with FLEX to use during the game",
                  "Cannot add once game starts"
                ]}
              />
              <WWBlankSpace height={hp(2)} />
              <WWButton
                label="Close"
                type="filled"
                backgroundColor="#F5523C"
                rightIcon={
                  <LottieView
                    style={{ height: 30, width: 40 }}
                    source={AnimatedFile.WhiteArrow}
                    autoPlay
                    loop
                  />
                }
                onPress={() => setReinstateFlexModal(false)}
              />
            </WWView>
          ) : (
            /* Case 2: DP/FLEX exists - Show reinstate options */
            <>
              {
                flexBat ?
                  (
                    /* DP Reinstate Flow */
                    <ScrollView
                      style={{
                        padding: 20,
                        backgroundColor: "white",
                        borderBottomLeftRadius: 21,
                        borderBottomRightRadius: 21,
                      }}
                      showsVerticalScrollIndicator={false}
                      contentContainerStyle={{ paddingBottom: 40 }}
                    >
                      {!getOpPlayerId() ? (
                        <>
                          {getOriginalDPPlayerId() && (
                            <>
                              <BlueInfoCard
                                heading={`Option 1: ${getOriginalDPPlayerName()} (Original DP) Re-enters`}
                              />
                              <GradientCard
                                id={getOriginalDPPlayerId() as string}
                                title={getOriginalDPPlayerName()}
                                playingPosition={`Playing: ${getOrignalDPPlayer()?.position}`}
                                originalPosition={`Original: ${getOrignalDPPlayer()?.originalPosition}`}
                                variant="grey"
                                showKebabIcon={false}
                                showButton={true}
                                showNumber={false}
                                buttonText="Click for DP"
                                onButtonPress={() => {
                                  const dpPlayerId = getOriginalDPPlayerId();
                                  reinstateDp(dpPlayerId as string);
                                  setReinstateFlexModal(false);
                                  actionSheetRef?.current?.hide();
                                }}
                              />
                              <WWBlankSpace height={hp(1)} />
                            </>
                          )}
                          <BlueInfoCard
                            heading={`${getOriginalDPPlayerId() ? "Option 2: " : "Option 1: "}Bench Player Becomes New DP`}
                          />

                          <LineHeading title="Select Bench Players" />

                          <FlatList
                            ListEmptyComponent={() => (
                              <WWView style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                                <WWText color={colors.grey2} size={FontSize.Size.small_1x}>
                                  No bench players available
                                </WWText>
                              </WWView>
                            )}
                            data={getBenchedPlayerList().filter((p) => !p.starter)}
                            renderItem={({ item }) => (
                              <GradientCard
                                key={item.id}
                                id={item.id}
                                title={item.player}
                                playingPosition={`Playing: ${item.position}`}
                                originalPosition={`Original: ${item.originalPosition}`}
                                variant="grey"
                                showKebabIcon={false}
                                showButton={true}
                                showNumber={false}
                                buttonText="Click for DP"
                                onButtonPress={(id) => {
                                  substituteBenchForDP(id as string);
                                  setReinstateFlexModal(false);
                                  setTimeout(() => {
                                    actionSheetRef?.current?.hide();
                                  }, 200);
                                }}
                              />
                            )}
                            keyExtractor={(_, index) => index.toString()}
                          />
                        </>
                      ) : (
                        <BlueInfoCard
                          heading="You can't Re-instate as DP is already playing with a position"
                        />
                      )}
                      <WWBlankSpace height={hp(1)} />
                      <WWButton
                        label="Cancel"
                        type="filled"
                        backgroundColor="#F5523C"
                        rightIcon={
                          <LottieView
                            style={{ height: 30, width: 40 }}
                            source={AnimatedFile.WhiteArrow}
                            autoPlay
                            loop
                          />
                        }
                        onPress={() => setReinstateFlexModal(false)}
                      />
                    </ScrollView>
                  ) :
                  /* FLEX Reinstate Flow */
                  (
                    <ScrollView
                      style={{
                        padding: 20,
                        backgroundColor: "white",
                        borderBottomLeftRadius: 21,
                        borderBottomRightRadius: 21,
                      }}
                      showsVerticalScrollIndicator={false}
                      contentContainerStyle={{ paddingBottom: 40 }}
                    >
                      {flexBackModal ?
                        (<>
                          <BlueInfoCard
                            heading="Restore FLEX + New DP"
                            bulletPoints={[
                              `${getCurrentFlexBatPlayer()?.player ?? 'N/A'} returns to FLEX (fields only)`,
                              "Select bench player to become new DP in batting spot #7",
                              "Team returns to 10 players"
                            ]}
                          />

                          {getOrignalDPPlayer()?.reentriesUsed < 2 && <>
                            <LineHeading title="Select Original DP to Re-instate" />

                            <GradientCard
                              id={`${getOrignalDPPlayer()?.id}`}
                              title={`${getOriginalDPPlayerName() ?? 'N/A'}`}
                              playingPosition={`Playing : ${getOrignalDPPlayer()?.position ?? 'N/A'}`}
                              originalPosition={`Original : ${getOrignalDPPlayer()?.originalPosition ?? 'N/A'}`}
                              number={getOrignalDPPlayer()?.battingOrder}
                              variant="white"
                              showKebabIcon={false}
                              showButton={true}
                              showAvatar={true}
                              buttonText="Make DP"
                              onButtonPress={(id) => {
                                // Logic: Current Flex batter → Flex, Bench player → DP spot #7
                                // restoreFlexWithNewDP(getCurrentFlexBatPlayer()?.id, item.id);
                                // substituteBenchForDP(item.id);
                                const originalDPId = getOrignalDPPlayer()?.id;
                                reinstateDp(id ?? originalDPId);
                                setFlexBackModal(false);
                                setReinstateFlexModal(false);
                                actionSheetRef?.current?.hide();
                              }}
                            />

                          </>}

                          <WWBlankSpace height={hp(1)} />

                          <LineHeading title="Select New DP" />

                          {/* Eligible Bench Players for New DP */}
                          {gameState.lineup.filter((p) =>
                            p.isBenched &&
                            p.reentriesUsed < 1 &&
                            p.id !== getCurrentFlexBatPlayer()?.id
                          ).length > 0 ? (
                            gameState.lineup
                              .filter((p) => p.isBenched && p.reentriesUsed < 1 && p.id !== getCurrentFlexBatPlayer()?.id)
                              .map((item) => (
                                <GradientCard
                                  key={item.id}
                                  id={item.id}
                                  title={item.player}
                                  showKebabIcon={false}
                                  showButton={true}
                                  showNumber={false}
                                  buttonText="Make New DP"
                                  onButtonPress={() => {
                                    // Logic: Current Flex batter → Flex, Bench player → DP spot #7
                                    // restoreFlexWithNewDP(getCurrentFlexBatPlayer()?.id, item.id);
                                    substituteBenchForDP(item.id);
                                    setFlexBackModal(false);
                                    setReinstateFlexModal(false);
                                    actionSheetRef?.current?.hide();
                                  }}
                                  playingPosition={`Playing: ${item.position}`}
                                  originalPosition={`Will be: DP (Batting #${getOrignalDPPlayer()?.battingOrder})`}
                                  variant="white"
                                />
                              ))
                          ) : (
                            <WWView style={{ alignItems: "center", padding: 16 }}>
                              <WWText color={colors.grey2}>No eligible bench players for DP</WWText>
                              <WWButton
                                label="Use Original DP Instead"
                                type="outline"
                                onPress={() => {
                                  setFlexBackModal(false);
                                  // Trigger original DP re-entry flow
                                }}
                              />
                            </WWView>
                          )}

                          <WWBlankSpace height={hp(2)} />

                          {/* Back button */}
                          <WWButton
                            label="Back to Regular Reinstate"
                            type="outline"
                            onPress={() => setFlexBackModal(false)}
                            style={{ height: 50, marginBottom: 10 }}
                          />
                        </>)
                        :
                        (<>
                          {!selectedBenchFlex ? (
                            <>
                              <BlueInfoCard
                                heading="Reinstate FLEX Player"
                                bulletPoints={[
                                  "Select bench player to become FLEX",
                                  "Then select which fielding player FLEX replaces"
                                ]}
                              />

                              {getCurrentFlexBatPlayer()?.originalPosition === 'BENCH' && <GradientCard
                                id={getCurrentFlexBatPlayer()?.id}
                                title={getCurrentFlexBatPlayer()?.player ?? 'N/A'}
                                showKebabIcon={false}
                                showButton={true}
                                showNumber={false}
                                buttonText="BACK TO FLEX"
                                onButtonPress={() => {
                                  // Handle back to flex logic here
                                  setFlexBackModal(true);
                                }}
                                playingPosition={`Playing : ${getCurrentFlexBatPlayer()?.position ?? 'N/A'}`}
                                originalPosition={`Original : ${getCurrentFlexBatPlayer()?.originalPosition ?? 'N/A'}`}
                                variant="grey"
                              />}

                              {/* {modalVisible && (
                            <CustomModal
                              ref={modalRef}
                              onClose={() => setModalVisible(false)}
                              title="Modal Example"
                            >
                              <WWText>This is a modal example</WWText>
                            </CustomModal>
                          )} */}






                              {/* Original FLEX Re-entry Option */}
                              {isOriginalFlexCanComeback() && (
                                <>
                                  <LineHeading title="Select Original Flex" />
                                  <WWBlankSpace height={hp(1)} />
                                  <GradientCard
                                    id={getOriginalFlexPlayerId()}
                                    title={getOriginalFlexPlayerName()}
                                    showKebabIcon={false}
                                    showButton={true}
                                    showNumber={false}
                                    buttonText="Re-instate"
                                    onButtonPress={() => {
                                      reinstateOriginalFlex(getOriginalFlexPlayerId() as string);
                                      setReinstateFlexModal(false);
                                    }}
                                    playingPosition="BENCH"
                                    originalPosition={`Original: ${getOriginalFlexPlayerOriginalPosition()}`}
                                    variant="grey"
                                  />
                                  <WWBlankSpace height={hp(1)} />
                                </>
                              )}

                              <LineHeading title="Select Bench Player" />

                              {/* Eligible Bench Players */}
                              <WWText
                                color={colors.grey1}
                                size={FontSize.Size.small_2x}
                                style={{ marginBottom: 8 }}
                              >
                                Eligible Bench Players
                              </WWText>

                              {gameState.lineup.filter((p) => p.isBenched && p.reentriesUsed < 1 && p.id !== getOriginalFlexPlayerId()).length > 0 ? (
                                gameState.lineup
                                  .filter((p) => p.isBenched && p.reentriesUsed < 1 && p.id !== getOriginalFlexPlayerId())
                                  .map((item) => (
                                    <GradientCard
                                      id={item.id}
                                      title={item.player}
                                      showKebabIcon={false}
                                      showButton={true}
                                      showNumber={false}
                                      buttonText="Click for FLEX"
                                      onButtonPress={() => {
                                        const dpfieldPlayer = gameState.lineup.find((p) => p.type === 'DP_FIELD' && !p.isBenched);
                                        // setSelectedBenchFlex(item);
                                        reinstateFlex(item.id, dpfieldPlayer?.id as string);
                                        setReinstateFlexModal(false);
                                        setTimeout(() => {
                                          setSelectPositionModal(true);
                                        }, 500);
                                      }}
                                      playingPosition={`Playing: ${item.position}`}
                                      originalPosition={`Original: ${item.originalPosition}`}
                                      variant="grey"
                                    />
                                  ))
                              ) : (
                                <WWView style={{ alignItems: "center", padding: 16 }}>
                                  <WWText color={colors.grey2}>No eligible bench players</WWText>
                                </WWView>
                              )}
                            </>
                          ) : (
                            /* Step 2: Show only when bench player is selected */
                            <>
                              <BlueInfoCard
                                heading={`${selectedBenchFlex.player} will become FLEX`}
                                bulletPoints={[
                                  "Choose Flex’s Defensive Position",
                                  "The current player at that position will adjust automatically as needed by the rules."
                                ]}
                              />

                              <LineHeading title="Select Flex Position" />

                              {gameState.lineup
                                .filter(p => p.fielding === true && p.type !== 'FLEX')
                                .sort((a, b) => a.battingOrder - b.battingOrder)
                                .map(player => (
                                  <GradientCard
                                    key={player.id}
                                    id={player.id}
                                    title={player.player}
                                    playingPosition={`Playing: ${player.position}`}
                                    originalPosition={`Original: ${player.originalPosition}`}
                                    showKebabIcon={false}
                                    showButton={true}
                                    showNumber={true}
                                    number={player.battingOrder}
                                    variant={player.type === 'DP' ? 'blue' : 'white'}
                                    buttonText="Replace"
                                    buttonVariant="orange"
                                    onButtonPress={() => {
                                      reinstateFlex(selectedBenchFlex.id, player.id);
                                      setSelectedBenchFlex(null);
                                      setReinstateFlexModal(false);
                                      actionSheetRef?.current?.hide();
                                    }}
                                  />
                                ))}

                              <WWBlankSpace height={hp(2)} />

                              {/* Back button to go back to bench selection */}
                              <WWButton
                                label="Back to Bench Selection"
                                type="outline"
                                rightIcon={
                                  <LottieView
                                    style={{ height: 30, width: 40 }}
                                    source={AnimatedFile.BlueArrow}
                                    autoPlay
                                    loop
                                  />
                                }
                                onPress={() => setSelectedBenchFlex(null)}
                                style={{ height: 50, marginBottom: 10 }}
                              />
                            </>
                          )}
                        </>)}

                      <WWBlankSpace height={hp(2)} />
                      <WWButton
                        label="Cancel"
                        type="filled"
                        backgroundColor="#F5523C"
                        rightIcon={
                          <LottieView
                            style={{ height: 30, width: 40 }}
                            source={AnimatedFile.WhiteArrow}
                            autoPlay
                            loop
                          />
                        }
                        onPress={() => {
                          setSelectedBenchFlex(null);
                          setReinstateFlexModal(false);
                        }}
                      />
                    </ScrollView>
                  )
              }
            </>
          )}
        </WWModal>

        {/* change position modal (consolidated) */}
        <WWModal
          isVisible={changePositionStep > 0}
          onRequestClose={() => setChangePositionStep(0)}
          additionalStyles={changePositionStep === 2 ? { maxHeight: "90%" } : undefined}
        >

          <ModalHeader
            title="Change Positions"
            onClose={() => setChangePositionStep(0)}
          />

          <WWView style={{
            height: "90%",
            padding: 20,
            backgroundColor: "white", borderBottomLeftRadius: 16, borderBottomRightRadius: 16
          }}>
            {changePositionStep === 1 ? (
              <>
                <FlatList
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{
                    paddingBottom: 20
                  }}
                  data={gameState.lineup.filter(p => !p.isBenched).sort((a, b) => a.battingOrder - b.battingOrder)}
                  renderItem={({ item, index }) =>
                    <>
                      <GradientCard
                        id={item.id}
                        title={item.player}
                        playingPosition={`Playing: ${item.position}`}
                        originalPosition={`Original: ${item.originalPosition}`}
                        number={item.type === "DP" ? `${item.battingOrder}/DP` : item.type === "FLEX" ? `${item.battingOrder}/F` : item.type === "OP" ? `${item.battingOrder}/OP` : item.battingOrder}
                        variant={item.type == "FLEX" ? "orange" : (item.type == "DP" || item.type == "DP_FIELD") ? "blue" : item.type == "OP" ? "green" : "white"}
                        showKebabIcon={false}
                        showButton={true}
                        buttonText='Change'
                        onButtonPress={(id) => {

                          setFromPositionId(id);
                          // Transition immediately to next step
                          setChangePositionStep(2);
                        }}
                        // buttonColor="#FF8017"
                        buttonVariant='orange'
                        showNumber={true}

                      />
                    </>
                  }
                  keyExtractor={(_, index) => index.toString()}
                // ListFooterComponent={() => }

                />

                <WWBlankSpace height={10} />
                <WWButton
                  label="Cancel"
                  type="filled"
                  backgroundColor={"#F5523C"}
                  rightIcon={<LottieView style={{
                    height: 30,
                    width: 40
                  }} source={AnimatedFile.WhiteArrow} autoPlay loop />}
                  onPress={() => { setChangePositionStep(0) }}
                />
              </>
            ) : (
              <>
                <BlueInfoCard
                  // heading='Sarah Jones currently plays 1B. Change positions with:'
                  heading={`${getSelectedPlayerName()} currently plays ${getSelectedPlayerPosition()}. Change positions with:`}
                />

                <FlatList
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{
                    paddingBottom: 100
                  }}
                  data={getRestUnselectedPlayers()}
                  renderItem={({ item, index }) =>
                    <>
                      <GradientCard
                        id={item.id}
                        title={item.player}
                        playingPosition={`Playing: ${item.position}`}
                        originalPosition={`Original: ${item.originalPosition}`}
                        number={item.type === "DP" ? `${item.battingOrder}/DP` : item.type === "FLEX" ? `${item.battingOrder}/F` : item.type === "OP" ? `${item.battingOrder}/OP` : item.battingOrder}
                        variant={item.type == "FLEX" ? "orange" : (item.type == "DP" || item.type == "DP_FIELD") ? "blue" : item.type == "OP" ? "green" : "white"}
                        showKebabIcon={false}
                        showButton={true}
                        buttonText='Swap'
                        onButtonPress={(id) => {
                          const fromPlayer = getSelectedPlayer();
                          const toPlayer = getPlayerById(id as string);

                          if (!toPlayer) return;

                          const isfromPlayerisDP = fromPlayer?.position === "DP";
                          const istoPlayerisDP = toPlayer?.position === "DP";

                          
                          if (!fromPlayer) return;
                          
                          if (istoPlayerisDP) {
                            if (fromPlayer?.type === "FLEX") {
                              dpPlaysDefenseForFlex(toPlayer?.id, fromPlayer?.id)
                            }
                            else if (fromPlayer?.type === 'regular') {
                              dpPlaysDefenseForRegular(toPlayer?.id, fromPlayer?.id);
                            }
                            setChangePositionStep(0);
                            return;
                          }
                          
                          if (isfromPlayerisDP) {
                            if (toPlayer?.type === "FLEX") {
                              dpPlaysDefenseForFlex(fromPlayer.id, toPlayer.id);
                            }
                            else if (toPlayer?.type === "regular") {
                              dpPlaysDefenseForRegular(fromPlayer.id, toPlayer.id);
                            }
                          } else {
                            swapPositions(toPlayer?.id as string, fromPlayer?.id as string);
                          }
                          setChangePositionStep(0);
                        }}
                        // buttonColor="#FF8017"
                        buttonVariant='orange'
                        showNumber={true}
                      />
                    </>
                  }
                  keyExtractor={(_, index) => index.toString()}
                />
                <WWBlankSpace height={10} />
                <WWView style={{
                  flexDirection: "row",
                }}>
                  <WWView style={{
                    flex: 1
                  }}>

                    <WWButton
                      label='Back'
                      type='outline'
                      // backgroundColor="#F5523C"
                      rightIcon={<LottieView style={{
                        height: 30,
                        width: 40
                      }} source={AnimatedFile.BlueArrow} autoPlay loop />}
                      onPress={() => { setChangePositionStep(1) }}
                    />
                  </WWView>
                  <WWBlankSpace width={wp(2)} />
                  <WWView style={{
                    flex: 1
                  }}>

                    <WWButton
                      label='Cancel'
                      type='filled'
                      backgroundColor="#F5523C"
                      rightIcon={<LottieView style={{
                        height: 30,
                        width: 40
                      }} source={AnimatedFile.WhiteArrow} autoPlay loop />}
                      onPress={() => { setChangePositionStep(0) }}
                    />
                  </WWView>
                </WWView>
              </>
            )}

          </WWView>

        </WWModal>


        {/* dp takes field */}
        <WWModal
          isVisible={showDpTaIkeField}
          onRequestClose={() => setShowDpTakeField(false)}
        // additionalStyles={{ maxHeight: "90%" }}
        >
          <ModalHeader
            title="DP Takes Field "
            onClose={() => setShowDpTakeField(false)}
          />
          <WWView style={{
            height: "90%",
            padding: 20,
            backgroundColor: "white",
            borderBottomLeftRadius: 16,
            borderBottomRightRadius: 16,

          }}>

            {!dpField && !flexBat?
              <>
                <FlatList
                  ListHeaderComponent={
                    <BlueInfoCard
                      heading='DP Takes Field'
                      bulletPoints={[
                        `${getDpPlayerName()} keeps batting spot #${getDPPlayerbattingOrder()}.`,
                        "Player whose fielding position the DP takes becomes the OP and is hitting only",
                        "The OP can swap positions with any fielder, under “Position Changes”",
                        "If you take Flex’s spot: drop to 9 (no OP). If you take a fielder’s spot: that fielder becomes OP."
                      ]}
                    />
                  }
                  showsVerticalScrollIndicator={false}
                  data={fieldingPlayers}
                  contentContainerStyle={{
                    paddingBottom: 20
                  }}
                  renderItem={({ item }) => {
                    return (
                      <GradientCard
                        id={item.id}
                        title={item.player}
                        playingPosition={`Playing: ${item.position}`}
                        originalPosition={`Original: ${item.originalPosition}`}
                        number={item.type === "FLEX" ? `${item.battingOrder}/F` : item.battingOrder}
                        variant={item.type == "FLEX" ? "orange" : item.position == "DP" ? "blue" : item.position == "BENCH" ? "grey" : "white"}
                        showKebabIcon={false}
                        showButton={true}
                        buttonColor={item.type == "FLEX" ? "white" : ""}
                        buttonLabelColor={item.type == "FLEX" ? '#FF8017' : ""}
                        buttonText='Move'
                        onButtonPress={(id) => {
                          const player = gameState.lineup.find((p) => p.id === id)
                          const isFlexPlayer = player?.type === 'FLEX'

                          const dpPlayerId = getDpPlayerId();
                          if (isFlexPlayer) {
                            dpPlaysDefenseForFlex(dpPlayerId as string, id as string)
                          } else {
                            dpPlaysDefenseForRegular(dpPlayerId as string, id as string)
                          }
                          setShowDpTakeField(false)
                          actionSheetRef?.current?.hide()
                        }}
                        showNumber={true}
                        buttonVariant='orange'
                      />
                    )
                  }}
                  keyExtractor={(_, index) => index.toString()}
                />
                <WWBlankSpace height={10} />
                <WWButton
                  label='Cancel'
                  type='filled'
                  backgroundColor="#F5523C"
                  rightIcon={<LottieView style={{
                    height: 30,
                    width: 40
                  }} source={AnimatedFile.WhiteArrow} autoPlay loop />}
                  onPress={() => { setShowDpTakeField(false) }}
                />
              </>
              : (<BlueInfoCard
                heading='DP Takes Field'
                bulletPoints={dpField ? [
                  "DP Player is currently fielding"
                ] : [
                  "Flex Player is currently batting in DP spot.",
                  "DP Player is on Bench."
                ]}
              />)}


          </WWView>
        </WWModal>




        {/* Bench substitution modal (consolidated) */}
        <WWModal
          isVisible={benchSubstitutionStep > 0}
          onRequestClose={() => setBenchSubstitutionStep(0)}
          additionalStyles={{ maxHeight: "90%" }}
        >

          <ModalHeader
            title="Bench Substitution"
            onClose={() => setBenchSubstitutionStep(0)}
          />

          <WWView style={{
            height: "90%",
            padding: 20, backgroundColor: "white", borderBottomLeftRadius: 16, borderBottomRightRadius: 16
          }}>
            {benchSubstitutionStep === 1 ? (
              <>
                <BlueInfoCard
                  heading='Substitution Rules:'
                  bulletPoints={[
                    "Starters may re-enter once."
                  ]}
                />


                <LineHeading title='Select Bench Players' />

                <FlatList
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{
                    paddingBottom: 20,
                  }}
                  data={BenchedPlayers}
                  ListEmptyComponent={() => (
                    <WWView style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                      <WWText color={colors.grey2} size={FontSize.Size.small_1x} >
                        No bench players available
                      </WWText>
                    </WWView>
                  )}
                  renderItem={({ item }) => {

                    if (item.starter) {
                      return (
                        <GradientCard
                          id={item.id}
                          title={item.player}
                          playingPosition={`Currently at ${item.position}`}
                          // originalPosition={`${item.originalPosition}`}
                          variant="grey"
                          showKebabIcon={false}
                          showButton={true}
                          buttonText='Re-Enter'
                          onButtonPress={(id) => {
                            const currentOccupant = gameState.lineup.find(p => p.battingOrder === item.battingOrder && !p.isBenched);
                            const tapPlayer = getPlayerById(id as string);

                            console.log("currentOccupant", currentOccupant);
                            console.log("tapPlayer", tapPlayer);

                            switch (tapPlayer?.originalType) {
                              case 'FLEX':
                                // TODO: Implement FLEX re-entry logic
                                switch (currentOccupant?.type) {
                                  case 'FLEX_BAT':
                                    substitute(tapPlayer.id, currentOccupant.id)
                                    // reinstateOriginalFlex(tapPlayer.id);
                                    setBenchSubstitutionStep(0)
                                    break;
                                  case 'DP_FIELD':
                                    reinstateOriginalFlex(tapPlayer.id);
                                    setBenchSubstitutionStep(0)
                                    break;
                                  case 'DP':
                                    reEnterFlexPlayer(tapPlayer.id);
                                    setBenchSubstitutionStep(0)
                                    break;
                                  case 'FLEX':
                                    substitute(tapPlayer.id, currentOccupant.id);
                                    setBenchSubstitutionStep(0)
                                    break;
                                  default:
                                    // TODO: Implement default re-entry logic
                                    // reinstateOriginalFlex(tapPlayer.id);
                                    if (currentOccupant) {
                                      reinstateOriginalFlex(tapPlayer.id);
                                    }
                                    else {
                                      // Check if there is any FLEX_BAT type player in the lineUp
                                      const flexBatPlayer = gameState.lineup.find(p => p.type === 'FLEX_BAT');
                                      if (flexBatPlayer) {
                                        substitute(tapPlayer.id, flexBatPlayer.id);
                                      }
                                      else {
                                        reinstateOriginalFlex(tapPlayer.id);
                                      }
                                    }
                                    setBenchSubstitutionStep(0)
                                    break;
                                }
                                break;
                              case 'DP':
                                // TODO: Implement DP re-entry logic
                                switch (currentOccupant?.type) {
                                  case 'FLEX_BAT':
                                    reinstateDp(tapPlayer.id);
                                    // flexBatwithOriginalDP(currentOccupant.id, tapPlayer.id);
                                    setBenchSubstitutionStep(0)
                                    break;
                                  case 'DP_FIELD':
                                    substitute(tapPlayer.id, currentOccupant.id);
                                    setBenchSubstitutionStep(0)
                                    break;
                                  case 'DP':
                                    substitute(tapPlayer.id, currentOccupant.id);
                                    setBenchSubstitutionStep(0)
                                    break;
                                  case 'FLEX':
                                    // TODO: Implement FLEX re-entry logic
                                    break;
                                  default:

                                    break;
                                }
                                break;

                              default:
                                substitute(tapPlayer?.id, currentOccupant?.id);
                                setBenchSubstitutionStep(0)
                                break;
                            }

                            setReentrySubmodal(false);
                          }}
                          showNumber={false}
                          buttonVariant='orange'
                          originalPosition='Ready to substitute'
                        />
                      )
                    }
                    return (<GradientCard
                      id={item.id}
                      title={item.player}
                      playingPosition={`${item.position}`}
                      // originalPosition={`${item.originalPosition}`}
                      variant="grey"
                      showKebabIcon={false}
                      showButton={true}
                      buttonText='Select player'
                      onButtonPress={(id) => {
                        setIncomingId(id);
                        setBenchSubstitutionStep(2);
                      }}
                      showNumber={false}
                      buttonVariant='white'
                      originalPosition='Ready to substitute'
                    />)
                  }}
                  keyExtractor={(_, index) => index.toString()}

                // ListFooterComponent={() => {
                //   return 
                // }}
                />
                <WWBlankSpace height={10} />
                <WWButton
                  label='Cancel'
                  type='filled'
                  backgroundColor="#F5523C"
                  rightIcon={<LottieView style={{
                    height: 25,
                    width: 40
                  }} source={AnimatedFile.WhiteArrow} autoPlay loop />}
                  onPress={() => { setBenchSubstitutionStep(0) }}
                />
              </>
            ) : (
              <>
                <LineHeading title='Select Players' />

                <FlatList
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{
                    paddingBottom: 100,
                  }}
                  data={gameState.lineup.filter((p: any) => !p.isBenched).sort((a, b) => a.battingOrder - b.battingOrder)}
                  ListEmptyComponent={() => (
                    <WWView style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                      <WWText color={colors.grey2} size={FontSize.Size.small_1x} >
                        No Players available
                      </WWText>
                    </WWView>
                  )}
                  renderItem={({ item }) => {
                    return <GradientCard
                      id={item.id}
                      title={item.player}
                      playingPosition={`${item.position}`}
                      // originalPosition={`${item.originalPosition}`}
                      variant={item.type === "DP" ? "blue" : item.type === "FLEX" ? "orange" : item.type === "OP" ? "green" : "white"}
                      showKebabIcon={false}
                      showButton={true}
                      buttonText='Replace'
                      onButtonPress={(id) => {
                        substitute(incomingId as string, id as string);
                        setBenchSubstitutionStep(0);
                      }}
                      showNumber={true}
                      number={item.type === "DP" ? `${item.battingOrder}/DP` : item.type === "FLEX" ? `${item.battingOrder}/F` : item.type === "OP" ? `${item.battingOrder}/OP` : item.battingOrder}
                      buttonVariant='orange'
                      originalPosition='Ready to substitute'
                    />
                  }}
                  keyExtractor={(_, index) => index.toString()}
                />
                <WWBlankSpace height={10} />
                <WWView style={{
                  flexDirection: "row",
                }}>
                  <WWView style={{
                    flex: 1
                  }}>
                    <WWButton
                      label='Back'
                      type='outline'
                      rightIcon={<LottieView style={{
                        height: 25,
                        width: 40
                      }} source={AnimatedFile.BlueArrow} autoPlay loop />}
                      onPress={() => { setBenchSubstitutionStep(1) }}
                    />
                  </WWView>
                  <WWBlankSpace width={wp(2)} />
                  <WWView style={{
                    flex: 1
                  }}>
                    <WWButton
                      label='Cancel'
                      type='filled'
                      backgroundColor="#F5523C"
                      rightIcon={<LottieView style={{
                        height: 25,
                        width: 40
                      }} source={AnimatedFile.WhiteArrow} autoPlay loop />}
                      onPress={() => { setBenchSubstitutionStep(0) }}
                    />
                  </WWView>
                </WWView>
              </>
            )}
          </WWView>

        </WWModal>



        {/* Re-entry */}
        {/* Single Modal: Starter Re-entry (Auto-replaces in original batting order) */}
        <WWModal
          isVisible={reentrySubmodal}
          onRequestClose={() => setReentrySubmodal(false)}
          additionalStyles={{ maxHeight: "90%" }}
        >
          <ModalHeader
            title="Starter Re-entry"
            onClose={() => setReentrySubmodal(false)}
          />

          <WWView style={{ padding: 20, backgroundColor: "white", borderBottomLeftRadius: 16, borderBottomRightRadius: 16 }}>
            <BlueInfoCard
              heading='Re-entry Rules:'
              bulletPoints={[
                "Starters re-enter in their original batting order.",
                "Current occupant of that spot goes to bench.",
                "Starters get 1 re-entry each."
              ]}
            />

            <LineHeading title='Eligible Re-entry Players (Non DP Players)' />

            <FlatList
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 100 }}
              data={eligibleReentryPlayers}
              ListEmptyComponent={() => (
                <WWView style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 40 }}>
                  <WWText color={colors.grey2} size={FontSize.Size.small_1x}>
                    No eligible starters for re-entry
                  </WWText>
                </WWView>
              )}
              renderItem={({ item }) => (
                <GradientCard
                  key={item.id}
                  id={item.id}
                  title={item.player}
                  playingPosition={`Batting Order: #${item.battingOrder}`}
                  originalPosition={`Original: ${item.originalPosition}`}
                  variant="grey"
                  showKebabIcon={false}
                  showButton={true}
                  buttonText='Re-enter'
                  onButtonPress={() => {
                    // Auto-substitute in original batting order
                    const currentOccupant = gameState.lineup.find(p => p.battingOrder === item.battingOrder && p.id !== item.id);
                    if (currentOccupant) {
                      substitute(item.id, currentOccupant.id);
                    }
                    setReentrySubmodal(false);
                  }}
                  showNumber={false}
                  buttonVariant='orange'
                />
              )}
              keyExtractor={(item) => item.id}
            />

            <WWButton
              label='Cancel'
              type='filled'
              backgroundColor="#F5523C"
              rightIcon={<LottieView style={{ height: 25, width: 40 }} source={AnimatedFile.WhiteArrow} autoPlay loop />}
              onPress={() => setReentrySubmodal(false)}
            />
          </WWView>
        </WWModal>


        {/* End Simulation Confirmation Modal */}
        <WWModal isVisible={ConfirmationModal} onRequestClose={() => setConfirmationModal(false)} >
          <ModalHeader
            title="Do you want to end the simulation?"
            subHeading="This will reset the game and all substitutions and Lineups changes will be lost."
            onClose={() => setConfirmationModal(false)}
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
                  type='outline'
                  rightIcon={<LottieView style={{
                    height: 30,
                    width: 40
                  }} source={AnimatedFile.BlueArrow} autoPlay loop />}
                  onPress={() => { setConfirmationModal(false) }}
                  style={{ height: 50 }}
                />
              </WWView>
              <WWBlankSpace width={wp(2)} />
              <WWView style={{
                flex: 1
              }}>

                <WWButton
                  label='Proceed'
                  backgroundColor="#F5523C"
                  type='filled'
                  rightIcon={<LottieView style={{
                    height: 30,
                    width: 40
                  }} source={AnimatedFile.WhiteArrow} autoPlay loop />}
                  onPress={() => {
                    setConfirmationModal(false)
                    // resetGame();
                    // resetGameLog();
                    navigation.replace(Screens.Welcome);
                  }}
                  style={{ height: 50 }}
                />
              </WWView>
            </WWView>

          </WWView>
        </WWModal>



        {/* Main Screen */}
        <WWView style={{ paddingHorizontal: 10, backgroundColor: "", position: "relative", }}>
          <>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 80 }}>
              {/* FlatList 1: Current Lineup */}
              {NonBenchedPlayers.length > 0 && (
                <>
                  <LineHeading title='Current Lineup' subtitle='Batting Order (1-9)' />
                  <FlatList
                    data={NonBenchedPlayers}
                    keyExtractor={(item, index) => `lineup-${item.id}-${index}`}
                    showsVerticalScrollIndicator={false}
                    scrollEnabled={false}
                    renderItem={({ item }) => renderStartPlayerCard(item)}
                  />
                </>
              )}

              {/* FlatList 2: Available Bench */}
              <WWView>
                <LineHeading title='Available Bench' />
                <FlatList
                  data={BenchedPlayers}
                  keyExtractor={(item, index) => `bench-${item.id}-${index}`}
                  showsVerticalScrollIndicator={false}
                  scrollEnabled={false}
                  renderItem={({ item }) => renderBenchPlayerCard(item)}
                  ListEmptyComponent={<WWText family={FontFamily.INTER.SEMI_BOLD} style={{ textAlign: 'center', color: '#666' }}>No players available on bench</WWText>}
                />

                {/* FlatList 3: Out of Game Players */}
                <FlatList
                  data={outOfGamePlayers}
                  keyExtractor={(item, index) => `out-${item.id}-${index}`}
                  showsVerticalScrollIndicator={false}
                  scrollEnabled={false}
                  renderItem={({ item }) => renderOutPlayerCard(item)}
                />
              </WWView>

              {/* End Simulation Button */}
              <WWView style={{ flex: 1, marginTop: 10 }}>
                <WWButton
                  label='End Simulation'
                  type="filled"
                  rightIcon={
                    <LottieView
                      style={{ height: 30, width: 40 }}
                      source={AnimatedFile.WhiteArrow}
                      autoPlay
                      loop
                    />
                  }
                  onPress={() => setConfirmationModal(true)}
                  style={{ paddingVertical: 15 }}
                />
              </WWView>

            </ScrollView>
          </>


        </WWView>
      </WWView>




      <ActionSheet ref={actionSheetRef} containerStyle={{ borderTopLeftRadius: 22, borderTopRightRadius: 22 }}>
        <ModalHeader
          title="Substitutions & line-up changes"
          onClose={() => actionSheetRef?.current?.hide()}

        />

        <WWView safeArea={{ bottom: true }} style={{
          padding: 10,
          backgroundColor: "white",
          justifyContent: 'space-between',
          gap: 20,
          paddingBottom: wp(10)
        }}>
          <WWView style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <WWView style={{ gap: 12 }}>
              <ToolTipButton
                label="FLEX/DP CHANGES"
                type={activeButton === 'FLEX/DP CHANGES' ? 'blue' : 'grey'}
                onPress={() => setActiveButton('FLEX/DP CHANGES')}
              />
              <ToolTipButton
                label="POSITION CHANGES"
                type={activeButton === 'POSITION CHANGES' ? 'blue' : 'grey'}
                onPress={() => setActiveButton('POSITION CHANGES')}
              />
              <ToolTipButton
                label="BENCH SUBSTITUTIONS"
                type={activeButton === 'BENCH SUBSTITUTIONS' ? 'blue' : 'grey'}
                onPress={() => setActiveButton('BENCH SUBSTITUTIONS')}
              />
            </WWView>

            {activeButton === 'FLEX/DP CHANGES' && (
              <WWView style={{ flex: 1, gap: 12, }}>
                <WWButton
                  labelStyle={{ textAlign: 'center', fontSize: 12 }}
                  label="Flex Enters for DP"
                  type="outline"
                  onPress={() => {
                    actionSheetRef?.current?.hide()
                    setTimeout(() => {
                      setOpenSubstitution(true);
                    }, 200);

                  }}
                />
                {(dpField || flexBat) && !op && <WWButton
                  labelStyle={{ textAlign: 'center', fontSize: 11 }}
                  label={`Reinstate ${dpField ? 'Flex' : 'DP'} (Back to 10)`}
                  type="secondary"
                  onPress={() => {
                    actionSheetRef?.current?.hide()
                    setTimeout(() => {
                      setReinstateFlexModal(true);
                    }, 200);
                  }}
                />}
                {!isFlexBenched && <WWButton
                  labelStyle={{ textAlign: 'center', fontSize: 12 }}
                  label={`Drop to 9 / Remove Flex`}
                  type="filled"
                  onPress={() => {

                   
                    const opPlayer =  gameState.lineup.find(player => player.position === "OP" && !player.isBenched);
                    const flexPlayerId = getFlexPlayerId();
                    
                     // check whether there is OP in the lineup
                    if (opPlayer) {
                      const dpFieldPlayerId = gameState.lineup.find(player => player.type === 'DP_FIELD' && !player.isBenched)?.id; 
                      opToFieldFlexToBenchDpFieldToDp(opPlayer.id, flexPlayerId , dpFieldPlayerId);
                    }
                    // if there is no OP in the lineup
                    else {
                      const dpPlayerId = gameState.lineup.find(player => player.type === 'DP' && !player.isBenched)?.id; 
                      dpPlaysDefenseForFlex(dpPlayerId, flexPlayerId);
                    }
                    actionSheetRef?.current?.hide();
                  }}
                />}
                
              </WWView>
            )}

            {activeButton === 'POSITION CHANGES' && (
              <WWView style={{ flex: 1, gap: 12 }}>
                <WWButton
                  labelStyle={{ textAlign: 'center', fontSize: 12 }}
                  label="CHANGE POSITION"
                  type="outline"
                  onPress={() => {
                    actionSheetRef?.current?.hide()
                    setTimeout(() => {
                      setChangePositionStep(1)
                    }, 200);
                  }}
                />
                <WWButton
                  labelStyle={{ textAlign: 'center', fontSize: 12 }}
                  label="DP TAKES FIELD"
                  type="filled"
                  onPress={() => {
                    actionSheetRef?.current?.hide()
                    setTimeout(() => {
                      setShowDpTakeField(true);
                    }, 200);
                  }}
                />
              </WWView>
            )}

            {activeButton === 'BENCH SUBSTITUTIONS' && (
              <WWView style={{ flex: 1, gap: 12 }}>
                <WWButton
                  labelStyle={{ textAlign: 'center', fontSize: 12 }}
                  label="BENCH SUB"
                  type="outline"
                  onPress={() => {
                    actionSheetRef?.current?.hide();
                    setTimeout(() => {
                      setBenchSubstitutionStep(1);
                    }, 200);
                  }}
                />
                {/* <WWButton
                  labelStyle={{ textAlign: 'center', fontSize:12 }}
                  label="RE-ENTRY"
                  type="filled"
                  onPress={() => {
                    actionSheetRef?.current?.hide();
                    setTimeout(() => {
                      setReentrySubmodal(true);
                    }, 200);

                  }}
                /> */}
              </WWView>
            )}
          </WWView>

          {/* <WWButton
            label="APPLY"
            type="filled"
            backgroundColor={"#FF8017"}
            rightIcon={<LottieView style={{
              height: 30,
              width: 40
            }} source={AnimatedFile.WhiteArrow} autoPlay loop />}
            onPress={() => { actionSheetRef?.current?.hide() }}
            style={{ marginBottom: insets.bottom ? insets.bottom : 20 }}
          /> */}
        </WWView>
      </ActionSheet>

    </PageBackground>

  )
}

export default Home

const styles = StyleSheet.create({})
