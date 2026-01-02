import { View, Text, FlatList, ScrollView } from 'react-native'
import React, { useEffect, useRef, useState } from 'react'
import { hp, useStylesheet, wp } from '../../../controller';
import { CreateGameLinesUpStyles } from './Style';
import { BlueInfoCard, Header, LineHeading, ModalHeader, PageBackground } from '../../sections';
import { WWAnimatedView, WWBlankSpace, WWButton, WWImage, WWModal, WWSingleSelectDropdown, WWText, WWTextInput, WWView } from '../../components';
import { ColorName, useColor } from '../../../model';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { ScreenParamList, Screens } from '../../../types';
import { FontSize } from '../../../constants';
import { FontFamily } from '../../../assets/fonts';
import { AnimatedFile, ImageName } from '../../../assets';
import LottieView from 'lottie-react-native';
import WWActionSheet, { WWActionSheetRef } from '../../components/ui/WWActionSheet';
import GradientCard from '../../sections/Card/GradientCard';
import WWRadioGroup from '../../components/ui/WWRadioGroup/WWRadioGroup';
import AddPlayerSheet from '../AddPlayerSheet/AddPlayerSheet';
import CustomModal, { CustomModalRef } from '../../sections/CustomModal/CustomModal';
import { useSoftballRulesEngine } from '../../../contextapi/SoftballContext';
import EmptyState from '../../components/ui/EmptyState/EmptyState';
import { showToast } from '../../../utils/showToast';
import { useSoftballMockRulesEngine } from '../../../contextapi/SoftballMockContext';



