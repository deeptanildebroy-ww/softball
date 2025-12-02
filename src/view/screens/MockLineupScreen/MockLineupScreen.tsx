import React, { useCallback, useEffect, useRef, useState } from 'react'
import { hp, useStylesheet, wp } from '../../../controller';
import { WWActionSheetRef, WWBlankSpace, WWButton, WWModal, WWView } from '../../components';
import { BlueInfoCard, GradientCard, Header, LineHeading, ModalHeader, PageBackground } from '../../sections';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import DraggableFlatList, { RenderItemParams, ScaleDecorator } from 'react-native-draggable-flatlist';
import AddPlayerSheet from '../AddPlayerSheet/AddPlayerSheet';
import { MockUpLinesUpDragScreenStyle } from './Style';
import { mmkvStorage, StorageController } from '../../../store/mmkv/StorageController';
import { PersistanceStorageKey } from '../../../store/mmkv/PersistanceStorageKey';
import { FontFamily } from '../../../assets/fonts';
import { FontSize } from '../../../constants';
import LottieView from 'lottie-react-native';
import { AnimatedFile } from '../../../assets';
import { useNavigation } from '@react-navigation/native';
import { Screens } from '../../../types';
import { Alert, FlatList, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getVariant } from '../../../utils/getVariant';
import { useSoftballMockRulesEngine } from '../../../contextapi/SoftballMockContext';

