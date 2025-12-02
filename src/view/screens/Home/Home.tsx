import { FlatList, StyleSheet, Text, View } from 'react-native'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { hp, useStylesheet, wp } from '../../../controller'
import { WWBlankSpace, WWButton, WWFlatList, WWModal, WWText, WWView } from '../../components'
import { BlueInfoCard, GradientCard, Header, LineHeading, ModalHeader, PageBackground, ToolTipButton } from '../../sections'
import { GestureHandlerRootView, ScrollView } from 'react-native-gesture-handler'
import WWEditButton from '../../components/ui/WWEditButton'
import CustomModal, { CustomModalRef } from '../../sections/CustomModal/CustomModal'
import LottieView from 'lottie-react-native'
import { AnimatedFile } from '../../../assets'
import { useColor } from '../../../model'
import { FontSize } from '../../../constants'
import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import { Modal } from 'react-native/types_generated/index'
import DraggableModalContent from '../../sections/DragableModalContent/DragableModalContent'
import DraggableFlatList, { RenderItemParams, ScaleDecorator } from 'react-native-draggable-flatlist'
import { useSoftballRulesEngine } from '../../../hooks/useSoftballRulesEngine'
import WWActionSheet, { WWActionSheetRef } from '../../components/ui/WWActionSheet'
import { useNavigation } from '@react-navigation/native'
import { Screens } from '../../../types'
import { useSoftballMockRulesEngine } from '../../../hooks/useMockLineUpRulesEngine'
import ActionSheet from 'react-native-actions-sheet'