export default function CreateGameLines() {
    const styles = useStylesheet(CreateGameLinesUpStyles);
    const color = useColor();
    const navigation = useNavigation<StackNavigationProp<ScreenParamList>>();
    const sheetRef = useRef<WWActionSheetRef>(null);
    const [ConfirmationModal, setConfirmationModal] = useState(false);
    const [deleteConfirmationModal, setDeleteConfirmationModal] = useState(false);
    const deleteUserRef = useRef("");
    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const { gameState, saveGame, addPlayer, updatePlayer, deletePlayer, getAvailablePositions, validateFullLineup, swapPlayersProperties, swapFieldingPositions, assignFlexFieldingPosition, AssignDPandMoveToFlex } = useSoftballRulesEngine();
    const [editUserData, setEditUserData] = useState<any>(null)
    const editSheetRef = useRef<WWActionSheetRef>(null);
    const customModalRef = useRef<CustomModalRef>(null);
    const [startPlayers, setStarterPlayers] = useState<any>([]);
    const [benchPlayer, setBenchPlayer] = useState<any>([]);
    const [isReadyToSubmit, setIsReadyToSubmit] = useState(false);
    const shouldOpenSheet = useRef(false);
    const [currentLabelClicked, setCurrentLabelClicked] = useState<any[]>([])
    const [confirmationForChanging, setConfirmationForChanging] = useState(false);
    const [changePositionModal, setChangePositionModal] = useState(false);
    const changeUserData = useRef<any>(null);
    const [restPlayer, setRestPlayer] = useState<any>([]);
    const [restBenchPlayer, setRestBenchPlayer] = useState<any>([]);
    const firstBenchIndex = restPlayer?.findIndex((p: any) => p?.position?.toLowerCase() === "bench");

    const [showFlexAssignmentModal, setShowFlexAssignmentModal] = useState(false);
    const [needsDPWarning, setNeedsDPWarning] = useState(false);
    const [needsFlexWarning, setNeedsFlexWarning] = useState(false);
    const [flexPlayerId, setFlexPlayerId] = useState<string | null>(null);

    const [showBenchPlayerModal, setShowBenchPlayerModal] = useState(false);
    const [pendingDPPlayer, setPendingDPPlayer] = useState<any>(null);




    useEffect(() => {
        let rplayer;
        let bPlayer;
        if (changeUserData.current?.position.toLowerCase() != 'bench') {
            rplayer = gameState.lineup.filter((ele: any) => ele.id != changeUserData.current?.id);
        } else {
            bPlayer = gameState.lineup.filter((ele: any) => ele.id != changeUserData.current?.id && ele.position.toLowerCase() != "bench");
        }
        setRestPlayer(rplayer?.sort((a, b) => a.battingOrder - b.battingOrder));
        setRestBenchPlayer(bPlayer);
    }, [changeUserData.current]);

    useEffect(() => {
        // Filter out bench players
        const filterStarterPlayers = gameState.lineup
            .filter((pl: any) => pl.position?.toLowerCase() !== "bench");

        // Separate FLEX players (based on type)
        const flexPlayers = filterStarterPlayers.filter(pl => pl.type?.toLowerCase() === "flex");

        // Other players (non-FLEX)
        const nonFlexPlayers = filterStarterPlayers.filter(pl => pl.type?.toLowerCase() !== "flex").sort((a, b) => a.battingOrder - b.battingOrder);;

        // Combine: non-FLEX first, FLEX last
        const sortedStarterPlayers = [...nonFlexPlayers, ...flexPlayers];

        // Bench players
        const filterBenchPlayers = gameState.lineup.filter(
            pl => pl.position?.toLowerCase() === "bench"
        );

        setStarterPlayers(sortedStarterPlayers);
        setBenchPlayer(filterBenchPlayers);
    }, [gameState.lineup]);

    const openErrorModal = () => {
        customModalRef.current?.open();
    }

    const closeErrorModal = () => {
        customModalRef.current?.close();
    }

    const handleKebabPress = (playerId: string) => {
        console.log('Kebab pressed for player:', playerId);
        // Handle kebab menu actions
    };

    const handleButtonPress = (playerId: string) => {
        console.log('Button pressed for player:', playerId);
        // Handle button actions
    };


    const handleAddPlayer = (playerData: any) => {
        const activePlayers = gameState.lineup.filter(p => !p.isBenched);

        console.log(activePlayers, 'asdfgh');

        const fieldingCount = activePlayers.filter(p => p.fielding && p.type !== "FLEX").length;



        // TRIGGER: User adding DP when 9 fielders exist
        if (playerData.position === 'DP' && fieldingCount === 9) {
            setPendingDPPlayer(playerData);
            // editSheetRef.current?.hide()
            sheetRef.current?.hide(); // Close the add player sheet

            setTimeout(() => {
                setShowBenchPlayerModal(true);
            }, 200);
            return; // Don't add yet
        }

        addPlayer(playerData, gameState.name)
    }

    useEffect(() => {
        if (currentLabelClicked.length == 2) {
            if (currentLabelClicked[0].position != currentLabelClicked[1].position) {
                swapPlayersProperties(currentLabelClicked[0].id, currentLabelClicked[1].id,);
                setCurrentLabelClicked([]);
            } else {
                showToast({ type: "info", title: "Swap Not Allowed", message: `Players must have different positions to swap them.` })
                setCurrentLabelClicked([])
            }
        }
    }, [currentLabelClicked])



    const renderStartPlayerCard = (item: any) => {
        const isPurple = currentLabelClicked.some(clickedItem => clickedItem.id === item.id);

        return (
            <>
                {item.type?.toLowerCase() === "flex" && <LineHeading title='Flex Player' />}
                <GradientCard
                    id={item.id}
                    title={item.player}
                    titleStyle={isPurple ? { color: '#fff' } : {}}
                    playingPosition={`Playing: ${item.position}`}
                    originalPosition={`Original: ${item.originalPosition}`}
                    showNumber={true}
                    number={item.type == "FLEX" ? item.player?.charAt(0).toUpperCase() : item.type === 'DP' ? `${item.battingOrder}/DP` : `${item.battingOrder}`}
                    variant={isPurple ? "purple" : item.type == "FLEX" ? "orange" : item.position == "DP" ? "blue" : item.position == "BENCH" ? "grey" : "white"}
                    showKebabIcon={true}
                    showButton={false}
                    buttonText="Edit"
                    buttonVariant="white"
                    onButtonPress={() => handleButtonPress(item.id)}
                    // notAllowedDelete={true}
                    onDelete={(id) => {
                        setDeleteConfirmationModal(true)
                        deleteUserRef.current = id;
                    }}
                    onEdit={(id) => {
                        editSheetRef.current?.show()
                        const filterData = gameState.lineup.filter(ele => ele.id == id)
                        setEditUserData(filterData[0])
                    }}
                    OnClickUponChangeButton={(id) => {
                        setChangePositionModal(true);
                        changeUserData.current = item;
                    }}
                    IsChangeIconRequired={true}
                    onLabelClick={() => setCurrentLabelClicked(prev => {
                        return [...prev, item]
                    })}
                    jiggle={true}
                />
            </>
        );
    };

    const renderBenchPlayerCard = (item: any) => {

        const isPurple = currentLabelClicked.some(clickedItem => clickedItem.id === item.id);

        return (<>

            <GradientCard
                id={item.id}
                title={item.player}
                titleStyle={currentLabelClicked.some(clickedItem => clickedItem.id === item.id) ? { color: '#fff' } : {}}
                playingPosition={`Playing: ${item.position}`}
                originalPosition={`Original: ${item.originalPosition}`}
                showNumber={true}
                number={item.player?.charAt(0).toUpperCase()}
                variant={isPurple ? "purple" : "grey"}
                showKebabIcon={true}
                // onKebabPress={() => handleKebabPress(item.id)}
                showButton={false}
                buttonText="Edit"
                buttonVariant="white"
                onButtonPress={() => handleButtonPress(item.id)}
                notAllowedDelete={false}
                onDelete={(id) => {
                    setDeleteConfirmationModal(true)
                    deleteUserRef.current = id;
                }}
                onEdit={(id) => {
                    editSheetRef.current?.show()
                    const filterData = gameState.lineup.filter(ele => ele.id == id)
                    setEditUserData(filterData[0])
                }}
                onLabelClick={() => setCurrentLabelClicked(prev => {
                    return [...prev, item]
                })}
                jiggle={true}
                IsChangeIconRequired={false}
            />
        </>)
    }
        ;


    const handleSubmit = () => {
        const validation = validateFullLineup();
        console.log('Validation result:', validation);

        if (validation.error) {
            // SCENARIO 1: FLEX added but needs DP
            if (validation.requiresAction === 'needDP') {
                setErrorMessage(validation.message ?? 'Add DP player to continue');
                setNeedsDPWarning(true);
                openErrorModal();
                return;
            }

            // SCENARIO 1 & 2: FLEX needs fielding position assignment
            if (validation.requiresAction === 'assignFlexPosition') {
                const flex = gameState.lineup.find(p => p.type === 'FLEX');
                if (flex) {
                    setFlexPlayerId(flex.id);
                    setShowFlexAssignmentModal(true);
                }
                return;
            }

            // SCENARIO 2: DP added but needs FLEX
            if (validation.requiresAction === 'needFLEX') {
                setErrorMessage(validation.message ?? 'Add FLEX player to continue');
                setNeedsFlexWarning(true);
                openErrorModal();
                return;
            }

            // Other validation errors
            setErrorMessage(validation.message ?? 'Something went wrong.');
            openErrorModal();
        } else {
            setConfirmationModal(true);
        }
    };


    useEffect(() => {
        const res = validateFullLineup();
        if (res.error) {
            setIsReadyToSubmit(false);
        } else {
            setIsReadyToSubmit(true)
        }
    }, [gameState.lineup])






    return (
        <PageBackground>
            <Header title={gameState?.name} isBack={true} backPress={() => navigation.navigate(Screens.Welcome)} />
            <WWView safeArea={{ bottom: true }} style={styles.container}>
                <WWAnimatedView style={{ flex: 1, paddingHorizontal: 16 }} >
                    <WWText color={color?.[ColorName.primaryIndigo100]} size={FontSize.Size.large_1x} >
                        Create Your Game Line-Up
                    </WWText>
                    <WWBlankSpace height={hp(1)} />
                    <WWText color={color?.[ColorName.grey1]} size={FontSize.Size.small_2x} family={FontFamily.INTER.REGULAR} >
                        Add your player’s name to place them in the batting order or move them to the bench.
                    </WWText>

                    <ScrollView showsVerticalScrollIndicator={false}>
                        {gameState.lineup.length != 0 ? <>

                            {startPlayers.map((pl, i) => {
                                return <React.Fragment key={i}>{renderStartPlayerCard(pl)}</React.Fragment>
                            })}

                            {benchPlayer.length != 0 && <WWView>
                                <LineHeading title='Available Bench' />
                                {benchPlayer.map((pl, i) => {
                                    return <React.Fragment key={i}>{renderBenchPlayerCard(pl)}</React.Fragment>
                                })}
                            </WWView>}
                        </> : <WWView style={{ position: "relative", top: 150, width: "70%", margin: "auto" }}>
                            <EmptyState message='No player data available. Please add players to continue.' />
                        </WWView>}

                    </ScrollView>

                    <WWView style={styles.bottomButtomConatainer}>
                        <WWView style={{ flex: 1 }}>
                            <WWButton
                                type="themed-outline"
                                label="ADD PLAYER"
                                rightIcon={<WWImage source={ImageName.add} height={20} width={20} tintColor={"blue"} />}
                                onPress={() => sheetRef.current?.show()}
                                style={[
                                    // styles.Bottombutton, 
                                    { backgroundColor: '#FFFFFF', height: 50 }]}

                            />
                        </WWView>

                        <WWView style={{ flex: 1 }}>
                            <WWButton
                                type='secondary'
                                label="Submit"
                                rightIcon={<LottieView style={styles.lottieContainer} source={AnimatedFile.WhiteArrow} autoPlay loop />}
                                onPress={handleSubmit}
                                style={{ height: 50 }}
                            />
                        </WWView>
                    </WWView>
                </WWAnimatedView>
            </WWView>

            <AddPlayerSheet
                ref={sheetRef}
                dropdownItems={getAvailablePositions()}
                onSubmit={(playerData) => {
                    handleAddPlayer(playerData)
                }}
            />

            <AddPlayerSheet
                ref={editSheetRef}
                isEdited={editUserData}
                userdata={editUserData}
                dropdownItems={getAvailablePositions()}
                onSubmit={(playerData) => {
                    updatePlayer(editUserData.id, { name: playerData.player });
                    setEditUserData(null);
                }}
            />

            {/* Confirmation Modal */}
            <WWModal isVisible={ConfirmationModal} onRequestClose={() => setConfirmationModal(false)} >
                <ModalHeader
                    title="This will make your lineup official for the pre-game home plate meeting Would you like to proceed?"
                // showCloseButton={false}

                />

                <WWView style={{
                    backgroundColor: "white", paddingVertical: hp(3), paddingHorizontal: 16, borderBottomLeftRadius: 16,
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
                                style={{ height: 50 }}
                            />
                        </WWView>
                        <WWBlankSpace width={wp(2)} />
                        <WWView style={{
                            flex: 1
                        }}>

                            <WWButton
                                label='Proceed'
                                type='outline'
                                rightIcon={<LottieView style={{
                                    height: 30,
                                    width: 40
                                }} source={AnimatedFile.BlueArrow} autoPlay loop />}
                                onPress={() => {
                                    console.log('Proceeding to home screen');
                                    const newGameState = gameState;
                                    newGameState.isSubmitted = true;

                                    console.log(newGameState, "FDS");

                                    saveGame(newGameState);
                                    navigation.replace(Screens.TabScreen)
                                }}
                                style={{ height: 50 }}
                            />
                        </WWView>
                    </WWView>

                </WWView>
            </WWModal>

            {/* Modified  Error Modal*/}
            <CustomModal
                ref={customModalRef}
                position='middle'
                onClose={() => {
                    setNeedsDPWarning(false);
                    setNeedsFlexWarning(false);
                    if (shouldOpenSheet.current) {
                        shouldOpenSheet.current = false;
                        setTimeout(() => {
                            sheetRef.current?.show();
                        }, 300);
                    }
                }}
            >
                <ModalHeader title={errorMessage} />

                <WWView style={{
                    backgroundColor: "white",
                    paddingVertical: hp(3),
                    minHeight: hp(12),
                    borderBottomLeftRadius: 22,
                    borderBottomRightRadius: 22,
                }}>
                    <WWView style={{ flex: 1 }}>
                        <WWButton
                            type="themed-outline"
                            label={needsDPWarning ? "Add DP Player" : needsFlexWarning ? "Add FLEX Player" : "Select Player"}
                            labelStyle={{
                                textAlign: "center",
                                letterSpacing: 3,
                                fontFamily: FontFamily.OSWALD.BOLD
                            }}
                            onPress={() => {
                                shouldOpenSheet.current = true;
                                closeErrorModal();
                            }}
                            style={{
                                marginHorizontal: 20,
                                borderColor: "#2B42D4",
                                height: hp(6)
                            }}
                        />
                    </WWView>
                </WWView>
            </CustomModal>


            {/* Delete Confirmation Modal */}
            <WWModal isVisible={deleteConfirmationModal} onRequestClose={() => setDeleteConfirmationModal(false)} >
                <ModalHeader
                    title="Are you sure you want to delete?"
                // showCloseButton={false}

                />

                <WWView style={{
                    backgroundColor: "white", paddingVertical: hp(3), paddingHorizontal: 16, borderBottomLeftRadius: 16,
                    borderBottomRightRadius: 16,
                }}>
                    {/* <WWRadioGroup
                        options={[
                            { label: 'Yes', value: 'yes' },
                            { label: 'No', value: 'no' },
                        ]}
                        selectedValue={confirmation}
                        onValueChange={(value) => {
                            if (value == "yes") {
                                setDeleteConfirmationModal(false);
                                deletePlayer(deleteUserRef.current)
                            }
                            else {
                                setDeleteConfirmationModal(false)
                            }
                        }}
                        spacing={40}
                    /> */}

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
                                onPress={() => { setDeleteConfirmationModal(false) }}
                                style={{ height: 50 }}
                            />
                        </WWView>
                        <WWBlankSpace width={wp(2)} />
                        <WWView style={{
                            flex: 1
                        }}>

                            <WWButton
                                label='Delete'
                                type='filled'
                                backgroundColor="#F5523C"
                                rightIcon={<LottieView style={{
                                    height: 30,
                                    width: 40
                                }} source={AnimatedFile.WhiteArrow} autoPlay loop />}
                                onPress={() => {
                                    setDeleteConfirmationModal(false);
                                    deletePlayer(deleteUserRef.current)
                                }}
                                style={{ height: 50 }}
                            />
                        </WWView>
                    </WWView>

                </WWView>
            </WWModal>

            {/* Change Position Modal */}
            <WWModal isVisible={changePositionModal} onRequestClose={() => setChangePositionModal(false)} >
                <ModalHeader
                    title="Change Fielding Positions"
                    onClose={() => setChangePositionModal(false)}
                />

                <WWView style={{
                    backgroundColor: "white", paddingVertical: hp(2), paddingHorizontal: 16, borderBottomLeftRadius: 16,
                    borderBottomRightRadius: 16, paddingBottom: 0
                }}>
                    <BlueInfoCard
                        heading={`${changeUserData.current?.player} currently fields at ${changeUserData.current?.position}. Swap with:`}
                    />
                    <WWView style={{ height: "85%" }}>
                        <ScrollView showsVerticalScrollIndicator={false}>
                            {/* Filter: Only show active fielders */}
                            {restPlayer
                                ?.filter((p: any) => p.fielding === true && !p.isBenched)
                                .map((item: any, index: number) => {

                                    return (
                                        <React.Fragment key={index}>
                                            {item.type.toLowerCase() == 'flex' && <LineHeading title="Flex Player" />}
                                            <GradientCard
                                                id={item.id}
                                                title={item.player}
                                                playingPosition={`Playing: ${item.position}`}
                                                originalPosition={`Original: ${item.originalPosition}`}
                                                showNumber={true}
                                                number={item?.battingOrder}
                                                variant={"grey"}
                                                showKebabIcon={false}
                                                showButton={true}
                                                buttonText="Swap"
                                                buttonVariant="orange"
                                                onButtonPress={(id) => {
                                                    setChangePositionModal(false);
                                                    const changePlayerData = changeUserData.current;
                                                    if (changePlayerData?.id && id) {
                                                        swapFieldingPositions(String(changePlayerData.id), String(id));
                                                    }
                                                }}
                                            />
                                        </React.Fragment>
                                    )
                                })}

                            {/* No need to map 'restBenchPlayer' if we only want active fielders to swap POSITIONS with */}

                            {/* Empty State if no fielders found (Edge case) */}
                            {restPlayer?.filter((p: any) => p.fielding === true).length === 0 && (
                                <WWView style={{ padding: 20, alignItems: 'center' }}>
                                    <WWText>No other fielders available to swap.</WWText>
                                </WWView>
                            )}

                        </ScrollView>
                    </WWView>
                </WWView>
            </WWModal>


            {/* FLEX Position Assignment Modal */}
            <WWModal
                isVisible={showFlexAssignmentModal}
                onRequestClose={() => setShowFlexAssignmentModal(false)}
                additionalStyles={{ maxHeight: "90%" }}
            >
                <ModalHeader
                    title="Assign FLEX Position"
                    onClose={() => setShowFlexAssignmentModal(false)}
                />

                <WWView
                    style={{
                        backgroundColor: "white",
                        borderBottomLeftRadius: 16,
                        borderBottomRightRadius: 16,
                        maxHeight: hp(70), // Add max height
                    }}
                >
                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{
                            paddingVertical: hp(2),
                            paddingHorizontal: 16,
                            paddingBottom: hp(2)
                        }}
                    >
                        <BlueInfoCard
                            heading="Select which fielding player FLEX will replace"
                            bulletPoints={[
                                "Selected player will move to bench",
                                "FLEX will take their fielding position",
                                "Team completes 10-player lineup"
                            ]}
                        />

                        <LineHeading title="Active Fielding Players" />

                        {gameState.lineup.filter(p =>
                            p.fielding &&
                            p.type !== 'FLEX' &&
                            p.type !== 'DP' &&
                            !p.isBenched
                        ).length > 0 ? (
                            gameState.lineup
                                .filter(p =>
                                    p.fielding &&
                                    p.type !== 'FLEX' &&
                                    p.type !== 'DP' &&
                                    !p.isBenched
                                )
                                .map((item) => (
                                    <GradientCard
                                        key={item.id}
                                        id={item.id}
                                        title={item.player}
                                        playingPosition={`Playing: ${item.position}`}
                                        originalPosition={`Original: ${item.originalPosition}`}
                                        showNumber={true}
                                        number={item.battingOrder}
                                        variant="white"
                                        showKebabIcon={false}
                                        showButton={true}
                                        buttonText="Select"
                                        buttonVariant="orange"
                                        onButtonPress={(id) => {
                                            if (flexPlayerId) {
                                                assignFlexFieldingPosition(flexPlayerId, id);
                                                setShowFlexAssignmentModal(false);
                                                setFlexPlayerId(null);
                                                showToast({
                                                    type: "success",
                                                    title: "FLEX Assigned",
                                                    message: "FLEX position assigned successfully"
                                                });
                                            }
                                        }}
                                    />
                                ))
                        ) : (
                            <WWView style={{ padding: 20, alignItems: 'center' }}>
                                <WWText color={color.grey2}>No eligible players</WWText>
                            </WWView>
                        )}

                        <WWBlankSpace height={hp(2)} />

                        <WWButton
                            label="Cancel"
                            type="outline"
                            rightIcon={
                                <LottieView
                                    style={{ height: 30, width: 40 }}
                                    source={AnimatedFile.BlueArrow}
                                    autoPlay
                                    loop
                                />
                            }
                            onPress={() => {
                                setShowFlexAssignmentModal(false);
                                setFlexPlayerId(null);
                            }}
                            style={{ height: 50 }}
                        />
                    </ScrollView>
                </WWView>
            </WWModal>


            {/* Bench Player Selection Modal (Triggered when adding DP with 9 fielders) */}
            <WWModal
                isVisible={showBenchPlayerModal}
                onRequestClose={() => setShowBenchPlayerModal(false)}
                additionalStyles={{ maxHeight: "90%" }}
            >
                <ModalHeader
                    title="Move a Player to FLEX"
                    onClose={() => {
                        setShowBenchPlayerModal(false);
                        setPendingDPPlayer(null);
                    }}
                />

                <WWView style={{
                    backgroundColor: "white",
                    borderBottomLeftRadius: 16,
                    borderBottomRightRadius: 16,
                    maxHeight: hp(70),
                }}>
                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{
                            paddingVertical: hp(2),
                            paddingHorizontal: 16,
                            paddingBottom: hp(2)
                        }}
                    >
                        <BlueInfoCard
                            heading="To add DP + FLEX (10-player lineup):"
                            bulletPoints={[
                                "Select which fielder should move to the FLEX position",
                                "The DP will be added (batting only)",
                                "The Player will be assigned as FLEX"
                            ]}
                        />

                        <LineHeading title="Current Fielders" />

                        {startPlayers
                            .filter(p => p.fielding && p.position !== 'DP')
                            .map((player) => (
                                <GradientCard
                                    key={player.id}
                                    id={player.id}
                                    title={player.player}
                                    playingPosition={`Playing: ${player.position}`}
                                    originalPosition={`Original: ${player.originalPosition}`}
                                    showNumber={true}
                                    number={player.battingOrder}
                                    variant="white"
                                    showKebabIcon={false}
                                    showButton={true}
                                    buttonText="Move to Flex"
                                    buttonVariant="orange"
                                    onButtonPress={(id) => {

                                        // 2. Bench the selected player
                                        AssignDPandMoveToFlex(id, pendingDPPlayer)


                                        // 1. Add the DP
                                        // if (pendingDPPlayer) {
                                        //     addPlayer(pendingDPPlayer, gameState.name);
                                        // }

                                        // 3. Close modal
                                        setShowBenchPlayerModal(false);
                                        setPendingDPPlayer(null);

                                        // 4. Show next instruction
                                        showToast({
                                            type: "info",
                                            title: "Next Step",
                                            message: "Now add a FLEX player to complete the 10-player lineup."
                                        });
                                    }}
                                />
                            ))}

                        <WWBlankSpace height={hp(2)} />

                        <WWButton
                            label="Cancel"
                            type="outline"
                            rightIcon={
                                <LottieView
                                    style={{ height: 30, width: 40 }}
                                    source={AnimatedFile.BlueArrow}
                                    autoPlay
                                    loop
                                />
                            }
                            onPress={() => {
                                setShowBenchPlayerModal(false);
                                setPendingDPPlayer(null);
                            }}
                            style={{ height: 50 }}
                        />
                    </ScrollView>
                </WWView>
            </WWModal>


        </PageBackground>
    )
}



