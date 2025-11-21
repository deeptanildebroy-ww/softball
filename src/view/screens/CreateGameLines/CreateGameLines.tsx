import { View, Text } from 'react-native'
import React, { useRef } from 'react'
import { hp, useStylesheet } from '../../../controller';
import { CreateGameLinesUpStyles } from './Style';
import { PageBackground } from '../../sections';
import { WWAnimatedView, WWBlankSpace, WWButton, WWImage, WWText, WWView } from '../../components';
import { ColorName, useColor } from '../../../model';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { ScreenParamList } from '../../../types';
import { FontSize } from '../../../constants';
import { FontFamily } from '../../../assets/fonts';
import { AnimatedFile, ImageName } from '../../../assets';
import LottieView from 'lottie-react-native';
import WWActionSheet, { WWActionSheetRef } from '../../components/ui/WWActionSheet';
import BottomSheetHeader from '../../sections/BottomSheetHeader/BottomSheetHeader';

export default function CreateGameLines() {
    const styles = useStylesheet(CreateGameLinesUpStyles);
    const color = useColor();
    const navigation = useNavigation<StackNavigationProp<ScreenParamList>>();
    const sheetRef = useRef<WWActionSheetRef>(null);


    return (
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
                                onPress={() => { }}
                                style={styles.Bottombutton}
                            />
                        </WWView>
                    </WWView>
                </WWAnimatedView>
            </WWView>


            <WWActionSheet ref={sheetRef}>
                <BottomSheetHeader
                    title="Substitutions & line-up changes"
                    onClose={() => sheetRef.current?.hide()}
                />
            </WWActionSheet>
        </PageBackground>
    )
}