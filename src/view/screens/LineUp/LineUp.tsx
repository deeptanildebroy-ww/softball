/* eslint-disable react-native/no-inline-styles */
import React, { useRef, useState } from 'react';
import { PageBackground } from '../../sections';
import { WWActionSheetRef, WWAnimatedView, WWBlankSpace, WWButton, WWImage, WWPressable, WWText, WWTextInput, WWView } from '../../components';
import { ColorName, useColor } from '../../../model';
import { hp, useStylesheet } from '../../../controller';
import { LineUpStyles } from './Style';
import { FontSize } from '../../../constants';
import { AnimatedFile, IconComponent, ImageName } from '../../../assets';
import { StarBackground } from '../../../assets/iconsComponents';
import { FontFamily } from '../../../assets/fonts';
import LottieView from 'lottie-react-native';
import { ScreenParamList, Screens } from '../../../types';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { useFormik } from 'formik';
import * as Yup from 'yup';
import AddPlayerSheet from '../AddPlayerSheet/AddPlayerSheet';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useBehavior } from '../../../hooks';
import { useKeyboardVisible } from '../../../utils/useKeyboardVisible';
import { useSoftballRulesEngine } from '../../../contextapi/SoftballContext';


const CreateLineUp = () => {
  const styles = useStylesheet(LineUpStyles);
  const color = useColor();
  const behavior = useBehavior();
  const isKeyboardVisible = useKeyboardVisible();
  const navigation = useNavigation<StackNavigationProp<ScreenParamList>>();
  const sheetRef = useRef<WWActionSheetRef>(null);
  const { gameState, addPlayer, getAvailablePositions } = useSoftballRulesEngine()

  const [players, setPlayers] = useState<{ playerName: string; fieldingPosition: string }[]>([]);



  const formik = useFormik({
    initialValues: {
      lineupName: '',
    },
    validationSchema: Yup.object().shape({
      lineupName: Yup.string().required('Line-up name is required'),
    }),
    onSubmit(values) {
      console.log(values)
      navigation.navigate(Screens.CreateGameLinesUp)
    }
  });
  const isAddPlayerEnabled = formik.values.lineupName.trim().length > 0;


  const handleSubmit = (data) => {
    addPlayer(data, formik.values.lineupName)
    navigation.replace(Screens.CreateGameLinesUp)
  }
  return (
    <>
      <PageBackground ballImage={false} source={ImageName.WelcomeScreenBG} statusBarStyle="dark-content">
        <KeyboardAvoidingView style={{ flex: 1 }}
          behavior={behavior}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
        >
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, }}
            keyboardShouldPersistTaps="handled"
          >
            <WWView safeArea={{ top: true, bottom: true }} style={styles.container}>
              <WWAnimatedView style={{ flex: 1, paddingHorizontal: 16 }} >
                <WWBlankSpace height={hp(5)} />

                <WWView style={{ flexDirection: "row", alignItems: "center", justifyContent: 'center' }}>
                  <WWPressable
                    onPress={() => navigation.navigate(Screens.Welcome)}
                    style={{
                      backgroundColor: color?.[ColorName.primaryIndigo100],
                      borderRadius: 100,
                      alignSelf: "center",
                      justifyContent: "center",
                      alignItems: "center",
                      height: 42,
                      width: 42
                    }}
                  >
                    <IconComponent.BackIcon />
                  </WWPressable>
                  <WWText color={color?.[ColorName.primaryIndigo100]} size={FontSize.Size.extraLarge_1x} style={{ flex: 1, textAlign: 'center' }}>
                    Create Line-up
                  </WWText>
                </WWView>

                <WWView style={{ flex: 1, alignItems: 'center', bottom: 25, paddingHorizontal: 10 }}>
                  <StarBackground style={{ top: hp(10) }} />
                  <WWView style={{ width: 144, height: 144, borderRadius: 144, backgroundColor: '#E5F4FF', justifyContent: 'center', alignItems: 'center' }}>
                    <WWImage source={ImageName.helmentImage} style={{ width: 95, height: 80 }} />
                  </WWView>
                  <WWBlankSpace height={20} />
                  <WWText color={color?.[ColorName.grey4]} size={FontSize.Size.small_3x} family={FontFamily.INTER.REGULAR} align="center">
                    You haven’t added any members yet. Click below to add a new players to your Team.
                  </WWText>
                  <WWBlankSpace height={30} />
                  <WWView style={{
                    backgroundColor: '#fff',
                    width: '100%',
                    height: isKeyboardVisible ? '37%' : '27%',
                    // height: '40%',
                    borderRadius: 25,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 8 },
                    shadowOpacity: 0.09,
                    shadowRadius: 20,
                    elevation: 9,
                  }}>
                    <WWView style={{ paddingHorizontal: 18 }}>
                      <WWText color={color?.[ColorName.grey2]} size={FontSize.Size.small_4x} style={{ fontFamily: FontFamily.INTER.MEDIUM, marginTop: 18 }}>
                        Line-up Name
                      </WWText>
                      <WWTextInput placeholder='Enter lineup name'
                        value={formik.values.lineupName}
                        onChangeText={formik.handleChange('lineupName')}
                        onBlur={formik.handleBlur('lineupName')}
                        error={formik.touched.lineupName ? formik.errors.lineupName : undefined}
                      />
                      {/* <WWBlankSpace height={5} />
                      <WWButton
                        type='outline'
                        label="SAVE LINE UP"
                        rightIcon={<LottieView style={styles.lottieContainer} source={AnimatedFile.BlueArrow} autoPlay loop />}
                        // onPress={()=>{}}
                        onPress={() => formik.handleSubmit()}
                      /> */}
                      <WWBlankSpace height={10} />
                      <WWButton
                        type='secondary'
                        label="ADD PLAYER"
                        rightIcon={<WWImage source={ImageName.add} height={20} width={20} />}
                        onPress={() => sheetRef.current?.show()}
                        disabled={!isAddPlayerEnabled}
                        style={{ opacity: isAddPlayerEnabled ? 1 : 0.5, borderWidth: isAddPlayerEnabled ? 1 : 0, height: 50 }}
                      />
                    </WWView>
                  </WWView>
                </WWView>
              </WWAnimatedView>
            </WWView>

            <AddPlayerSheet
              ref={sheetRef}
              dropdownItems={getAvailablePositions()}
              onSubmit={(playerData) => {
                handleSubmit(playerData);
              }}
            />


          </ScrollView>
        </KeyboardAvoidingView>
      </PageBackground>
    </>
  );
};


export default CreateLineUp;
