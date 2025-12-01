import { View, Text, FlatList, ScrollView } from 'react-native'
import React, { useEffect, useRef, useState } from 'react'
import { hp, useStylesheet } from '../../../controller';
import { CreateGameLinesUpStyles } from './Style';
import { Header, LineHeading, ModalHeader, PageBackground } from '../../sections';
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
import { useSoftballRulesEngine } from '../../../hooks/useSoftballRulesEngine';
import CustomModal, { CustomModalRef } from '../../sections/CustomModal/CustomModal';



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
    const { gameState, addPlayer, updatePlayer, deletePlayer, getAvailablePositions, validateFullLineup } = useSoftballRulesEngine();
    const [editUserData, setEditUserData] = useState()
    const editSheetRef = useRef<WWActionSheetRef>(null);
    const [confirmation, setConfirmation] = useState('')
    const customModalRef = useRef<CustomModalRef>(null);
    const [startPlayers, setStarterPlayers] = useState<any>([]);
    const [benchPlayer, setBenchPlayer] = useState<any>([]);


    useEffect(() => {
        const filterStarterPlayers = gameState.lineup
            .filter(pl => pl.position?.toLowerCase() !== "bench")
            .sort((a, b) => {
                const posA = a.position?.toLowerCase();
                const posB = b.position?.toLowerCase();

                // If A is FLEX, move A after B
                if (posA === "flex" && posB !== "flex") return 1;

                // If B is FLEX, move B after A
                if (posB === "flex" && posA !== "flex") return -1;

                return 0; // keep original order otherwise
            });


        const filterBenchPlayers = gameState.lineup.filter(
            pl => pl.position?.toLowerCase() === "bench"
        );

        setStarterPlayers(filterStarterPlayers);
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

    const renderStartPlayerCard = (item: any) => <>
        {item.type?.toLowerCase() === "flex" && <LineHeading title='Flex Player' />}
        <GradientCard
            id={item.id}
            title={item.player}
            playingPosition={`Playing: ${item.position}`}
            originalPosition={`Original: ${item.originalPosition}`}
            showNumber={true}
            number={item.battingOrder}
            variant={item.type == "FLEX" ? "orange" : item.position == "DP" ? "blue" : item.position == "BENCH" ? "grey" : "white"}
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
        />
    </>;

    const renderBenchPlayerCard = (item: any) => <>
        <GradientCard
            id={item.id}
            title={item.player}
            playingPosition={`Playing: ${item.position}`}
            originalPosition={`Original: ${item.originalPosition}`}
            showNumber={true}
            number={item.player?.charAt(0).toUpperCase()}
            variant={item.position == "FLEX" ? "orange" : item.position == "DP" ? "blue" : item.position == "BENCH" ? "grey" : "white"}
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
        />
    </>;

    const handleSubmit = () => {
        const res = validateFullLineup();
        console.log('res......', res)
        if (res.error) {
            setErrorMessage(res.message ?? 'Something went wrong.');
            openErrorModal();
            // setErrorModal(true);

        } else {
            setConfirmationModal(true)
        }

    }

    const handleConfirmation = (value: string) => {
        if (value == "yes") {
            setConfirmation(value);
            setTimeout(() => {
                setConfirmationModal(false);
            }, 500);
            setTimeout(() => {
                navigation.replace(Screens.TabScreen)
            }, 1000);
        } else {
            setConfirmationModal(false);

        }

    }

    return (
        <PageBackground>
            <Header title={gameState?.name} />
            <WWView safeArea={{ bottom: true }} style={styles.container}>
                <WWAnimatedView style={{ flex: 1, paddingHorizontal: 16 }} >
                    <WWText color={color?.[ColorName.primaryIndigo100]} size={FontSize.Size.large_1x} >
                        Create Your Game Line-Up
                    </WWText>
                    <WWBlankSpace height={hp(1)} />
                    <WWText color={color?.[ColorName.grey1]} size={FontSize.Size.small_2x} family={FontFamily.INTER.REGULAR} >
                        Hold and drag your player’s name to move their spot in the batting order, or to the bench.
                    </WWText>

                    <ScrollView showsVerticalScrollIndicator={false}>
                        {startPlayers.map((pl, i) => {
                            return <React.Fragment key={i}>{renderStartPlayerCard(pl)}</React.Fragment>
                        })}

                        {benchPlayer.length != 0 && <WWView>
                            <LineHeading title='Available Bench' />
                            {benchPlayer.map((pl, i) => {
                                return <React.Fragment key={i}>{renderBenchPlayerCard(pl)}</React.Fragment>
                            })}
                        </WWView>}


                    </ScrollView>

                    <WWView style={styles.bottomButtomConatainer}>
                        <WWView style={{ flex: 1 }}>
                            <WWButton
                                type="themed-outline"
                                label="ADD PLAYER"
                                rightIcon={<WWImage source={ImageName.add} height={20} width={20} tintColor={"blue"} />}
                                onPress={() => sheetRef.current?.show()}
                                style={[styles.Bottombutton, { backgroundColor: '#FFFFFF', }]}

                            />
                        </WWView>

                        <WWView style={{ flex: 1 }}>
                            <WWButton
                                type='secondary'
                                label="Submit"
                                rightIcon={<LottieView style={styles.lottieContainer} source={AnimatedFile.WhiteArrow} autoPlay loop />}
                                onPress={handleSubmit}
                                style={styles.Bottombutton}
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
                    <WWRadioGroup
                        options={[
                            { label: 'Yes', value: 'yes' },
                            { label: 'No', value: 'no' },
                        ]}
                        selectedValue={confirmation}
                        onValueChange={(value) => {
                            handleConfirmation(value)
                        }}
                        spacing={40}
                    />


                </WWView>
            </WWModal>

            {/* Error Handling Modal  not used for the momment*/}
            <WWModal isVisible={errorModal} onRequestClose={() => setErrorModal(false)}>

                <ModalHeader
                    title={errorMessage}
                    // showCloseButton={true}
                    // centerText={true}
                    onClose={() => setErrorModal(false)}
                />
                <WWView style={{
                    backgroundColor: "white", paddingVertical: hp(3), minHeight: hp(10), borderBottomLeftRadius: 16,
                    borderBottomRightRadius: 16,
                }}>

                    <WWView style={{ flex: 1 }}>
                        <WWButton
                            type="themed-outline"
                            label="Select Player"
                            onPress={() => {
                                setErrorModal(false);
                                sheetRef.current?.show();
                            }}
                            style={{ marginHorizontal: 20, borderColor: "#2B42D4" }}
                        />
                    </WWView>

                </WWView>
            </WWModal>

            {/* Custom Modal */}
            <CustomModal ref={customModalRef} position='middle'>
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
                                closeErrorModal();
                                sheetRef.current?.show();
                            }}
                            style={{ marginHorizontal: 20, borderColor: "#2B42D4", height: hp(6) }}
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
                    <WWRadioGroup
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
                    />


                </WWView>
            </WWModal>
        </PageBackground>
    )
}