// import { View, Text, FlatList, ScrollView } from 'react-native'
// import React, { useEffect, useRef, useState } from 'react'
// import { hp, useStylesheet, wp } from '../../../controller';
// import { CreateGameLinesUpStyles } from './Style';
// import { BlueInfoCard, Header, LineHeading, ModalHeader, PageBackground } from '../../sections';
// import { WWAnimatedView, WWBlankSpace, WWButton, WWImage, WWModal, WWSingleSelectDropdown, WWText, WWTextInput, WWView } from '../../components';
// import { ColorName, useColor } from '../../../model';
// import { useNavigation } from '@react-navigation/native';
// import { StackNavigationProp } from '@react-navigation/stack';
// import { ScreenParamList, Screens } from '../../../types';
// import { FontSize } from '../../../constants';
// import { FontFamily } from '../../../assets/fonts';
// import { AnimatedFile, ImageName } from '../../../assets';
// import LottieView from 'lottie-react-native';
// import WWActionSheet, { WWActionSheetRef } from '../../components/ui/WWActionSheet';
// import GradientCard from '../../sections/Card/GradientCard';
// import WWRadioGroup from '../../components/ui/WWRadioGroup/WWRadioGroup';
// import AddPlayerSheet from '../AddPlayerSheet/AddPlayerSheet';
// import CustomModal, { CustomModalRef } from '../../sections/CustomModal/CustomModal';
// import { useSoftballRulesEngine } from '../../../contextapi/SoftballContext';
// import EmptyState from '../../components/ui/EmptyState/EmptyState';
// import { showToast } from '../../../utils/showToast';
// import { useSoftballMockRulesEngine } from '../../../contextapi/SoftballMockContext';



