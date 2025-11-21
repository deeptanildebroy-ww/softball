import { View, Text, FlatList } from 'react-native'
import React, { useRef, useState } from 'react'
import { hp, useStylesheet } from '../../../controller';
import { CreateGameLinesUpStyles } from './Style';
import { Header, PageBackground } from '../../sections';
import { WWAnimatedView, WWBlankSpace, WWButton, WWImage, WWModal, WWSingleSelectDropdown, WWText, WWTextInput, WWView } from '../../components';
import { ColorName, useColor } from '../../../model';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { ScreenParamList } from '../../../types';
import { FontSize } from '../../../constants';
import { FontFamily } from '../../../assets/fonts';
import { AnimatedFile, ImageName } from '../../../assets';
import LottieView from 'lottie-react-native';
import WWActionSheet, { WWActionSheetRef } from '../../components/ui/WWActionSheet';
import ModalHeader from '../../sections/BottomSheetHeader/BottomSheetHeader';
import GradientCard from '../../sections/Card/GradientCard';
import WWRadioGroup from '../../components/ui/WWRadioGroup/WWRadioGroup';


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

const dropdownItems = [
    { label: "A", value: "item1" },
    { label: "B", value: "item2" },
    { label: "H", value: "item3" },
    { label: "GHH", value: "item4" },
    { label: "Item 5", value: "item5" },
    { label: "Item 6", value: "item6" },

]

export default function CreateGameLines() {
    const styles = useStylesheet(CreateGameLinesUpStyles);
    const color = useColor();
    const navigation = useNavigation<StackNavigationProp<ScreenParamList>>();
    const sheetRef = useRef<WWActionSheetRef>(null);
    const [preGamePlateModal, setPreGamePlateModal] = useState(false);
    const [noRFModal, setNoRFModal] = useState(false);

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
            title={item.title}
            playingPosition={item.playingPosition}
            originalPosition={item.originalPosition}
            showNumber={true}
            number={item.number}
            variant={item.variant}
            showKebabIcon={true}
            onKebabPress={() => handleKebabPress(item.id)}
            showButton={false}
            buttonText="Edit"
            buttonVariant="white"
            onButtonPress={() => handleButtonPress(item.id)}
        />
    );

    return (
        <>
            <Header title={"Create Line-up"} />
            <PageBackground ballImage={false}>
                <WWView safeArea={{ top: true, bottom: true }} style={styles.container}>
                    <WWAnimatedView style={{ flex: 1, paddingHorizontal: 16 }} >
                        <WWText color={color?.[ColorName.primaryIndigo100]} size={FontSize.Size.large_1x} >
                            Create Your Game Line-Up
                        </WWText>
                        <WWBlankSpace height={hp(1)} />
                        <WWText color={color?.[ColorName.grey1]} size={FontSize.Size.small_2x} family={FontFamily.INTER.REGULAR} >
                            Hold and drag your player’s name to move their spot in the batting order, or to the bench.
                        </WWText>

                        <FlatList
                            data={PLAYERS}
                            renderItem={renderCard}
                            keyExtractor={(item) => item.id}
                            showsVerticalScrollIndicator={false}
                        />


                        <WWView style={styles.bottomButtomConatainer}>
                            <WWView style={{ flex: 1 }}>
                                <WWButton
                                    type="themed-outline"
                                    label="ADD PLAYER"
                                    rightIcon={<WWImage source={ImageName.add} height={30} width={30} tintColor={"blue"} />}
                                    onPress={() => sheetRef.current?.show()}
                                    style={styles.Bottombutton}

                                />
                            </WWView>

                            <WWView style={{ flex: 1 }}>
                                <WWButton
                                    type='secondary'
                                    label="Submit"
                                    rightIcon={<LottieView style={styles.lottieContainer} source={AnimatedFile.WhiteArrow} autoPlay loop />}
                                    onPress={() => setNoRFModal(true)}
                                    style={styles.Bottombutton}
                                />
                            </WWView>
                        </WWView>
                    </WWAnimatedView>
                </WWView>


                <WWActionSheet ref={sheetRef} >
                    <ModalHeader
                        title="Add  Player"
                        showCloseButton={true}
                        onClose={() => sheetRef.current?.hide()}
                    />

                    <WWView style={styles.inputGroup}>
                        <WWView>
                            <WWText>Player Name </WWText>
                            <WWTextInput placeholder='Type Player Name' />
                        </WWView>

                        <WWView>
                            <WWText>Fielding Position </WWText>
                            <WWBlankSpace height={hp(0.7)} />
                            <WWSingleSelectDropdown placeholder='Select Fielding Position' items={dropdownItems}
                                containerStyle={{ borderColor: "#DFE2F3", height: 50 }} />
                        </WWView>
                    </WWView>
                </WWActionSheet>
            </PageBackground>

            <WWModal isVisible={preGamePlateModal} onRequestClose={() => setPreGamePlateModal(false)} >
                <ModalHeader
                    title="This will make your lineup official for the pre-game home plate meeting Would you like to proceed?"
                    showCloseButton={false}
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
                    showCloseButton={false}
                    centerText={true}
                    onClose={() => setPreGamePlateModal(false)}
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