export default function MockLineUpScreen() {
    const { players, setPlayers, saveMockGame, updatePlayerName, addingMockDataToOriginalLinesup, checkLineupStatus , swapPlayersPropertiesMock } = useSoftballMockRulesEngine();
    const navigation = useNavigation<any>();
    const [ConfirmationModal, setConfirmationModal] = useState(false);

    const styles = useStylesheet(MockUpLinesUpDragScreenStyle);
    const [editUserData, setEditUserData] = useState()
    const editSheetRef = useRef<WWActionSheetRef>(null);
    const { error, message, type } = checkLineupStatus();
    const insets = useSafeAreaInsets();
    const [startPlayers, setStarterPlayers] = useState<any>([]);
    const [benchPlayer, setBenchPlayer] = useState<any>([]);
    const [changePositionModal, setChangePositionModal] = useState(false);
    const changeUserData = useRef<any>(null);
    const OtherUserData = useRef<any>(null);
    const [restPlayer, setRestPlayer] = useState([]);

    useEffect(() => {
        // Filter out bench players
        const filterStarterPlayers = players
            .filter(pl => pl.position?.toLowerCase() !== "bench");

        // Separate FLEX players (based on type)
        const flexPlayers = filterStarterPlayers.filter(pl => pl.type?.toLowerCase() === "flex");

        // Other players (non-FLEX)
        const nonFlexPlayers = filterStarterPlayers.filter(pl => pl.type?.toLowerCase() !== "flex");

        // Combine: non-FLEX first, FLEX last
        const sortedStarterPlayers = [...nonFlexPlayers, ...flexPlayers];

        // Bench players
        const filterBenchPlayers = players.filter(
            pl => pl.position?.toLowerCase() === "bench"
        );

        setStarterPlayers(sortedStarterPlayers);
        setBenchPlayer(filterBenchPlayers);
    }, [players]);


    useEffect(() => {
        const restPlayer = players.filter(ele => ele.id != changeUserData.current?.id);
        setRestPlayer(restPlayer)
    }, [changeUserData.current])


    const renderActiveItem = useCallback(
        ({ item }: any) => {
            const displayPosition =
                item?.fielding && item?.position
                    ? item?.position
                    : item?.type === "DP"
                        ? "DP (Bat Only)"
                        : item?.type === "BENCH"
                            ? "BENCH"
                            : "FLEX (Field)";

            return (
                <WWView>
                    {item?.type?.toLowerCase() == "flex" && <LineHeading title='Flex Player' />}
                    <GradientCard
                        id={item.id}
                        title={item.player}
                        playingPosition={`Playing: ${item.position}`}
                        originalPosition={`Original: ${item.originalPosition}`}
                        number={item.battingOrder}
                        variant={item.type == "FLEX" ? "orange" : item.position == "DP" ? "blue" : item.position == "BENCH" ? "grey" : "white"}
                        showKebabIcon={false}
                        isTwoButtonEnabled={true}
                        onEdit={(id) => {
                            editSheetRef.current?.show();
                            const filterData = players.filter(ele => ele.id === id);
                            setEditUserData(filterData[0]);
                        }}
                        OnClickUponChangeButton={(id) => {
                            setChangePositionModal(true);
                            changeUserData.current = item;
                        }}
                        notAllowedDelete={true}
                        showButton={false}
                        showAvatar={true}

                    />
                </WWView>
            );
        },
        [players] // dependencies
    );

    const renderBenchItem = useCallback(
        ({ item }: any) => {
            const displayPosition =
                item?.fielding && item?.position
                    ? item?.position
                    : item?.type === "DP"
                        ? "DP (Bat Only)"
                        : item?.type === "BENCH"
                            ? "BENCH"
                            : "FLEX (Field)";

            return (
                <WWView>
                    <GradientCard
                        id={item.id}
                        title={item.player}
                        playingPosition={`Playing: ${item.position}`}
                        originalPosition={`Original: ${item.originalPosition}`}
                        number={item.player?.charAt(0).toUpperCase()}
                        variant={"grey"}
                        showKebabIcon={false}
                        isTwoButtonEnabled={true}
                        onEdit={(id) => {
                            editSheetRef.current?.show();
                            const filterData = players.filter(ele => ele.id === id);
                            setEditUserData(filterData[0]);
                        }}
                        OnClickUponChangeButton={(id) => {
                            setChangePositionModal(true);
                            changeUserData.current = item;
                        }}
                        notAllowedDelete={true}
                        showButton={false}
                        showAvatar={true}
                    />
                </WWView>
            );
        },
        [players] // dependencies
    );





    return (
        <PageBackground >
            <GestureHandlerRootView style={{ flex: 1 }}>
                {/* Header */}
                <Header
                    title='Mock Lineup'
                    isBack={true}
                />
                <ScrollView showsVerticalScrollIndicator={false} style={{ paddingHorizontal: 16, }}>
                    {startPlayers.map((pl, i) => {
                        return <React.Fragment key={i}> {renderActiveItem({ item: pl })}</React.Fragment>
                    })}
                    <WWView>
                        <LineHeading title='Available Bench' />
                        {benchPlayer.map((pl, i) => {
                            return <React.Fragment key={i}>{renderBenchItem({ item: pl })}</React.Fragment>
                        })}
                    </WWView>

                </ScrollView>

                {/* Sticky Footer Button */}
                <WWView style={{
                    paddingHorizontal: 16,
                    paddingTop: 16,
                    paddingBottom: insets.bottom ? insets.bottom : 20,

                }}>
                    <WWButton
                        label="SUBMIT"
                        labelStyle={{
                            fontFamily: FontFamily.OSWALD.MEDIUM,
                            fontSize: FontSize.Size.small_4x,
                            fontWeight: '500'
                        }}
                        type="filled"
                        size="medium"
                        rightIcon={
                            <LottieView
                                style={{
                                    height: 24,
                                    width: 24,
                                }}
                                source={AnimatedFile.WhiteArrow}
                                autoPlay
                                loop
                            />
                        }
                        onPress={() => {
                            setConfirmationModal(true)
                        }}
                    />
                </WWView>

                {/* Edit Sheet */}
                {/* <AddPlayerSheet
                    ref={editSheetRef}
                    isEdited={true}
                    userdata={editUserData}
                    dropdownItems={[]} // Pass your positions here
                    onSubmit={(playerData: any) => {
                        // Implement update logic here
                        // updatePlayer(editUserData.id, { name: playerData.player });
                        // setEditUserData(null);
                    }}
                /> */}
                <AddPlayerSheet
                    ref={editSheetRef}
                    isEdited={true}
                    userdata={editUserData}
                    dropdownItems={[]}
                    onSubmit={(playerData) => {
                        if (editUserData) {
                            updatePlayerName(editUserData.id, playerData.player);

                            // Close sheet and clear selection
                            editSheetRef.current?.hide();
                            setEditUserData(null);
                        }
                    }}
                />


                <WWModal isVisible={ConfirmationModal} onRequestClose={() => setConfirmationModal(false)} >
                    <ModalHeader
                        // title={message}
                         title="Are you sure you want to proceed?"
                    // onClose={() => setConfirmationModal(false)}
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
                                    type='filled'
                                    backgroundColor="#F5523C"
                                    rightIcon={<LottieView style={{
                                        height: 30,
                                        width: 40
                                    }} source={AnimatedFile.WhiteArrow} autoPlay loop />}
                                    onPress={() => { setConfirmationModal(false) }}
                                />
                            </WWView>
                            <WWBlankSpace width={wp(2)} />
                            <WWView style={{
                                flex: 1
                            }}>

                                <WWButton
                                    label='Proceed'
                                    type='outline'
                                    // backgroundColor="#F5523C"
                                    rightIcon={<LottieView style={{
                                        height: 30,
                                        width: 40
                                    }} source={AnimatedFile.BlueArrow} autoPlay loop />}
                                    onPress={() => {
                                        addingMockDataToOriginalLinesup(type);
                                        navigation.replace(Screens.CreateGameLinesUp)
                                    }}
                                />
                            </WWView>
                        </WWView>

                    </WWView>
                </WWModal>


                <WWModal isVisible={changePositionModal} onRequestClose={() => setChangePositionModal(false)} >
                    <ModalHeader
                        title="Change Positions"
                        onClose={() => setChangePositionModal(false)}
                    />

                    <WWView style={{
                        backgroundColor: "white", paddingVertical: hp(2), paddingHorizontal: 16, borderBottomLeftRadius: 16,
                        borderBottomRightRadius: 16, paddingBottom: 0
                    }}>
                        <BlueInfoCard
                            heading={`${changeUserData.current?.player} currently plays ${changeUserData.current?.position}. Change positions with:`}
                        />
                        <WWView style={{ height: "82%" }}>
                            <FlatList
                                showsVerticalScrollIndicator={false}
                                data={restPlayer}
                                renderItem={({ item, index }) =>
                                    <>
                                        <GradientCard
                                            id={item.id}
                                            title={item.player}
                                            playingPosition={`Playing: ${item.position}`}
                                            originalPosition={`Original: ${item.originalPosition}`}
                                            showNumber={true}
                                            number={item.player?.charAt(0).toUpperCase()}
                                            variant={"grey"}
                                            showKebabIcon={false}
                                            showButton={true}
                                            buttonText="Click"
                                            buttonVariant="orange"
                                            onButtonPress={(id) => {
                                              const changePlayerData = changeUserData.current;
                                              swapPlayersPropertiesMock(changePlayerData.id, id);
                                              setChangePositionModal(false);
                                            }}
                                        />
                                    </>
                                }
                                keyExtractor={(_, index) => index.toString()}
                            />

                        </WWView>
                    </WWView>
                </WWModal>


            </GestureHandlerRootView>
        </PageBackground>

    )
}