// export default function CreateGameLines() {
//     const styles = useStylesheet(CreateGameLinesUpStyles);
//     const color = useColor();
//     const navigation = useNavigation<StackNavigationProp<ScreenParamList>>();
//     const sheetRef = useRef<WWActionSheetRef>(null);
//     const [ConfirmationModal, setConfirmationModal] = useState(false);
//     const [deleteConfirmationModal, setDeleteConfirmationModal] = useState(false);
//     const deleteUserRef = useRef("");
//     const [errorModal, setErrorModal] = useState(false);
//     const [errorMessage, setErrorMessage] = useState('');
//     const { gameState, saveGame, addPlayer, updatePlayer, deletePlayer, getAvailablePositions, validateFullLineup, swapPlayersProperties, swapFieldingPositions, assignFlexFieldingPosition, AssignDPandMoveToFlex } = useSoftballRulesEngine();
//     const [editUserData, setEditUserData] = useState<any>(null)
//     const editSheetRef = useRef<WWActionSheetRef>(null);
//     const customModalRef = useRef<CustomModalRef>(null);
//     const [startPlayers, setStarterPlayers] = useState<any>([]);
//     const [benchPlayer, setBenchPlayer] = useState<any>([]);
//     const [isReadyToSubmit, setIsReadyToSubmit] = useState(false);
//     const shouldOpenSheet = useRef(false);
//     const [currentLabelClicked, setCurrentLabelClicked] = useState<any[]>([])
//     const [confirmationForChanging, setConfirmationForChanging] = useState(false);
//     const [changePositionModal, setChangePositionModal] = useState(false);
//     const changeUserData = useRef<any>(null);
//     const [restPlayer, setRestPlayer] = useState<any>([]);
//     const [restBenchPlayer, setRestBenchPlayer] = useState<any>([]);
//     const firstBenchIndex = restPlayer?.findIndex((p: any) => p?.position?.toLowerCase() === "bench");

