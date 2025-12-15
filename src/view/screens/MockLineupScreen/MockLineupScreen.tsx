import React, { useCallback, useEffect, useRef, useState } from 'react'
import { hp, useStylesheet, wp } from '../../../controller';
import { WWActionSheetRef, WWBlankSpace, WWButton, WWImage, WWModal, WWView } from '../../components';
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
import { AnimatedFile, ImageName } from '../../../assets';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Screens } from '../../../types';
import { Alert, FlatList, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getVariant } from '../../../utils/getVariant';
import { useSoftballMockRulesEngine } from '../../../contextapi/SoftballMockContext';
import WWRadioGroup from '../../components/ui/WWRadioGroup/WWRadioGroup';
import { CustomModalRef } from '../../sections/CustomModal/CustomModal';
import EmptyState from '../../components/ui/EmptyState/EmptyState';
import { showToast } from '../../../utils/showToast';

export default function MockLineUpScreen() {
    const { players, setPlayers, saveMockGame, addingConstantData, addPlayer, getAvailablePositions, validateFullLineup, deletePlayer, updatePlayerName, addingMockDataToOriginalLinesup, checkLineupStatus, swapPlayersPropertiesMock } = useSoftballMockRulesEngine();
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
    const [restPlayer, setRestPlayer] = useState<any>([]);
    const [restBenchPlayer, setRestBenchPlayer] = useState<any>([]);
    const firstBenchIndex = restPlayer?.findIndex(p => p?.position?.toLowerCase() === "bench");
    const [deleteConfirmationModal, setDeleteConfirmationModal] = useState(false);
    const deleteUserRef = useRef("");
    const sheetRef = useRef<WWActionSheetRef>(null);
    const errorMessageForModal = useRef("");
    const checkError = useRef(false)
    const isBtnEnabled = useRef<boolean>(false);
    const [currentLabelClicked, setCurrentLabelClicked] = useState<any[]>([])
    const [confirmationForChanging, setConfirmationForChanging] = useState(false);



    useEffect(() => {
        // Filter out bench players
        const filterStarterPlayers = players
            .filter(pl => pl.position?.toLowerCase() !== "bench").sort((a, b) => a.battingOrder - b.battingOrder);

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
        let rplayer;
        let bPlayer;
        if (changeUserData.current?.position.toLowerCase() != 'bench') {
            rplayer = players.filter(ele => ele.id != changeUserData.current?.id);
        } else {
            bPlayer = players.filter(ele => ele.id != changeUserData.current?.id && ele.position.toLowerCase() != "bench");
        }
        setRestPlayer(rplayer);
        setRestBenchPlayer(bPlayer)
    }, [changeUserData.current])


    useEffect(() => {
        if (currentLabelClicked.length == 2) {
            if (currentLabelClicked[0].position != currentLabelClicked[1].position) {
                setConfirmationForChanging(true)
            } else {
                showToast({ type: "info", title: "Swap Not Allowed", message: `Players must have different positions to swap them.` })
                setCurrentLabelClicked([])
            }
        }
    }, [currentLabelClicked])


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
                        number={item?.type === "DP" ? `${item.battingOrder}/DP` : item?.type === "FLEX" ? `${item.battingOrder}/F` : `${item.battingOrder}`}
                        variant={item.type == "FLEX" ? "orange" : item.position == "DP" ? "blue" : item.position == "BENCH" ? "grey" : "white"}
                        showKebabIcon={true}
                        // isTwoButtonEnabled={true}
                        onDelete={(id) => {
                            setDeleteConfirmationModal(true)
                            deleteUserRef.current = id;
                        }}
                        onEdit={(id) => {
                            editSheetRef.current?.show();
                            const filterData = players.filter(ele => ele.id === id);
                            setEditUserData(filterData[0]);
                        }}
                        OnClickUponChangeButton={(id) => {
                            setChangePositionModal(true);
                            changeUserData.current = item;
                        }}
                        // notAllowedDelete={true}
                        showButton={false}
                        showAvatar={true}

                        IsChangeIconRequired={true}
                        onLabelClick={() => {
                            setCurrentLabelClicked(prev => {
                                return [...prev, item]
                            })
                        }}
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
                        showKebabIcon={true}
                        // isTwoButtonEnabled={true}
                        onDelete={(id) => {
                            setDeleteConfirmationModal(true)
                            deleteUserRef.current = id;
                        }}
                        onEdit={(id) => {
                            editSheetRef.current?.show();
                            const filterData = players.filter(ele => ele.id === id);
                            setEditUserData(filterData[0]);
                        }}
                        OnClickUponChangeButton={(id) => {
                            setChangePositionModal(true);
                            changeUserData.current = item;
                        }}
                        // notAllowedDelete={true}
                        showButton={false}
                        showAvatar={true}
                        IsChangeIconRequired={true}
                        onLabelClick={() => setCurrentLabelClicked(prev => {
                            return [...prev, item]
                        })}
                    />
                </WWView>
            );
        },
        [players] // dependencies
    );


    useEffect(() => {
        addingConstantData()
    }, []);



    useEffect(() => {
        let messages: string;

        const res = validateFullLineup();
        if (res.error) {
            messages = res.message;
            isBtnEnabled.current = true
            checkError.current = true
        } else {
            messages = 'This will make your lineup official for the pre-game home plate meeting Would you like to proceed?';
            isBtnEnabled.current = false
            checkError.current = false

        }

        errorMessageForModal.current = messages



    }, [ConfirmationModal])


    return (
        <PageBackground >
            <GestureHandlerRootView style={{ flex: 1 }}>
                {/* Header */}
                <Header
                    title='Mock Lineup'
                    isBack={true}
                />
                <ScrollView showsVerticalScrollIndicator={false} style={{ paddingHorizontal: 16, }}>
                    {players.length != 0 ? (<>
                        {startPlayers.map((pl, i) => {
                            return <WWView key={i}>{renderActiveItem({ item: pl })}</WWView>
                        })}
                        <WWView>
                            {benchPlayer.length != 0 && <LineHeading title='Available Bench' />}
                            {benchPlayer.map((pl, i) => {
                                return <WWView key={i}>{renderBenchItem({ item: pl })}</WWView>
                            })}
                        </WWView>
                    </>) : (
                        <WWView style={{ position: "relative", top: 150, width: "70%", margin: "auto" }}>
                            <EmptyState message='No player data available. Please add players to continue.' />
                        </WWView>
                    )}

                </ScrollView>

                <WWView style={styles.bottomButtomConatainer}>
                    <WWView style={{ flex: 1 }}>
                        <WWButton
                            type="themed-outline"
                            label="ADD PLAYER"
                            rightIcon={<WWImage source={ImageName.add} height={15} width={20} tintColor={"blue"} />}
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
                            onPress={() => {
                                setConfirmationModal(true)
                            }}
                            style={{ height: 50 }}
                        />
                    </WWView>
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

                <AddPlayerSheet
                    ref={sheetRef}
                    dropdownItems={getAvailablePositions() ?? []}
                    onSubmit={(playerData) => { addPlayer(playerData) }}
                />

                <WWModal isVisible={ConfirmationModal} onRequestClose={() => setConfirmationModal(false)} >
                    <ModalHeader
                        title={errorMessageForModal.current}
                    //  title="Are you sure you want to proceed?"
                    // onClose={() => setConfirmationModal(false)}
                    />

                    <WWView style={{
                        backgroundColor: "white", paddingVertical: checkError.current ? hp(4) : hp(2), paddingHorizontal: 16, borderBottomLeftRadius: 16,
                        borderBottomRightRadius: 16,
                    }}>

                        {checkError.current ? (
                            <WWView style={{ flex: 1, marginBottom: hp(5) }}>
                                <WWButton
                                    type="themed-outline"
                                    label="Select Player"
                                    onPress={() => {
                                        setConfirmationModal(false)
                                        sheetRef.current?.show();
                                    }}
                                    rightIcon={<LottieView style={{
                                        height: 30,
                                        width: 40
                                    }} source={AnimatedFile.BlueArrow} autoPlay loop />}
                                    style={{ marginHorizontal: 20, borderColor: "#2B42D4", height: 60 }}
                                />
                            </WWView>
                        ) : (<WWView style={{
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
                                    disabled={isBtnEnabled.current}
                                    rightIcon={<LottieView style={{
                                        height: 30,
                                        width: 40
                                    }} source={AnimatedFile.BlueArrow} autoPlay loop />}
                                    onPress={() => {
                                        addingMockDataToOriginalLinesup();
                                        navigation.replace(Screens.TabScreen)
                                    }}
                                    style={{ height: 50 }}
                                />
                            </WWView>
                        </WWView>)}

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
                                                swapPlayersPropertiesMock(changePlayerData.id, id);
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
                                            setChangePositionModal(false);
                                            const changePlayerData = changeUserData.current;
                                            swapPlayersPropertiesMock(changePlayerData.id, id);
                                        }}
                                    /></React.Fragment>

                                )}


                            </ScrollView>
                        </WWView>
                    </WWView>
                </WWModal>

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
                        <WWView style={{ flexDirection: "row", gap: 10 }}>

                            <WWView style={{ flex: 1 }}>
                                <WWButton
                                    label="Cancel"
                                    type="outline"
                                    rightIcon={<LottieView style={{
                                        height: 30,
                                        width: 40
                                    }} source={AnimatedFile.BlueArrow} autoPlay loop />}
                                    onPress={() => setDeleteConfirmationModal(false)}
                                    style={{ height: 50 }}
                                />
                            </WWView>

                            <WWView style={{ flex: 1 }}>
                                <WWButton
                                    label="Delete"
                                    type='filled'
                                    backgroundColor="#F5523C"
                                    // backgroundColor="#F5523C"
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
                                        swapPlayersPropertiesMock(currentLabelClicked[0].id, currentLabelClicked[1].id,);
                                        setConfirmationForChanging(false);
                                        setCurrentLabelClicked([]);
                                    }}
                                    style={{ height: 50 }}
                                />
                            </WWView>

                        </WWView>



                    </WWView>
                </WWModal>


            </GestureHandlerRootView>
        </PageBackground>

    )
}