const Home = () => {
  const colors = useColor()
  const [openEdit, setOpenEdit] = useState(false)
  const [openSubstitution, setOpenSubstitution] = useState(false)
  const [reinstateFlexModal, setReinstateFlexModal] = useState(false);
  const navigation = useNavigation();

  const [changePositionFirst, setChangePositionFirst] = useState(false)
  const [changePositionSecond, setChangePositionSecond] = useState(false)


  const [benchSubstitutionFirst, setBenchSubstitutionFirst] = useState(false)
  const [benchSubstitutionSecond, setBenchSubstitutionSecond] = useState(false)

  const [showDpTaIkeField, setShowDpTakeField] = useState(false)
  const editModalref = useRef<CustomModalRef>(null)
  const insets = useSafeAreaInsets();
  const [activeButton, setActiveButton] = useState<string>("FLEX/DP CHANGES");
  const actionSheetRef = useRef<WWActionSheetRef>(null);


  const [players, setPlayers] = useState<any>([
    { id: '1', title: 'Casey Weiss', variant: 'blue', position: 1 },
    { id: '2', title: 'John Doe', variant: 'orange', position: 2 },
    { id: '3', title: 'Jane Smith', variant: 'blue', position: 3 },
    { id: '4', title: 'Mike Johnson', variant: 'green', position: 4 },
    { id: '5', title: 'Sarah Wilson', variant: 'orange', position: 5 },
    { id: '6', title: 'David Brown', variant: 'blue', position: 6 },
    { id: '7', title: 'Emily Davis', variant: 'grey', position: 7 },
    { id: '8', title: 'Robert Taylor', variant: 'green', position: 8 },
    { id: '9', title: 'Lisa Anderson', variant: 'orange', position: 9 },
    { id: '10', title: 'James Wilson', variant: 'blue', position: 10 },
  ]);

  const { gameState } = useSoftballRulesEngine();

  console.log('gameState', gameState);


  const [startPlayers, setStarterPlayers] = useState<any>([]);
  const [benchPlayer, setBenchPlayer] = useState<any>([]);

  console.log('startPlayers', startPlayers);
  console.log('benchPlayer', benchPlayer);




  //* Position Change Modal States
  const [fromPositionId, setFromPositionId] = useState<string>("");
  const [toPositionId, setToPositionId] = useState<string>("");

  const {flexBatsForDP ,reinstateDp} = useSoftballMockRulesEngine();


  useEffect(() => {
    const filterStarterPlayers = gameState.lineup
      .filter(pl => pl.starter === true && pl.type !== 'BENCH')
      .sort((a, b) => {
        // const posA = a.position?.toLowerCase();
        // const posB = b.position?.toLowerCase();

        // // If A is FLEX, move A after B
        // if (posA === "flex" && posB !== "flex") return 1;

        // // If B is FLEX, move B after A
        // if (posB === "flex" && posA !== "flex") return -1;

        // return 0; // keep original order otherwise

        // based on batting order
        return a.battingOrder - b.battingOrder;
      });

    console.log('filterStarterPlayers', filterStarterPlayers);

    const filterBenchPlayers = gameState.lineup.filter(
      pl => pl.type === "BENCH"
    );

    setStarterPlayers(filterStarterPlayers);
    setBenchPlayer(filterBenchPlayers);
  }, [gameState.lineup]);


  const getBenchedPlayerList = useCallback(() => {
    return gameState.lineup.filter(p => p.type === 'BENCH')
  },
  [gameState]);


  const getAllPlayerList = useCallback(() => {
    return gameState.lineup
  },
    [gameState]);

  const getFlexPlayerName = useCallback(() => {
    return gameState.lineup.find(p => p.type === 'FLEX')?.player ?? 'N/A';
  }, [gameState]);

  const getDpPlayerName = useCallback(() => {
    return gameState.lineup.find(p => p.originalPosition === 'DP')?.player ?? 'N/A';
  }, [gameState]);

  const getDPPlayerbattingOrder = useCallback(() => {
    return gameState.lineup.find(p =>p.originalPosition === 'DP')?.battingOrder ?? 'N/A';
  }, [gameState]);

  const getFlexPlayerId = useCallback(() => {
    return gameState.lineup.find(p => p.type === 'FLEX')?.id;
  },
    [gameState]);

  const getDpPlayerId = useCallback(() => {
    return gameState.lineup.find(p => p.originalPosition === 'DP')?.id;
  },
    [gameState]);

  const renderStartPlayerCard = (item: any) => <>
    {item.position?.toLowerCase() === "flex" && <LineHeading title='Flex Player' />}
    <GradientCard
      id={item.id}
      title={item.player}
      playingPosition={`Playing: ${item.position}`}
      originalPosition={`Original: ${item.originalPosition}`}
      showNumber={true}
      number={item.battingOrder}
      variant={item.type == "FLEX" ? "orange" : item.position == "DP" ? "blue" : item.type == "regular" && item.position == "BENCH" ? "grey" : "white"}
      showKebabIcon={false}
      // onKebabPress={() => handleKebabPress(item.id)}
      showButton={false}
      buttonText="Edit"
      buttonVariant="white"
      onDelete={(id) => {
      }}
      onEdit={(id) => {
      }}
    />
  </>



  const renderBenchPlayerCard = (item: any) => <>    <GradientCard
    id={item.id}
    title={item.player}
    playingPosition={`Playing: ${item.position}`}
    originalPosition={`Original: ${item.originalPosition}`}
    showNumber={false}
    variant={item.position == "FLEX" ? "orange" : item.position == "DP" ? "blue" : item.position == "BENCH" ? "grey" : "white"}
    showKebabIcon={false}
    // onKebabPress={() => handleKebabPress(item.id)}
    showButton={false}
    buttonText="Edit"
    buttonVariant="white"
    onDelete={(id) => {
    }}
    onEdit={(id) => {
    }}
  /></>




  const renderItem = ({ item, drag, isActive }: RenderItemParams<any>) => {
    return (
      <ScaleDecorator>
        <GradientCard
          title={item.title}
          playingPosition={`Pos ${item.position}`}
          originalPosition={`Pos ${item.position}`}
          number={item.position}
          variant={item.variant}
          showKebabIcon={true}
          showButton={false}
          showAvatar={true}
          onEdit={() => { }}
          onDelete={() => { }}
          // Add long press to the entire card for dragging
          onLongPress={drag}
          isActive={isActive}
        />
      </ScaleDecorator>
    );
  };


  return (
    <PageBackground>
      <Header
        isHeaderPickShow
        onClickFilter={() => { actionSheetRef?.current?.show() }}
      />

      <WWView
        style={{ flex: 1 }}
      >

        {/* edit modal */}
        <WWModal
          isVisible={openEdit}
          onRequestClose={() => setOpenEdit(false)}
          additionalStyles={{ maxHeight: "90%" }}
        >
          <ModalHeader
            title="Hold and drag your player’s name to move their spot in the batting order, or to the bench."
          // onClose={() => setOpenEdit(false)}
          />
          <GestureHandlerRootView style={{ height: '80%' }}>
            <DraggableFlatList
              key={players.map((p: any) => p.id).join('-')}
              data={players}
              keyExtractor={(item) => item.id}
              renderItem={renderItem}
              onDragEnd={({ data, from, to }) => {
                if (from === to) return;
                // Get the original array before library's reorder
                // We need to perform a SWAP, not a reorder
                const newPlayers = [...players];

                // Swap using temp variable
                const temp = newPlayers[from];
                newPlayers[from] = newPlayers[to];
                newPlayers[to] = temp;

                // Update positions
                newPlayers[from] = { ...newPlayers[from], position: from + 1 };
                newPlayers[to] = { ...newPlayers[to], position: to + 1 };

                setPlayers(newPlayers);
              }}
              extraData={players}
              showsVerticalScrollIndicator={false}
              activationDistance={120}
              autoscrollThreshold={100}
              autoscrollSpeed={200}
              contentContainerStyle={{
                paddingHorizontal: 16,
                paddingVertical: 8,
                backgroundColor: '#fff',
                borderBottomLeftRadius: 25,
                borderBottomRightRadius: 25
              }}
            />
          </GestureHandlerRootView>
        </WWModal>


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
              heading='Flex Bats for DP'
              bulletPoints={[
                `${getFlexPlayerName()}(Flex) will take ${getDpPlayerName()}’s batting spot #${getDPPlayerbattingOrder()}, ${getDpPlayerName()} leaves the game.`,
                "Team drops to 9 (temporarily removing the flex)"
              ]}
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

                <WWButton
                  label='Confirm'
                  type='outline'
                  // backgroundColor="#F5523C"
                  rightIcon={<LottieView style={{
                    height: 20,
                    width: 20
                  }} source={AnimatedFile.BlueArrow} autoPlay loop />}
                  onPress={() => {
                    const flexPlayerId = getFlexPlayerId()
                    const dpPlayerId = getDpPlayerId()
                    flexBatsForDP(flexPlayerId as string, dpPlayerId as string)
                    setOpenSubstitution(false)
                    actionSheetRef?.current?.hide()
                  }}
                />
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
            title={`Re-instate Flex/DP\n(return to 10 players)`}
            onClose={() => setReinstateFlexModal(false)}
          />

          <ScrollView
            style={{
              padding: 20, backgroundColor: "white",
              borderBottomLeftRadius: 21,
              borderBottomRightRadius: 21,
            }}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 40 }}
          >
            <BlueInfoCard
              heading={`${getDpPlayerName()} (Original DP) Re-enters`}
              onPress={() => {
                const dpPlayerId = getDpPlayerId()
                reinstateDp(dpPlayerId as string)
                setReinstateFlexModal(false)
                actionSheetRef?.current?.hide()
              }}
            />
            <WWBlankSpace height={hp(1)} />
            <BlueInfoCard
              heading='Option 2: Bench Player Becomes New DP'
            />

            <LineHeading title='Select Bench Players' />

            <FlatList
              ListEmptyComponent={() => (
                <WWView style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                  <WWText color={colors.grey2} size={FontSize.Size.small_1x} >
                    No bench players available
                  </WWText>
                </WWView>
              )}
              data={getBenchedPlayerList().filter(p => !p.starter)}
              renderItem={({ item }) => {
                return <GradientCard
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
                />
              }}
              keyExtractor={(_, index) => index.toString()}
            />
            <WWBlankSpace height={hp(1)} />
            <WWButton
              label="Cancel"
              type="filled"
              backgroundColor={"#F5523C"}
              rightIcon={<LottieView style={{
                height: 30,
                width: 40
              }} source={AnimatedFile.WhiteArrow} autoPlay loop />}
              onPress={() => { setReinstateFlexModal(false) }}
            />
          </ScrollView>

        </WWModal>

        {/* change position first modal */}
        <WWModal
          isVisible={changePositionFirst}
          onRequestClose={() => setChangePositionFirst(false)}
          additionalStyles={{ maxHeight: "90%" }}
        >

          <ModalHeader
            title="Change Positions"
            onClose={() => setChangePositionFirst(false)}
          />

          <WWView style={{ padding: 20, backgroundColor: "white", borderBottomLeftRadius: 16, borderBottomRightRadius: 16 }}>
            {/* <LineHeading title='Select who Blake Martinez will replace' fontSize={FontSize.Size.small_2x} /> */}

            <FlatList
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingBottom: 50
              }}
              data={getAllPlayerList()}
              renderItem={({ item, index }) =>
                <>
                  <GradientCard
                    id={item.id}
                    title={item.player}
                    playingPosition={`Playing: ${item.position}`}
                    originalPosition={`Original: ${item.originalPosition}`}
                    number={item.battingOrder}
                    variant={item.position == "FLEX" ? "orange" : item.position == "DP" ? "blue" : item.position == "BENCH" ? "grey" : "white"}
                    showKebabIcon={false}
                    showButton={true}
                    buttonText='Change'
                    onButtonPress={(id) => {
                      console.log('id', id);
                      setChangePositionSecond(true);
                    }}
                    // buttonColor="#FF8017"
                    buttonVariant='orange'
                    showNumber={true}

                  />
                </>
              }
              keyExtractor={(_, index) => index.toString()}
              ListFooterComponent={() => <WWButton
                label="Cancel"
                type="filled"
                backgroundColor={"#F5523C"}
                rightIcon={<LottieView style={{
                  height: 30,
                  width: 40
                }} source={AnimatedFile.WhiteArrow} autoPlay loop />}
                onPress={() => { setChangePositionFirst(false) }}
              />}

            />



          </WWView>

        </WWModal>
        {/* change position second modal */}
        <WWModal
          isVisible={changePositionSecond}
          onRequestClose={() => setChangePositionSecond(false)}
          additionalStyles={{ maxHeight: "90%" }}
        >

          <ModalHeader
            title="Change Positions"
            onClose={() => setChangePositionSecond(false)}
          />

          <WWView style={{ padding: 20, backgroundColor: "white", borderBottomLeftRadius: 16, borderBottomRightRadius: 16 }}>

            <BlueInfoCard
              heading='Sarah Jones currently plays 1B. Change positions with:'
            />

            <FlatList
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingBottom: 100
              }}
              data={Array(10).fill(1)}
              renderItem={({ item, index }) =>
                <>
                  <GradientCard
                    variant={"white"}
                    showKebabIcon={false}
                    showButton={true}
                    buttonText='Click'
                    // buttonColor="#FF8017"
                    buttonVariant='orange'
                    showNumber={true}
                    number={index + 1}
                    showAvatar={false}


                  />
                </>
              }
              keyExtractor={(_, index) => index.toString()}
              ListFooterComponent={() =>

                <WWView style={{
                  // flex: 1,
                  flexDirection: "row",
                  marginTop: 20,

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
                      onPress={() => { setChangePositionSecond(false) }}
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
                      onPress={() => { setChangePositionSecond(false) }}
                    />
                  </WWView>
                </WWView>

              }

            />



          </WWView>

        </WWModal>


        {/* dp takes field */}
        <WWModal
          isVisible={showDpTaIkeField}
          onRequestClose={() => setShowDpTakeField(false)}
          additionalStyles={{ maxHeight: "90%" }}
        >
          <ModalHeader
            title="DP Takes Field "
            onClose={() => setShowDpTakeField(false)}
          />
          <WWView style={{
            padding: 20, backgroundColor: "white",
            borderBottomLeftRadius: 16,
            borderBottomRightRadius: 16,

          }}>

            <FlatList
              ListHeaderComponent={
                <BlueInfoCard
                  heading='DP Takes Field'
                  bulletPoints={[
                    "DP keeps batting spot #7.",
                    "Player whose fielding position the DP takes becomes the OP and is hitting only",
                    "The OP can swap positions with any fielder, under “Position Changes”"
                  ]}
                />
              }
              showsVerticalScrollIndicator={false}
              data={Array(10).fill(1)}
              contentContainerStyle={{
                paddingBottom: 100
              }}
              renderItem={({ item }) => {
                return <GradientCard
                  variant="white"
                  showKebabIcon={false}
                  showButton={true}
                  buttonText='Move'
                  showNumber={false}
                  buttonVariant='orange'
                />
              }}
              keyExtractor={(_, index) => index.toString()}

              ListFooterComponent={() => {
                return <WWButton
                  label='Cancel'
                  type='filled'
                  backgroundColor="#F5523C"
                  rightIcon={<LottieView style={{
                    height: 30,
                    width: 40
                  }} source={AnimatedFile.WhiteArrow} autoPlay loop />}
                  onPress={() => { setShowDpTakeField(false) }}
                />
              }}
            />


          </WWView>
        </WWModal>




        {/* Bench substitution first */}
        <WWModal
          isVisible={benchSubstitutionFirst}
          onRequestClose={() => setBenchSubstitutionFirst(false)}
          additionalStyles={{ maxHeight: "90%" }}
        >

          <ModalHeader
            title="Bench Substitution"
            onClose={() => setBenchSubstitutionFirst(false)}
          />

          <WWView style={{ padding: 20, backgroundColor: "white", borderBottomLeftRadius: 16, borderBottomRightRadius: 16 }}>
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
                paddingBottom: 200,
              }}
              data={getBenchedPlayerList()}
              ListEmptyComponent={() => (
                <WWView style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                  <WWText color={colors.grey2} size={FontSize.Size.small_1x} >
                    No bench players available
                  </WWText>
                </WWView>
              )}
              renderItem={({ item }) => {
                return <GradientCard
                  id={item.id}
                  title={item.player}
                  playingPosition={`${item.position}`}
                  // originalPosition={`${item.originalPosition}`}
                  variant="grey"
                  showKebabIcon={false}
                  showButton={true}
                  buttonText='Select player'
                  showNumber={false}
                  buttonVariant='white'
                  originalPosition='Ready to substitute'
                />
              }}
              keyExtractor={(_, index) => index.toString()}

              ListFooterComponent={() => {
                return <WWButton
                  label='Cancel'
                  type='filled'
                  backgroundColor="#F5523C"
                  rightIcon={<LottieView style={{
                    height: 25,
                    width: 40
                  }} source={AnimatedFile.WhiteArrow} autoPlay loop />}
                  onPress={() => { setBenchSubstitutionFirst(false) }}
                />
              }}
            />
          </WWView>

        </WWModal>


        {/* Bench substitution second */}
        <WWModal
          isVisible={benchSubstitutionSecond}
          onRequestClose={() => setBenchSubstitutionSecond(false)}
          additionalStyles={{ maxHeight: "90%" }}
        >

          <ModalHeader
            title="Bench Substitution"
            onClose={() => setBenchSubstitutionSecond(false)}
          />

          <WWView style={{ padding: 20, backgroundColor: "white", borderBottomLeftRadius: 16, borderBottomRightRadius: 16 }}>



            <LineHeading title='Select Bench Players' />

            <FlatList
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingBottom: 100,
              }}
              data={getBenchedPlayerList()}
              ListEmptyComponent={() => (
                <WWView style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                  <WWText color={colors.grey2} size={FontSize.Size.small_1x} >
                    No bench players available
                  </WWText>
                </WWView>
              )}
              renderItem={({ item }) => {
                return <GradientCard
                  id={item.id}
                  title={item.player}
                  playingPosition={`${item.position}`}
                  // originalPosition={`${item.originalPosition}`}
                  variant='grey'
                  showKebabIcon={false}
                  showButton={true}
                  buttonText='Replace'
                  showNumber={false}
                  buttonVariant='orange'
                  originalPosition='Ready to substitute'
                />
              }}
              keyExtractor={(_, index) => index.toString()}

            // ListFooterComponent={() => {
            //   return <WWView style={{
            //     // flex: 1,
            //     flexDirection: "row",
            //     marginTop: 20,

            //   }}>
            //     <WWView style={{
            //       flex: 1
            //     }}>
            //       <WWButton
            //         label='Back'
            //         type='outline'
            //         // backgroundColor="#F5523C"
            //         rightIcon={<LottieView style={{
            //           height: 25,
            //           width: 40
            //         }} source={AnimatedFile.BlueArrow} autoPlay loop />}
            //         onPress={() => { setBenchSubstitutionSecond(false) }}
            //       />


            //     </WWView>
            //     <WWBlankSpace width={wp(2)} />
            //     <WWView style={{
            //       flex: 1
            //     }}>

            //       <WWButton
            //         label='Cancel'
            //         type='filled'
            //         backgroundColor="#F5523C"
            //         rightIcon={<LottieView style={{
            //           height: 25,
            //           width: 40
            //         }} source={AnimatedFile.WhiteArrow} autoPlay loop />}
            //         onPress={() => { setBenchSubstitutionSecond(false) }}
            //       />
            //     </WWView>
            //   </WWView>
            // }}
            />
          </WWView>

        </WWModal>

        <WWView style={{ paddingHorizontal: 10, backgroundColor: "", position: "relative", }}>


          <LineHeading title='Current Lineup' subtitle='Batting Order (1-9)' />
          <WWView style={{ position: "absolute", bottom: "15%", right: "5%", zIndex: 1, paddingBottom: insets.bottom }}>

            <WWEditButton onPress={() => {
              // setOpenEdit(true);
              navigation.navigate(Screens.LinesUpDragScreen)

            }} />
          </WWView>
          {/* <FlatList
            data={gameState.lineup}
            renderItem={renderCard}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 120 }}
          /> */}


          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
            {startPlayers.map((pl, i) => {
              return <React.Fragment key={i}>{renderStartPlayerCard(pl)}</React.Fragment>
            })}
            <WWView>
              <LineHeading title='Available Bench' />
              {benchPlayer.map((pl, i) => {
                return (
                  <React.Fragment key={i}>
                    {renderBenchPlayerCard(pl)}
                  </React.Fragment>
                )
              })}
            </WWView>

          </ScrollView>


        </WWView>
      </WWView>




      <ActionSheet ref={actionSheetRef} containerStyle={{ borderTopLeftRadius: 22, borderTopRightRadius: 22}}>
        <ModalHeader
          title="Substitutions & line-up changes"
          onClose={() => actionSheetRef?.current?.hide()}
     
        />

        <WWView safeArea={{ bottom: true }} style={{
          padding: 10,
          backgroundColor: "white",
          justifyContent: 'space-between',
          gap: 20,
          paddingBottom:wp(10)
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
                  labelStyle={{ textAlign: 'center' }}
                  label="Flex bats for dp"
                  type="outline"
                  onPress={() => setOpenSubstitution(true)}
                />
                <WWButton
                  labelStyle={{ textAlign: 'center' }}
                  label={`Re-instate Flex/DP`}
                  type="secondary"
                  // backgroundColor='#7B7C7F'
                  onPress={() => setReinstateFlexModal(true)}
                />
              </WWView>
            )}

            {activeButton === 'POSITION CHANGES' && (
              <WWView style={{ flex: 1, gap: 12 }}>
                <WWButton
                  labelStyle={{ textAlign: 'center', }}
                  label="CHANGE POSITION"
                  type="outline"
                  onPress={() => setChangePositionFirst(true)}
                />
                <WWButton
                  labelStyle={{ textAlign: 'center' }}
                  label="DP TAKES FIELD"
                  type="filled"
                  onPress={() => setShowDpTakeField(true)}
                />
              </WWView>
            )}

            {activeButton === 'BENCH SUBSTITUTIONS' && (
              <WWView style={{ flex: 1, gap: 12 }}>
                <WWButton
                  labelStyle={{ textAlign: 'center' }}
                  label="BENCH SUB"
                  type="outline"
                  onPress={() => setBenchSubstitutionFirst(true)}
                />
                <WWButton
                  labelStyle={{ textAlign: 'center' }}
                  label="RE-ENTRY"
                  type="filled"
                />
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
