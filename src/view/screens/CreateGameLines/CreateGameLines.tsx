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
    const { gameState, setisSubmitted, addPlayer, updatePlayer, deletePlayer, getAvailablePositions, validateFullLineup, swapPlayersInCreateLine, swapPlayersProperties , assignFlexFieldingPosition , } = useSoftballRulesEngine();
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

    

    useEffect(() => {
        let rplayer;
        let bPlayer;
        if (changeUserData.current?.position.toLowerCase() != 'bench') {
            rplayer = gameState.lineup.filter((ele: any) => ele.id != changeUserData.current?.id);
        } else {
            bPlayer = gameState.lineup.filter((ele: any) => ele.id != changeUserData.current?.id && ele.position.toLowerCase() != "bench");
        }
        setRestPlayer(rplayer);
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
                    titleStyle={isPurple ? {color : '#fff'} : {}}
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

    const renderBenchPlayerCard = (item: any) => <>
        <GradientCard
            id={item.id}
            title={item.player}
            titleStyle={currentLabelClicked.some(clickedItem => clickedItem.id === item.id) ? {color: '#fff'} : {}}
            playingPosition={`Playing: ${item.position}`}
            originalPosition={`Original: ${item.originalPosition}`}
            showNumber={true}
            number={item.player?.charAt(0).toUpperCase()}
            variant={"grey"}
            showKebabIcon={true}
            // onKebabPress={() => handleKebabPress(item.id)}
            showButton={false}
            buttonText="Edit"
            buttonVariant="white"
            onButtonPress={() => handleButtonPress(item.id)}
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
        />
    </>;

    // const handleSubmit = () => {
    //     const res = validateFullLineup();
    //     console.log('res......', res)
    //     if (res.error) {
    //         setErrorMessage(res.message ?? 'Something went wrong.');
    //         openErrorModal();
    //         // setErrorModal(true);

    //     } else {
    //         setConfirmationModal(true);
    //     }

    // }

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

    console.log('>>>>>>availposition',getAvailablePositions());
    





    return (
        <PageBackground>
            {
                !isReadyToSubmit ? <Header title={gameState?.name} isBack={true} backPress={() => navigation.navigate(Screens.Welcome)}/> : <Header title={gameState?.name} isBack={true} backPress={() => navigation.navigate(Screens.Welcome)} reOrderBoxText='Click to edit and reorder players' onReorderIconClick={() => navigation.navigate(Screens.LinesUpDragScreen)} />
            }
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
                onSubmit={(playerData) => { addPlayer(playerData, gameState.name) }}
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
                                    setisSubmitted(true);
                                    navigation.replace(Screens.TabScreen)
                                }}
                                style={{ height: 50 }}
                            />
                        </WWView>
                    </WWView>

                </WWView>
            </WWModal>

            {/* Error Modal */}
            {/* <CustomModal
                ref={customModalRef}
                position='middle'
                onClose={() => {
                    if (shouldOpenSheet.current) {
                        shouldOpenSheet.current = false;
                        setTimeout(() => {
                            sheetRef.current?.show();
                        }, 300);
                    }
                }}
            >
                <ModalHeader
                    title={errorMessage}
                />
                <WWView style={{
                    backgroundColor: "white", paddingVertical: hp(3), minHeight: hp(12), borderBottomLeftRadius: 22,
                    borderBottomRightRadius: 22,
                }}>

                    <WWView style={{ flex: 1 }}>

                        <WWButton
                            type="themed-outline"
                            label="Select Player"
                            labelStyle={{ textAlign: "center", letterSpacing: 3, fontFamily: FontFamily.OSWALD.BOLD }}
                            onPress={() => {
                                shouldOpenSheet.current = true;
                                closeErrorModal();
                            }}
                            style={{ marginHorizontal: 20, borderColor: "#2B42D4", height: hp(6) }}
                        />
                    </WWView>

                </WWView>

            </CustomModal> */}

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
                    <WWView style={{ height: "85%" }}>
                        <ScrollView showsVerticalScrollIndicator={false}>
                            {restPlayer?.map((item, index) => {
                                const showBenchHeading = index === firstBenchIndex;
                                return <React.Fragment key={index}>
                                    {showBenchHeading && <LineHeading title="Available Bench" />}
                                    {item.type.toLowerCase() == 'flex' && <LineHeading title="Flex Player" />}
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
                                            setChangePositionModal(false);
                                            const changePlayerData = changeUserData.current;
                                            if (changePlayerData?.id && id) {
                                                swapPlayersProperties(String(changePlayerData.id), String(id));
                                            }
                                        }}
                                    />
                                </React.Fragment>
                            })}

                            {restBenchPlayer?.map((item, index) => <React.Fragment key={index.toString()}>
                                {item.type.toLowerCase() == 'flex' && <LineHeading title="Flex Player" />}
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
                                        if (changePlayerData && changePlayerData.id && id) {
                                            swapPlayersProperties(String(changePlayerData.id), String(id));
                                        }
                                        setChangePositionModal(false);
                                    }}
                                /></React.Fragment>

                            )}


                        </ScrollView>
                    </WWView>
                </WWView>
            </WWModal>

            {/* Confirmation Modal after click on label */}
            <WWModal isVisible={confirmationForChanging} onRequestClose={() => setConfirmationForChanging(false)} >
                <ModalHeader
                    title={`Confirm swap: ${currentLabelClicked[0]?.player} (${currentLabelClicked[0]?.position}) and ${currentLabelClicked[1]?.player} (${currentLabelClicked[1]?.position})?`}
                // showCloseButton={false}

                />

                <WWView style={{
                    backgroundColor: "white", paddingVertical: hp(3), paddingHorizontal: 16, borderBottomLeftRadius: 16,
                    borderBottomRightRadius: 16,
                }}>
                    <WWView style={{ flexDirection: "row", gap: 10 }}>

                        <WWView style={{ flex: 1 }}>
                            <WWButton
                                label="Cancel"
                                type="outline"
                                rightIcon={<LottieView style={{
                                    height: 30,
                                    width: 40
                                }} source={AnimatedFile.BlueArrow} autoPlay loop />}
                                onPress={() => {
                                    setConfirmationForChanging(false);
                                    setCurrentLabelClicked([])
                                }}
                                style={{ height: 50 }}
                            />
                        </WWView>

                        <WWView style={{ flex: 1 }}>
                            <WWButton
                                label="Swap"
                                type="filled"
                                rightIcon={<LottieView style={{
                                    height: 30,
                                    width: 40
                                }} source={AnimatedFile.WhiteArrow} autoPlay loop />}
                                onPress={() => {
                                    swapPlayersInCreateLine(currentLabelClicked[0].id, currentLabelClicked[1].id,);
                                    setConfirmationForChanging(false);
                                    setCurrentLabelClicked([]);
                                }}
                                style={{ height: 50 }}
                            />
                        </WWView>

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





        </PageBackground>
    )
}
