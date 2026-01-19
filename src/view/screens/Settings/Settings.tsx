import { StyleSheet, Text, View } from 'react-native'
import React, { useState } from 'react'
import { Header, ModalHeader, PageBackground } from '../../sections'
import { WWAnimatedView, WWBlankSpace, WWButton, WWFlatList, WWModal, WWText, WWView } from '../../components'
import { SettingsStyles } from './Style'
import { hp, useStylesheet, wp } from '../../../controller'
import { ColorName, useColor } from '../../../model'
import { FontSize } from '../../../constants'
import CardWithIcon from '../../sections/CardWithIcon/SettingsCardComponent'
import { useNavigation } from '@react-navigation/native'
import { ScreenParamList, Screens } from '../../../types'
import { StackNavigationProp } from '@react-navigation/stack'
import { useSoftballRulesEngine } from '../../../contextapi/SoftballContext'
import LottieView from 'lottie-react-native'
import { AnimatedFile } from '../../../assets'
import { useGameLogEngine } from '../../../contextapi/GameLogContext'

const settingsData = [
  { id: '1', text: 'Game Log History', screen: Screens.Gamelog },
  { id: '2', text: 'Rules & Premises of Flex/DP', screen: Screens.Rules },
  {
    id: '3',
    text: 'View Strategy Videos',
    screen: Screens.VideoTutorials,
    // screen: Screens.TestScreen  // This is for testing purpose
  },
  {
    id: '4',
    text: 'End Simulation',
    screen: ''
  },
];

const Settings = () => {
  const styles = useStylesheet(SettingsStyles);
  const color = useColor();
  const navigation = useNavigation<StackNavigationProp<ScreenParamList>>();
  const { resetGame } = useSoftballRulesEngine();
  const { resetGameLog } = useGameLogEngine();
  const [ConfirmationModal, setConfirmationModal] = useState(false);
  const renderItem = ({ item }: { item: { text: string, screen: Screens } }) => (
    <CardWithIcon
      text={item.text}
      onPress={() => {
        if (item.id != 4) {
          item.screen && navigation.navigate(item.screen);
        } else {
          setConfirmationModal(true)
        }
      }}
    />
  );

  return (
    <PageBackground>
      <Header
        title={"Settings"}
        isBack={true}
      />
      <WWView safeArea={{ bottom: true }} style={styles.container}>
        <WWAnimatedView style={{ flex: 1, paddingHorizontal: 18 }} >
          <WWFlatList
            data={settingsData}
            renderItem={renderItem}
            keyExtractor={item => item.id}
            showsVerticalScrollIndicator={false}
          />
        </WWAnimatedView>
      </WWView>

      <WWModal isVisible={ConfirmationModal} onRequestClose={() => setConfirmationModal(false)} >
        <ModalHeader
          title="Do you want to end the simulation?"
          onClose={() => setConfirmationModal(false)}
        />

        <WWView style={{
          backgroundColor: "white", paddingVertical: hp(2), paddingHorizontal: 16, borderBottomLeftRadius: 16,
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
                type='outline'
                rightIcon={<LottieView style={{
                  height: 30,
                  width: 40
                }} source={AnimatedFile.BlueArrow} autoPlay loop />}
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
                backgroundColor="#F5523C"
                type='filled'
                rightIcon={<LottieView style={{
                  height: 30,
                  width: 40
                }} source={AnimatedFile.WhiteArrow} autoPlay loop />}
                onPress={() => {
                  setConfirmationModal(false)
                  // resetGame();
                  // resetGameLog();
                  setTimeout(() => {
                    navigation.replace(Screens.Welcome)
                  }, 400)
                }}
                style={{ height: 50 }}
              />
            </WWView>
          </WWView>

        </WWView>
      </WWModal>

    </PageBackground>




  )
}

export default Settings

const styles = StyleSheet.create({})
