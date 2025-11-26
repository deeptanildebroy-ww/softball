import { View, Text, FlatList } from 'react-native'
import React, { useRef, useState } from 'react'
import { hp, useStylesheet } from '../../../controller';
import { CreateGameLinesUpStyles } from './Style';
import { Header, ModalHeader, PageBackground } from '../../sections';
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
import { dropdownItems } from '../LineUp/LineUp';


const PLAYERS = [
    {
        id: '1',
        title: 'Casey Weiss',
        playingPosition: 'DP',
        originalPosition: 'DP',
        number: 7,
        variant: 'white' as const,
    },
    {
        id: '2',
        title: 'Sarah Johnson',
        playingPosition: 'OF',
        originalPosition: 'OF',
        number: 12,
        variant: 'white' as const,
    },
    {
        id: '3',
        title: 'Mike Thompson',
        playingPosition: 'P',
        originalPosition: 'P',
        number: 23,
        variant: 'white' as const,
    },
    {
        id: '4',
        title: 'Emma Davis',
        playingPosition: 'C',
        originalPosition: 'C',
        number: 5,
        variant: 'white' as const,
    },
    {
        id: '5',
        title: 'Ryan Martinez',
        playingPosition: '1B',
        originalPosition: '1B',
        number: 18,
        variant: 'grey' as const,
    },
    {
        id: '6',
        title: 'Jessica Lee',
        playingPosition: '2B',
        originalPosition: '2B',
        number: 9,
        variant: 'blue' as const,
    },
    {
        id: '7',
        title: 'Chris Anderson',
        playingPosition: '3B',
        originalPosition: '3B',
        number: 14,
        variant: 'white' as const,
    },
    {
        id: '8',
        title: 'Lisa Brown',
        playingPosition: 'SS',
        originalPosition: 'SS',
        number: 3,
        variant: 'white' as const,
    },
];



export default function CreateGameLines() {
    const styles = useStylesheet(CreateGameLinesUpStyles);
    const color = useColor();
    const navigation = useNavigation<StackNavigationProp<ScreenParamList>>();
    const sheetRef = useRef<WWActionSheetRef>(null);
    const [preGamePlateModal, setPreGamePlateModal] = useState(false);
    const [noRFModal, setNoRFModal] = useState(false);
    const { gameState, addPlayer, updatePlayer, deletePlayer } = useSoftballRulesEngine()

    const handleKebabPress = (playerId: string) => {
        console.log('Kebab pressed for player:', playerId);
        // Handle kebab menu actions
    };

    const handleButtonPress = (playerId: string) => {
        console.log('Button pressed for player:', playerId);
        // Handle button actions
    };

    const renderCard = ({ item }: { item: typeof PLAYERS[0] }) => (
        <GradientCard
            item={item}
            title={item.player}
            playingPosition={`Playing: ${item.position}`}
            originalPosition={`Original: ${item.originalPosition}`}
            showNumber={true}
            number={item.battingOrder}
            variant={item.type == "FLEX" ? "orange" : item.type == "DP" ? "blue" : item.type == "BENCH" ? "grey" : "white"}
            showKebabIcon={true}
            onKebabPress={() => handleKebabPress(item.id)}
            showButton={false}
            buttonText="Edit"
            buttonVariant="white"
            onButtonPress={() => handleButtonPress(item.id)}
            onDelete={(id) => {
                console.log(id);
                
                deletePlayer(id)}}
            onEdit={() => {}}
        />
    );


    console.log(gameState, "======");


    return (
        <>
            <WWView style={{ flex: 1, backgroundColor: "white" }}>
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

                        <FlatList
                            data={gameState.lineup}
                            renderItem={renderCard}
                            keyExtractor={(item) => item.id}
                            showsVerticalScrollIndicator={false}
                        />


                        <WWView style={styles.bottomButtomConatainer}>
                            <WWView style={{ flex: 1 }}>
                                <WWButton
                                    type="themed-outline"
                                    label="ADD PLAYER"
                                    rightIcon={<WWImage source={ImageName.add} height={25} width={30} tintColor={"blue"} />}
                                    onPress={() => sheetRef.current?.show()}
                                    style={styles.Bottombutton}

                                />
                            </WWView>

                            <WWView style={{ flex: 1 }}>
                                <WWButton
                                    type='secondary'
                                    label="Submit"
                                    rightIcon={<LottieView style={styles.lottieContainer} source={AnimatedFile.WhiteArrow} autoPlay loop />}
                                    onPress={() => navigation.navigate(Screens.TabScreen)}
                                    style={styles.Bottombutton}
                                />
                            </WWView>
                        </WWView>
                    </WWAnimatedView>
                </WWView>

                <AddPlayerSheet
                    ref={sheetRef}
                    dropdownItems={dropdownItems}
                    onSubmit={(playerData) => { addPlayer(playerData) }}
                />
            </WWView>

            <WWModal isVisible={preGamePlateModal} onRequestClose={() => setPreGamePlateModal(false)} >
                <ModalHeader
                    title="This will make your lineup official for the pre-game home plate meeting Would you like to proceed?"
                    // showCloseButton={false}
                    onClose={() => setPreGamePlateModal(false)}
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
                        selectedValue={"yes"}
                        onValueChange={() => { }}
                        spacing={40}
                    />


                </WWView>
            </WWModal>

            <WWModal isVisible={noRFModal} onRequestClose={() => setNoRFModal(false)}>

                <ModalHeader
                    title="No RF is chosen"
                    // showCloseButton={true}
                    // centerText={true}
                    onClose={() => setNoRFModal(false)}
                />
                <WWView style={{
                    backgroundColor: "white", paddingVertical: hp(3), minHeight: hp(10), borderBottomLeftRadius: 16,
                    borderBottomRightRadius: 16,
                }}>

                    <WWView style={{ flex: 1 }}>
                        <WWButton
                            type="themed-outline"
                            label="Select Player"
                            onPress={() => { }}
                            style={{ width: "40%", margin: "auto", borderColor: "#2B42D4" }}
                        />
                    </WWView>

                </WWView>
            </WWModal>



        </>

    )
}
