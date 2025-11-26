/* eslint-disable react-native/no-inline-styles */
import React, { useRef, useState } from 'react';
import { PageBackground } from '../../sections';
import { WWActionSheetRef, WWAnimatedView, WWBlankSpace, WWButton, WWImage, WWText, WWTextInput, WWView } from '../../components';
import { ColorName, useColor } from '../../../model';
import { hp, useStylesheet } from '../../../controller';
import { LineUpStyles } from './Style';
import { FontSize } from '../../../constants';
import { AnimatedFile, ImageName } from '../../../assets';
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

const dropdownItems = [
  { label: "A", value: "item1" },
  { label: "B", value: "item2" },
  { label: "H", value: "item3" },
  { label: "GHH", value: "item4" },
  { label: "Item 5", value: "item5" },
  { label: "Item 6", value: "item6" },

]
const CreateLineUp = () => {
  const styles = useStylesheet(LineUpStyles);
  const color = useColor();
  const behavior = useBehavior();
  const navigation = useNavigation<StackNavigationProp<ScreenParamList>>();
  const [name, setname] = useState('')
  const sheetRef = useRef<WWActionSheetRef>(null);

  const formik = useFormik({
    initialValues: {
      playerName: '',
    },
    validationSchema: Yup.object().shape({
      playerName: Yup.string().required('**Player name is required'),
    }),
    onSubmit(values) {
      console.log(values)
      navigation.navigate(Screens.CreateGameLinesUp)
    }
  });


  return (
    <>
      <PageBackground ballImage={false}>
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
                <WWText color={color?.[ColorName.primaryIndigo100]} size={FontSize.Size.extraLarge_1x} style={{ textAlign: 'center' }}>
                  Create Line-up
                </WWText>
                <WWView style={{ flex: 1, alignItems: 'center', bottom: 25, paddingHorizontal: 10 }}>
                  <StarBackground style={{ top: hp(10) }} />
                  <WWView style={{ width: 144, height: 144, borderRadius: 144, backgroundColor: '#E5F4FF', justifyContent: 'center', alignItems: 'center' }}>
                    <WWImage source={ImageName.helmentImage} style={{ width: 95, height: 80 }} />
                  </WWView>
                  <WWBlankSpace height={20} />
                  <WWText color={color?.[ColorName.grey1]} size={FontSize.Size.small_3x} family={FontFamily.INTER.REGULAR} align="center">
                    You haven’t added any members yet. Click below to add a new players to your Team.
                  </WWText>
                  <WWBlankSpace height={30} />
                  <WWView style={{
                    backgroundColor: '#fff',
                    width: '100%',
                    height: '30%',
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
                      <WWTextInput placeholder='Enter player name'
                        value={formik.values.playerName}
                        onChangeText={formik.handleChange('playerName')}
                        onBlur={formik.handleBlur('playerName')}
                        error={formik.touched.playerName ? formik.errors.playerName : undefined}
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
                        rightIcon={<WWImage source={ImageName.add} height={25} width={30} />}
                        onPress={() => sheetRef.current?.show()}
                      />
                    </WWView>
                  </WWView>
                </WWView>
              </WWAnimatedView>
            </WWView>
            <AddPlayerSheet
              ref={sheetRef}
              dropdownItems={dropdownItems}
              onSubmit={() => { navigation.navigate(Screens.CreateGameLinesUp) }}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </PageBackground>
    </>
  );
};


export default CreateLineUp;