//     const [showFlexAssignmentModal, setShowFlexAssignmentModal] = useState(false);
//     const [needsDPWarning, setNeedsDPWarning] = useState(false);
//     const [needsFlexWarning, setNeedsFlexWarning] = useState(false);
//     const [flexPlayerId, setFlexPlayerId] = useState<string | null>(null);

//     const [showBenchPlayerModal, setShowBenchPlayerModal] = useState(false);
//     const [pendingDPPlayer, setPendingDPPlayer] = useState<any>(null);




//     useEffect(() => {
//         let rplayer;
//         let bPlayer;
//         if (changeUserData.current?.position.toLowerCase() != 'bench') {
//             rplayer = gameState.lineup.filter((ele: any) => ele.id != changeUserData.current?.id);
//         } else {
//             bPlayer = gameState.lineup.filter((ele: any) => ele.id != changeUserData.current?.id && ele.position.toLowerCase() != "bench");
//         }
//         setRestPlayer(rplayer?.sort((a, b) => a.battingOrder - b.battingOrder));
//         setRestBenchPlayer(bPlayer);
//     }, [changeUserData.current]);

//     useEffect(() => {
//         // Filter out bench players
//         const filterStarterPlayers = gameState.lineup
//             .filter((pl: any) => pl.position?.toLowerCase() !== "bench");

//         // Separate FLEX players (based on type)
//         const flexPlayers = filterStarterPlayers.filter(pl => pl.type?.toLowerCase() === "flex");

//         // Other players (non-FLEX)
//         const nonFlexPlayers = filterStarterPlayers.filter(pl => pl.type?.toLowerCase() !== "flex").sort((a, b) => a.battingOrder - b.battingOrder);;

//         // Combine: non-FLEX first, FLEX last
//         const sortedStarterPlayers = [...nonFlexPlayers, ...flexPlayers];

//         // Bench players
//         const filterBenchPlayers = gameState.lineup.filter(
//             pl => pl.position?.toLowerCase() === "bench"
//         );

//         setStarterPlayers(sortedStarterPlayers);
//         setBenchPlayer(filterBenchPlayers);
//     }, [gameState.lineup]);

//     const openErrorModal = () => {
//         customModalRef.current?.open();
//     }

//     const closeErrorModal = () => {
//         customModalRef.current?.close();
//     }

//     const handleKebabPress = (playerId: string) => {
//         console.log('Kebab pressed for player:', playerId);
//         // Handle kebab menu actions
//     };

//     const handleButtonPress = (playerId: string) => {
//         console.log('Button pressed for player:', playerId);
//         // Handle button actions
//     };


//     const handleAddPlayer = (playerData: any) => {
//         const activePlayers = gameState.lineup.filter(p => !p.isBenched);

//         console.log(activePlayers, 'asdfgh');

//         const fieldingCount = activePlayers.filter(p => p.fielding && p.type !== "FLEX").length;



//         // TRIGGER: User adding DP when 9 fielders exist
//         if (playerData.position === 'DP' && fieldingCount === 9) {
//             setPendingDPPlayer(playerData);
//             // editSheetRef.current?.hide()
//             sheetRef.current?.hide(); // Close the add player sheet

//             setTimeout(() => {
//                 setShowBenchPlayerModal(true);
//             }, 200);
//             return; // Don't add yet
//         }

//         addPlayer(playerData, gameState.name)
//     }

//     useEffect(() => {
//         if (currentLabelClicked.length == 2) {
//             if (currentLabelClicked[0].position != currentLabelClicked[1].position) {
//                 swapPlayersProperties(currentLabelClicked[0].id, currentLabelClicked[1].id,);
//                 setCurrentLabelClicked([]);
//             } else {
//                 showToast({ type: "info", title: "Swap Not Allowed", message: `Players must have different positions to swap them.` })
//                 setCurrentLabelClicked([])
//             }
//         }
//     }, [currentLabelClicked])



//     const renderStartPlayerCard = ({ item }: { item: any }) => {
//         const isPurple = currentLabelClicked.some(clickedItem => clickedItem.id === item.id);

//         return (
//             <>
//                 {item.type?.toLowerCase() === "flex" && <LineHeading title='Flex Player' />}
//                 <GradientCard
//                     id={item.id}
//                     title={item.player}
//                     titleStyle={isPurple ? { color: '#fff' } : {}}
//                     playingPosition={`Playing: ${item.position}`}
//                     originalPosition={`Original: ${item.originalPosition}`}
//                     showNumber={true}
//                     number={item.type == "FLEX" ? item.player?.charAt(0).toUpperCase() : item.type === 'DP' ? `${item.battingOrder}/DP` : `${item.battingOrder}`}
//                     variant={isPurple ? "purple" : item.type == "FLEX" ? "orange" : item.position == "DP" ? "blue" : item.position == "BENCH" ? "grey" : "white"}
//                     showKebabIcon={true}
//                     showButton={false}
//                     buttonText="Edit"
//                     buttonVariant="white"
//                     onButtonPress={() => handleButtonPress(item.id)}
//                     // notAllowedDelete={true}
//                     onDelete={(id) => {
//                         setDeleteConfirmationModal(true)
//                         deleteUserRef.current = id;
//                     }}
//                     onEdit={(id) => {
//                         editSheetRef.current?.show()
//                         const filterData = gameState.lineup.filter(ele => ele.id == id)
//                         setEditUserData(filterData[0])
//                     }}
//                     OnClickUponChangeButton={(id) => {
//                         setChangePositionModal(true);
//                         changeUserData.current = item;
//                     }}
//                     IsChangeIconRequired={true}
//                     onLabelClick={() => setCurrentLabelClicked(prev => {
//                         return [...prev, item]
//                     })}
//                     jiggle={true}
//                 />
//             </>
//         );
//     };

