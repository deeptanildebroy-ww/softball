import { View, Text, ScrollView, FlatList } from 'react-native'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { hp, useStylesheet } from '../../../controller';
import { LinesUpDragScreenStyle } from './Style';
import { WWActionSheetRef, WWButton, WWModal, WWView } from '../../components';
import { BlueInfoCard, GradientCard, Header, LineHeading, ModalHeader, PageBackground } from '../../sections';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import DraggableFlatList, { RenderItemParams, ScaleDecorator } from 'react-native-draggable-flatlist';

import AddPlayerSheet from '../AddPlayerSheet/AddPlayerSheet';
import { useGameLogEngine } from '../../../contextapi/GameLogContext';
import { useSoftballMockRulesEngine } from '../../../contextapi/SoftballMockContext';
import { useSoftballRulesEngine } from '../../../contextapi/SoftballContext';
import LottieView from 'lottie-react-native';
import { AnimatedFile } from '../../../assets';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { ScreenParamList, Screens } from '../../../types';


export default function LinesUpDragScreen() {
    const { gameState, getAvailablePositions, updatePlayer } = useSoftballRulesEngine();
    const { swapPlayersProperties } = useSoftballMockRulesEngine();
    const { saveGameLog } = useGameLogEngine();
    const styles = useStylesheet(LinesUpDragScreenStyle);
    const [editUserData, setEditUserData] = useState()
    const editSheetRef = useRef<WWActionSheetRef>(null);
    const [startPlayers, setStarterPlayers] = useState<any>([]);
    const [benchPlayer, setBenchPlayer] = useState<any>([]);
    const [changePositionModal, setChangePositionModal] = useState(false);
    const changeUserData = useRef<any>(null);
    const [restPlayer, setRestPlayer] = useState([]);
    const [restBenchPlayer, setRestBenchPlayer] = useState<any>([]);
    const firstBenchIndex = restPlayer?.findIndex(p => p?.position?.toLowerCase() === "bench");
    const navigation = useNavigation<StackNavigationProp<ScreenParamList>>();

    useEffect(() => {
        // Filter out bench players
        const filterStarterPlayers = gameState.lineup
            .filter(pl => pl.position?.toLowerCase() !== "bench").sort((a, b) => a.battingOrder - b.battingOrder);

        // Separate FLEX players (based on type)
        const flexPlayers = filterStarterPlayers.filter(pl => pl.type?.toLowerCase() === "flex");

        // Other players (non-FLEX)
        const nonFlexPlayers = filterStarterPlayers.filter(pl => pl.type?.toLowerCase() !== "flex");

        // Combine: non-FLEX first, FLEX last
        const sortedStarterPlayers = [...nonFlexPlayers, ...flexPlayers];

        // Bench players
        const filterBenchPlayers = gameState.lineup.filter(
            pl => pl.position?.toLowerCase() === "bench"
        );

        setStarterPlayers(sortedStarterPlayers);
        setBenchPlayer(filterBenchPlayers);
    }, [gameState.lineup]);

    useEffect(() => {
        let rplayer;
        let bPlayer;


        if (changeUserData.current?.position.toLowerCase() != 'bench') {
            rplayer = gameState.lineup.filter(ele => ele.id != changeUserData.current?.id);
        } else {
            bPlayer = gameState.lineup.filter(ele => ele.id != changeUserData.current?.id && ele.position.toLowerCase() != "bench");
        }
        setRestPlayer(rplayer);
        setRestBenchPlayer(bPlayer)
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
                        isEditAllowed={false}
                        onEdit={(id) => {
                            editSheetRef.current?.show();
                            const filterData = gameState.lineup.filter(ele => ele.id === id);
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
        [gameState.lineup] // dependencies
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
                            const filterData = gameState.lineup.filter(ele => ele.id === id);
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
        [gameState.lineup] // dependencies
    );


    const renderItem = ({ item, drag, isActive }: RenderItemParams<any>) => {
        return (<GradientCard
            id={item.id}
            title={item.player}
            playingPosition={`Playing: ${item.position}`}
            originalPosition={`Original: ${item.originalPosition}`}
            number={item.battingOrder}
            variant={item.position == "FLEX" ? "orange" : item.position == "DP" ? "blue" : item.position == "BENCH" ? "grey" : "white"}
            showKebabIcon={true}
            showButton={false}
            showAvatar={true}
            onEdit={(id) => {
                editSheetRef.current?.show()
                const filterData = gameState.lineup.filter(ele => ele.id == id)
                setEditUserData(filterData[0]);

            }}
            onDelete={() => { }}
            notAllowedDelete={true}
            // Add long press to the entire card for dragging
            onLongPress={drag}
            isActive={isActive}
        />
        );
    };

    return (
        <PageBackground>
            <Header
                title='Reorder Players'
                isBack={true}
            />
            <WWView
                style={{ flex: 1 }}
            >
                <ScrollView showsVerticalScrollIndicator={false} style={{ paddingHorizontal: 16, }} contentContainerStyle={{ flexGrow: 1, paddingBottom: 80 }}>
                    {startPlayers.map((pl, i) => {
                        return <React.Fragment key={i}> {renderActiveItem({ item: pl })}</React.Fragment>
                    })}
                    {/* <WWView>
                        {benchPlayer.length != 0 && <LineHeading title='Available Bench' />}
                        {benchPlayer.map((pl, i) => {
                            return <React.Fragment key={i}>{renderBenchItem({ item: pl })}</React.Fragment>
                        })}
                    </WWView> */}
                </ScrollView>

                <WWView style={styles.bottomButtomConatainer}>

                    <WWView style={{ flex: 1 }}>
                        <WWButton
                            type="filled"
                            label="Submit"
                            rightIcon={<LottieView style={styles.lottieContainer} source={AnimatedFile.WhiteArrow} autoPlay loop />}
                            onPress={() => {
                                navigation.navigate(Screens.CreateGameLinesUp)
                            }}
                            style={styles.Bottombutton}
                        />
                    </WWView>
                </WWView>
            </WWView>


            <AddPlayerSheet
                ref={editSheetRef}
                isEdited={true}
                userdata={editUserData}
                dropdownItems={getAvailablePositions()}
                onSubmit={(playerData) => {
                    updatePlayer(editUserData.id, { name: playerData.player });
                    setEditUserData(null);
                }}
            />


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



                        <ScrollView showsVerticalScrollIndicator={false}>
                            {restPlayer?.map((item, index) => {
                                const showBenchHeading = index === firstBenchIndex;
                                return item.position.toLowerCase() != 'bench' && <React.Fragment key={index}>
                                    {/* {showBenchHeading && <LineHeading title="Available Bench" />} */}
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
                                            swapPlayersProperties(changePlayerData.id, id);
                                        }}
                                    />
                                </React.Fragment>
                            })}
                            {/* {restBenchPlayer?.map((item, index) => <React.Fragment key={index.toString()}>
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
                                        swapPlayersProperties(changePlayerData.id, id);
                                    }}
                                /></React.Fragment>

                            )} */}


                        </ScrollView>


                    </WWView>
                </WWView>
            </WWModal>

        </PageBackground>


    )
}