//  <DraggableFlatList
//                         data={players}
//                         keyExtractor={(item) => item.id}
//                         renderItem={renderActiveItem}
//                         onDragEnd={({ data, from, to }) => {
//                             if (from === to) return;


//                             console.log('====================================');
//                             console.log('data', data);
//                             console.log('====================================');

//                             const playerMoving = players[from];
//                             const playerDisplaced = players[to];

//                             console.log('====================================');
//                             console.log('playerMoving', playerMoving);
//                             console.log('playerDisplaced', playerDisplaced);
//                             console.log('====================================');


//                             if (playerMoving.type === 'FLEX' && playerDisplaced.type !== 'DP') {
//                                 Alert.alert("Invalid Move", "FLEX can only swap positions with the DP.");
//                                 return;
//                             }
//                             if (playerDisplaced.type === 'FLEX' && playerMoving.type !== 'DP') {
//                                 Alert.alert("Invalid Move", "Only the DP can swap into the FLEX position.");
//                                 return;
//                             }

//                             // --- 2. SWAP LOGIC ---
//                             // This keeps the array size the same but swaps the 'battingOrder' property
//                             const newPlayers = players.map((p) => {
//                                 if (p.id === playerMoving.id) {
//                                     return { ...p, battingOrder: playerDisplaced.battingOrder };
//                                 }
//                                 if (p.id === playerDisplaced.id) {
//                                     return { ...p, battingOrder: playerMoving.battingOrder };
//                                 }
//                                 return p;
//                             });

//                             // --- 3. SPECIAL CASE LOGIC (Optional) ---
//                             /*
//                             if (playerMoving.type === 'FLEX' && playerDisplaced.type === 'DP') {
//                                // Logic to set Flex to batting=true, DP to inactive, etc.
//                             }
//                             */

//                             console.log('====================================');
//                             console.log('SWAPPED', playerMoving.player, 'with', playerDisplaced.player);
//                             console.log('NEW PLAYERS');
//                             console.log(newPlayers);
//                             console.log('====================================');

//                             // --- 4. SORT & SAVE ---
//                             // We must sort the array so the UI index matches the battingOrder for the next drag
//                             const sortedPlayers = newPlayers.sort((a, b) => a.battingOrder - b.battingOrder);

//                             // Update local state for immediate UI feedback
//                             setPlayers(sortedPlayers);

//                             // Persist to parent/storage
//                             if (saveMockGame) saveMockGame(sortedPlayers);
//                         }}
//                         showsVerticalScrollIndicator={false}
//                         activationDistance={20} // Lowered for better responsiveness
//                         autoscrollThreshold={100}
//                         autoscrollSpeed={200}
//                         contentContainerStyle={{
//                             paddingHorizontal: 16,
//                             paddingVertical: 8,
//                             paddingBottom: 20, // Extra padding at bottom of list content

//                         }}
//                     />