//     const renderBenchPlayerCard = ({ item }: { item: any }) => (
//         <GradientCard
//             id={item.id}
//             title={item.player}
//             titleStyle={currentLabelClicked.some(clickedItem => clickedItem.id === item.id) ? { color: '#fff' } : {}}
//             playingPosition={`Playing: ${item.position}`}
//             originalPosition={`Original: ${item.originalPosition}`}
//             showNumber={true}
//             number={item.player?.charAt(0).toUpperCase()}
//             variant={"grey"}
//             showKebabIcon={true}
//             // onKebabPress={() => handleKebabPress(item.id)}
//             showButton={false}
//             buttonText="Edit"
//             buttonVariant="white"
//             onButtonPress={() => handleButtonPress(item.id)}
//             notAllowedDelete={false}
//             onDelete={(id) => {
//                 setDeleteConfirmationModal(true)
//                 deleteUserRef.current = id;
//             }}
//             onEdit={(id) => {
//                 editSheetRef.current?.show()
//                 const filterData = gameState.lineup.filter(ele => ele.id == id)
//                 setEditUserData(filterData[0])
//             }}
//             onLabelClick={() => setCurrentLabelClicked(prev => {
//                 return [...prev, item]
//             })}
//             jiggle={true}
//             IsChangeIconRequired={false}
//         />
//     );


//     const handleSubmit = () => {
//         const validation = validateFullLineup();
//         console.log('Validation result:', validation);

//         if (validation.error) {
//             // SCENARIO 1: FLEX added but needs DP
//             if (validation.requiresAction === 'needDP') {
//                 setErrorMessage(validation.message ?? 'Add DP player to continue');
//                 setNeedsDPWarning(true);
//                 openErrorModal();
//                 return;
//             }

//             // SCENARIO 1 & 2: FLEX needs fielding position assignment
//             if (validation.requiresAction === 'assignFlexPosition') {
//                 const flex = gameState.lineup.find(p => p.type === 'FLEX');
//                 if (flex) {
//                     setFlexPlayerId(flex.id);
//                     setShowFlexAssignmentModal(true);
//                 }
//                 return;
//             }

//             // SCENARIO 2: DP added but needs FLEX
//             if (validation.requiresAction === 'needFLEX') {
//                 setErrorMessage(validation.message ?? 'Add FLEX player to continue');
//                 setNeedsFlexWarning(true);
//                 openErrorModal();
//                 return;
//             }

//             // Other validation errors
//             setErrorMessage(validation.message ?? 'Something went wrong.');
//             openErrorModal();
//         } else {
//             setConfirmationModal(true);
//         }
//     };


//     useEffect(() => {
//         const res = validateFullLineup();
//         if (res.error) {
//             setIsReadyToSubmit(false);
//         } else {
//             setIsReadyToSubmit(true)
//         }
//     }, [gameState.lineup])


//     const renderChangePositionCard = ({ item, index }: { item: any, index: number }) => (
//         <React.Fragment key={index}>
//             {item.type.toLowerCase() == 'flex' && <LineHeading title="Flex Player" />}
//             <GradientCard
//                 id={item.id}
//                 title={item.player}
//                 playingPosition={`Playing: ${item.position}`}
//                 originalPosition={`Original: ${item.originalPosition}`}
//                 showNumber={true}
//                 number={item?.battingOrder}
//                 variant={"grey"}
//                 showKebabIcon={false}
//                 showButton={true}
//                 buttonText="Swap"
//                 buttonVariant="orange"
//                 onButtonPress={(id) => {
//                     setChangePositionModal(false);
//                     const changePlayerData = changeUserData.current;
//                     if (changePlayerData?.id && id) {
//                         swapFieldingPositions(String(changePlayerData.id), String(id));
//                     }
//                 }}
//             />
//         </React.Fragment>
//     );

//     const renderFlexAssignmentCard = ({ item }: { item: any }) => (
//         <GradientCard
//             key={item.id}
//             id={item.id}
//             title={item.player}
//             playingPosition={`Playing: ${item.position}`}
//             originalPosition={`Original: ${item.originalPosition}`}
//             showNumber={true}
//             number={item.battingOrder}
//             variant="white"
//             showKebabIcon={false}
//             showButton={true}
//             buttonText="Select"
//             buttonVariant="orange"
//             onButtonPress={(id) => {
//                 if (flexPlayerId) {
//                     assignFlexFieldingPosition(flexPlayerId, id);
//                     setShowFlexAssignmentModal(false);
//                     setFlexPlayerId(null);
//                     showToast({
//                         type: "success",
//                         title: "FLEX Assigned",
//                         message: "FLEX position assigned successfully"
//                     });
//                 }
//             }}
//         />
//     );

//     const renderBenchPlayerModalCard = ({ item }: { item: any }) => (
//         <GradientCard
//             key={item.id}
//             id={item.id}
//             title={item.player}
//             playingPosition={`Playing: ${item.position}`}
//             originalPosition={`Original: ${item.originalPosition}`}
//             showNumber={true}
//             number={item.battingOrder}
//             variant="white"
//             showKebabIcon={false}
//             showButton={true}
//             buttonText="Move to Flex"
//             buttonVariant="orange"
//             onButtonPress={(id) => {
//                 AssignDPandMoveToFlex(id, pendingDPPlayer)
//                 setShowBenchPlayerModal(false);
//                 setPendingDPPlayer(null);
//                 showToast({
//                     type: "info",
//                     title: "Next Step",
//                     message: "Now add a FLEX player to complete the 10-player lineup."
//                 });
//             }}
//         />
//     );



//     return (
//         <PageBackground>
//             <Header title={gameState?.name} isBack={true} backPress={() => navigation.navigate(Screens.Welcome)} />
//             <WWView safeArea={{ bottom: true }} style={styles.container}>
//                 <WWAnimatedView style={{ flex: 1, paddingHorizontal: 16 }} >
//                     <WWText color={color?.[ColorName.primaryIndigo100]} size={FontSize.Size.large_1x} >
//                         Create Your Game Line-Up
//                     </WWText>
//                     <WWBlankSpace height={hp(1)} />
//                     <WWText color={color?.[ColorName.grey1]} size={FontSize.Size.small_2x} family={FontFamily.INTER.REGULAR} >
//                         Add your player's name to place them in the batting order or move them to the bench.
//                     </WWText>

//                     <ScrollView showsVerticalScrollIndicator={false}>
//                         {gameState.lineup.length != 0 ? <>

//                             <FlatList
//                                 data={startPlayers}
//                                 renderItem={renderStartPlayerCard}
//                                 keyExtractor={(item, index) => item.id || index.toString()}
//                                 scrollEnabled={false}
//                             />

//                             {benchPlayer.length != 0 && <WWView>
//                                 <LineHeading title='Available Bench' />
//                                 <FlatList
//                                     data={benchPlayer}
//                                     renderItem={renderBenchPlayerCard}
//                                     keyExtractor={(item, index) => item.id || index.toString()}
//                                     scrollEnabled={false}
//                                 />
//                             </WWView>}
//                         </> : <WWView style={{ position: "relative", top: 150, width: "70%", margin: "auto" }}>
//                             <EmptyState message='No player data available. Please add players to continue.' />
//                         </WWView>}

//                     </ScrollView>

//                     <WWView style={styles.bottomButtomConatainer}>
//                         <WWView style={{ flex: 1 }}>
//                             <WWButton
//                                 type="themed-outline"
//                                 label="ADD PLAYER"
//                                 rightIcon={<WWImage source={ImageName.add} height={20} width={20} tintColor={"blue"} />}
//                                 onPress={() => sheetRef.current?.show()}
//                                 style={[
//                                     // styles.Bottombutton, 
//                                     { backgroundColor: '#FFFFFF', height: 50 }]}

//                             />
//                         </WWView>

//                         <WWView style={{ flex: 1 }}>
//                             <WWButton
//                                 type='secondary'
//                                 label="Submit"
//                                 rightIcon={<LottieView style={styles.lottieContainer} source={AnimatedFile.WhiteArrow} autoPlay loop />}
//                                 onPress={handleSubmit}
//                                 style={{ height: 50 }}
//                             />
//                         </WWView>
//                     </WWView>
//                 </WWAnimatedView>
//             </WWView>

//             <AddPlayerSheet
//                 ref={sheetRef}
//                 dropdownItems={getAvailablePositions()}
//                 onSubmit={(playerData) => {
//                     handleAddPlayer(playerData)
//                 }}
//             />

//             <AddPlayerSheet
//                 ref={editSheetRef}
//                 isEdited={editUserData}
//                 userdata={editUserData}
//                 dropdownItems={getAvailablePositions()}
//                 onSubmit={(playerData) => {
//                     updatePlayer(editUserData.id, { name: playerData.player });
//                     setEditUserData(null);
//                 }}
//             />

//             {/* Confirmation Modal */}
//             <WWModal isVisible={ConfirmationModal} onRequestClose={() => setConfirmationModal(false)} >
//                 <ModalHeader
//                     title="This will make your lineup official for the pre-game home plate meeting Would you like to proceed?"
//                 // showCloseButton={false}

//                 />

//                 <WWView style={{
//                     backgroundColor: "white", paddingVertical: hp(3), paddingHorizontal: 16, borderBottomLeftRadius: 16,
//                     borderBottomRightRadius: 16,
//                 }}>

//                     <WWView style={{
//                         // flex: 1,
//                         flexDirection: "row",
//                         marginTop: 10,

//                     }}>
//                         <WWView style={{
//                             flex: 1
//                         }}>

//                             <WWButton
//                                 label='Cancel'
//                                 type='filled'
//                                 backgroundColor="#F5523C"
//                                 rightIcon={<LottieView style={{
//                                     height: 30,
//                                     width: 40
//                                 }} source={AnimatedFile.WhiteArrow} autoPlay loop />}
//                                 onPress={() => { setConfirmationModal(false) }}
//                                 style={{ height: 50 }}
//                             />
//                         </WWView>
//                         <WWBlankSpace width={wp(2)} />
//                         <WWView style={{
//                             flex: 1
//                         }}>

//                             <WWButton
//                                 label='Proceed'
//                                 type='outline'
//                                 rightIcon={<LottieView style={{
//                                     height: 30,
//                                     width: 40
//                                 }} source={AnimatedFile.BlueArrow} autoPlay loop />}
//                                 onPress={() => {
//                                     console.log('Proceeding to home screen');
//                                     const newGameState = gameState;
//                                     newGameState.isSubmitted = true;

//                                     console.log(newGameState, "FDS");

//                                     saveGame(newGameState);
//                                     navigation.replace(Screens.TabScreen)
//                                 }}
//                                 style={{ height: 50 }}
//                             />
//                         </WWView>
//                     </WWView>

//                 </WWView>
//             </WWModal>

//             {/* Modified  Error Modal*/}
//             <CustomModal
//                 ref={customModalRef}
//                 position='middle'
//                 onClose={() => {
//                     setNeedsDPWarning(false);
//                     setNeedsFlexWarning(false);
//                     if (shouldOpenSheet.current) {
//                         shouldOpenSheet.current = false;
//                         setTimeout(() => {
//                             sheetRef.current?.show();
//                         }, 300);
//                     }
//                 }}
//             >
//                 <ModalHeader title={errorMessage} />

//                 <WWView style={{
//                     backgroundColor: "white",
//                     paddingVertical: hp(3),
//                     minHeight: hp(12),
//                     borderBottomLeftRadius: 22,
//                     borderBottomRightRadius: 22,
//                 }}>
//                     <WWView style={{ flex: 1 }}>
//                         <WWButton
//                             type="themed-outline"
//                             label={needsDPWarning ? "Add DP Player" : needsFlexWarning ? "Add FLEX Player" : "Select Player"}
//                             labelStyle={{
//                                 textAlign: "center",
//                                 letterSpacing: 3,
//                                 fontFamily: FontFamily.OSWALD.BOLD
//                             }}
//                             onPress={() => {
//                                 shouldOpenSheet.current = true;
//                                 closeErrorModal();
//                             }}
//                             style={{
//                                 marginHorizontal: 20,
//                                 borderColor: "#2B42D4",
//                                 height: hp(6)
//                             }}
//                         />
//                     </WWView>
//                 </WWView>
//             </CustomModal>


//             {/* Delete Confirmation Modal */}
//             <WWModal isVisible={deleteConfirmationModal} onRequestClose={() => setDeleteConfirmationModal(false)} >
//                 <ModalHeader
//                     title="Are you sure you want to delete?"
//                 // showCloseButton={false}

//                 />

//                 <WWView style={{
//                     backgroundColor: "white", paddingVertical: hp(3), paddingHorizontal: 16, borderBottomLeftRadius: 16,
//                     borderBottomRightRadius: 16,
//                 }}>
//                     {/* <WWRadioGroup
//                         options={[
//                             { label: 'Yes', value: 'yes' },
//                             { label: 'No', value: 'no' },
//                         ]}
//                         selectedValue={confirmation}
//                         onValueChange={(value) => {
//                             if (value == "yes") {
//                                 setDeleteConfirmationModal(false);
//                                 deletePlayer(deleteUserRef.current)
//                             }
//                             else {
//                                 setDeleteConfirmationModal(false)
//                             }
//                         }}
//                         spacing={40}
//                     /> */}

//                     <WWView style={{
//                         // flex: 1,
//                         flexDirection: "row",
//                         marginTop: 10,

//                     }}>
//                         <WWView style={{
//                             flex: 1
//                         }}>

//                             <WWButton
//                                 label='Cancel'
//                                 type='outline'
//                                 rightIcon={<LottieView style={{
//                                     height: 30,
//                                     width: 40
//                                 }} source={AnimatedFile.BlueArrow} autoPlay loop />}
//                                 onPress={() => { setDeleteConfirmationModal(false) }}
//                                 style={{ height: 50 }}
//                             />
//                         </WWView>
//                         <WWBlankSpace width={wp(2)} />
//                         <WWView style={{
//                             flex: 1
//                         }}>

//                             <WWButton
//                                 label='Delete'
//                                 type='filled'
//                                 backgroundColor="#F5523C"
//                                 rightIcon={<LottieView style={{
//                                     height: 30,
//                                     width: 40
//                                 }} source={AnimatedFile.WhiteArrow} autoPlay loop />}
//                                 onPress={() => {
//                                     setDeleteConfirmationModal(false);
//                                     deletePlayer(deleteUserRef.current)
//                                 }}
//                                 style={{ height: 50 }}
//                             />
//                         </WWView>
//                     </WWView>

//                 </WWView>
//             </WWModal>

//             {/* Change Position Modal */}
//             <WWModal isVisible={changePositionModal} onRequestClose={() => setChangePositionModal(false)} >
//                 <ModalHeader
//                     title="Change Fielding Positions"
//                     onClose={() => setChangePositionModal(false)}
//                 />

//                 <WWView style={{
//                     backgroundColor: "white", paddingVertical: hp(2), paddingHorizontal: 16, borderBottomLeftRadius: 16,
//                     borderBottomRightRadius: 16, paddingBottom: 0
//                 }}>
//                     <BlueInfoCard
//                         heading={`${changeUserData.current?.player} currently fields at ${changeUserData.current?.position}. Swap with:`}
//                     />
//                     <WWView style={{ height: "85%" }}>
//                         <FlatList
//                             data={restPlayer?.filter((p: any) => p.fielding === true && !p.isBenched)}
//                             renderItem={renderChangePositionCard}
//                             keyExtractor={(item, index) => item.id || index.toString()}
//                             showsVerticalScrollIndicator={false}
//                             ListEmptyComponent={
//                                 <WWView style={{ padding: 20, alignItems: 'center' }}>
//                                     <WWText>No other fielders available to swap.</WWText>
//                                 </WWView>
//                             }
//                         />
//                     </WWView>
//                 </WWView>
//             </WWModal>


//             {/* FLEX Position Assignment Modal */}
//             <WWModal
//                 isVisible={showFlexAssignmentModal}
//                 onRequestClose={() => setShowFlexAssignmentModal(false)}
//                 additionalStyles={{ maxHeight: "90%" }}
//             >
//                 <ModalHeader
//                     title="Assign FLEX Position"
//                     onClose={() => setShowFlexAssignmentModal(false)}
//                 />

//                 <WWView
//                     style={{
//                         backgroundColor: "white",
//                         borderBottomLeftRadius: 16,
//                         borderBottomRightRadius: 16,
//                         maxHeight: hp(70), // Add max height
//                     }}
//                 >
//                     <ScrollView
//                         showsVerticalScrollIndicator={false}
//                         contentContainerStyle={{
//                             paddingVertical: hp(2),
//                             paddingHorizontal: 16,
//                             paddingBottom: hp(2)
//                         }}
//                     >
//                         <BlueInfoCard
//                             heading="Select which fielding player FLEX will replace"
//                             bulletPoints={[
//                                 "Selected player will move to bench",
//                                 "FLEX will take their fielding position",
//                                 "Team completes 10-player lineup"
//                             ]}
//                         />

//                         <LineHeading title="Active Fielding Players" />

//                         <FlatList
//                             data={gameState.lineup.filter(p =>
//                                 p.fielding &&
//                                 p.type !== 'FLEX' &&
//                                 p.type !== 'DP' &&
//                                 !p.isBenched
//                             )}
//                             renderItem={renderFlexAssignmentCard}
//                             keyExtractor={(item) => item.id}
//                             scrollEnabled={false}
//                             ListEmptyComponent={
//                                 <WWView style={{ padding: 20, alignItems: 'center' }}>
//                                     <WWText color={color.grey2}>No eligible players</WWText>
//                                 </WWView>
//                             }
//                         />

//                         <WWBlankSpace height={hp(2)} />

//                         <WWButton
//                             label="Cancel"
//                             type="outline"
//                             rightIcon={
//                                 <LottieView
//                                     style={{ height: 30, width: 40 }}
//                                     source={AnimatedFile.BlueArrow}
//                                     autoPlay
//                                     loop
//                                 />
//                             }
//                             onPress={() => {
//                                 setShowFlexAssignmentModal(false);
//                                 setFlexPlayerId(null);
//                             }}
//                             style={{ height: 50 }}
//                         />
//                     </ScrollView>
//                 </WWView>
//             </WWModal>


//             {/* Bench Player Selection Modal (Triggered when adding DP with 9 fielders) */}
//             <WWModal
//                 isVisible={showBenchPlayerModal}
//                 onRequestClose={() => setShowBenchPlayerModal(false)}
//                 additionalStyles={{ maxHeight: "90%" }}
//             >
//                 <ModalHeader
//                     title="Move a Player to FLEX"
//                     onClose={() => {
//                         setShowBenchPlayerModal(false);
//                         setPendingDPPlayer(null);
//                     }}
//                 />

//                 <WWView style={{
//                     backgroundColor: "white",
//                     borderBottomLeftRadius: 16,
//                     borderBottomRightRadius: 16,
//                     maxHeight: hp(70),
//                 }}>
//                     <ScrollView
//                         showsVerticalScrollIndicator={false}
//                         contentContainerStyle={{
//                             paddingVertical: hp(2),
//                             paddingHorizontal: 16,
//                             paddingBottom: hp(2)
//                         }}
//                     >
//                         <BlueInfoCard
//                             heading="To add DP + FLEX (10-player lineup):"
//                             bulletPoints={[
//                                 "Select which fielder should move to the FLEX position",
//                                 "The DP will be added (batting only)",
//                                 "The Player will be assigned as FLEX"
//                             ]}
//                         />

//                         <LineHeading title="Current Fielders" />

//                         <FlatList
//                             data={startPlayers.filter(p => p.fielding && p.position !== 'DP')}
//                             renderItem={renderBenchPlayerModalCard}
//                             keyExtractor={(item) => item.id}
//                             scrollEnabled={false}
//                         />

//                         <WWBlankSpace height={hp(2)} />

//                         <WWButton
//                             label="Cancel"
//                             type="outline"
//                             rightIcon={
//                                 <LottieView
//                                     style={{ height: 30, width: 40 }}
//                                     source={AnimatedFile.BlueArrow}
//                                     autoPlay
//                                     loop
//                                 />
//                             }
//                             onPress={() => {
//                                 setShowBenchPlayerModal(false);
//                                 setPendingDPPlayer(null);
//                             }}
//                             style={{ height: 50 }}
//                         />
//                     </ScrollView>
//                 </WWView>
//             </WWModal>


//         </PageBackground>
//     )
// }