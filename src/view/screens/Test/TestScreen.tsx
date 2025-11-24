import { View, Text, Alert, FlatList } from 'react-native'
import React, { useRef, useState } from 'react'
import GradientCard from '../../sections/Card/GradientCard'
import { BlueInfoCard, LineHeading, ToolTipButton } from '../../sections'
import SubstitutionModal, { SubstitutionModalRef } from '../../sections/SubstitutionModal/SubstitutionModal'
import { WWBlankSpace, WWButton, WWModal, WWText, WWView } from '../../components'
import CustomModal, { CustomModalRef } from '../../sections/CustomModal/CustomModal'
import ModalHeader from '../../sections/ModalHeader/ModalHeader'
import WWRadioGroup from '../../components/ui/WWRadioGroup/WWRadioGroup'
import { FontSize } from '../../../constants'
import LottieView from 'lottie-react-native'
import { AnimatedFile } from '../../../assets'
import WWActionSheetProvider from '../../components/ui/WWActionSheet/WWActionSheetProvider'
import WWActionSheet, { WWActionSheetRef } from '../../components/ui/WWActionSheet';

const TestScreen = () => {
  const [openEdit, setOpenEdit] = useState(false)
  const subModalRef = useRef<SubstitutionModalRef>(null)
  const customModalRef = useRef<CustomModalRef>(null)
  const actionSheetRef = useRef<WWActionSheetRef>(null);
  const [activeButton, setActiveButton] = useState<string | null>(null);

  const startingPlayers = Array(9).fill({ type: 'starting' });
  const flexPlayers = Array(3).fill({ type: 'flex' });
  const benchPlayers = Array(3).fill({ type: 'bench' });

  // const listData = [
  //   { type: 'heading', title: 'Current Lineup' },
  //   ...startingPlayers.map((_, i) => ({
  //     type: 'player',
  //     position: i + 1,
  //     variant: i + 1 === 7 ? 'blue' : i + 1 === 10 ? 'orange' : 'white'
  //   })),

  //   { type: 'heading', title: 'Flex Players' },
  //   ...flexPlayers.map((_, i) => ({
  //     type: 'player',
  //     position: 10 + i,
  //     variant: 'white'
  //   })),

  //   { type: 'heading', title: 'Available Bench' },
  //   ...benchPlayers.map((_) => ({
  //     type: 'bench'
  //   })),
  // ];

  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 20, backgroundColor: "white" }}>
      <Text onPress={() => subModalRef?.current?.open({ mode: "substitution" })}>TestScreen</Text>

      {/* <GradientCard
        number={10}
        title="Casey Weiss"
        playingPosition="Playing: DP"
        originalPosition="Original: DP"

        showNumber={true}
        variant="blue"
        showKebabIcon={true}
        showButton={true}
        buttonVariant={'orange'}
      // onKebabPress={() => {}}
      // buttonColor='red'
      // buttonText='Blue kfjsdkflsdfjlkfjdskfds '
      // onMenuPress={() => {}}
      /> */}
      {/* <LineHeading title='Hero' subtitle='XXXX'/> */}

      <CustomModal
        ref={customModalRef}
        position="middle"
      // onOpen={() => { Alert.alert("Blue Mango") }}
      // onClose={() => { customModalRef?.current?.close() }}
      >

        <WWView>

          <BlueInfoCard
            bulletPoints={["Bullet Point 1", "Bullet Point 2", "Bullet Point 3"]}
            heading='lkfjsdelfklfsdlskksdfsdfjsdflkjsdfsdjfsdklfjd '
          />
        </WWView>
      </CustomModal>

      <WWBlankSpace height={20} />
      <ToolTipButton
        label="Open Modal"
        type="blue"
        onPress={() => { customModalRef?.current?.open() }}
      />
      <WWBlankSpace height={20} />
      <ToolTipButton
        label="Blue"
        type="grey"
        onPress={() => { actionSheetRef?.current?.show() }}
      // onPress={() => { setOpenEdit(true) }}
      />



      {/* <WWModal isVisible={preGamePlateModal} onRequestClose={() => setPreGamePlateModal(false)} >
        <ModalHeader
          title="This will make your lineup official for the pre-game home plate meeting Would you like to proceed?"
          onClose={() => setPreGamePlateModal(false)}
        />

        <WWView style={{
          flex: 1,
          backgroundColor: 'white',
          padding: 20,
        }}>
          <Text>Hiii</Text> */}
      {/* <WWRadioGroup
                        options={[
                            { label: 'Option 1', value: '1' },
                            { label: 'Option 2', value: '2' },
                            { label: 'Option 3', value: '3' },
                        ]}
                        selectedValue={"1"}
                        onValueChange={() => { }}
                        direction="vertical"
                        spacing={12}
                    /> */}

      {/* </WWView>
      </WWModal> */}






      {/* --------------------------------------------- */}

      <WWActionSheetProvider>
        <WWActionSheet ref={actionSheetRef}>
          <ModalHeader
            title="Substitutions & line-up changes"
            onClose={() => actionSheetRef?.current?.hide()}
          />

          <WWView safeArea={{ bottom: true }} style={{
            padding: 10,
            backgroundColor: "white",
            justifyContent: 'space-between',
            gap: 20
          }}>
            <WWView style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <WWView style={{ gap: 12 }}>
                <ToolTipButton
                  label="FLEX/DP CHANGES"
                  type={activeButton === 'FLEX/DP CHANGES' ? 'blue' : 'grey'}
                  onPress={() => setActiveButton('FLEX/DP CHANGES')}
                />
                <ToolTipButton
                  label="POSITION CHANGES"
                  type={activeButton === 'POSITION CHANGES' ? 'blue' : 'grey'}
                  onPress={() => setActiveButton('POSITION CHANGES')}
                />
                <ToolTipButton
                  label="BENCH SUBSTITUTIONS"
                  type={activeButton === 'BENCH SUBSTITUTIONS' ? 'blue' : 'grey'}
                  onPress={() => setActiveButton('BENCH SUBSTITUTIONS')}
                />
              </WWView>

              {activeButton === 'FLEX/DP CHANGES' && (
                <WWView style={{ flex: 1, gap: 12, }}>
                  <WWButton
                    labelStyle={{ textAlign: 'center' }}
                    label="Flex bats for dp"
                    type="outline"
                  />
                  <WWButton
                    labelStyle={{ textAlign: 'center' }}
                    label={`Re-instate Flex/DP\n(return to 10 players)`}
                    type="secondary"
                  // backgroundColor='#7B7C7F'
                  />
                </WWView>
              )}

              {activeButton === 'POSITION CHANGES' && (
                <WWView style={{ flex: 1, gap: 12 }}>
                  <WWButton
                    labelStyle={{ textAlign: 'center', }}
                    label="CHANGE POSITION"
                    type="outline"
                  />
                  <WWButton
                    labelStyle={{ textAlign: 'center' }}
                    label="DP TAKES FIELD"
                    type="filled"
                  />
                </WWView>
              )}

              {activeButton === 'BENCH SUBSTITUTIONS' && (
                <WWView style={{ flex: 1, gap: 12 }}>
                  <WWButton
                    labelStyle={{ textAlign: 'center' }}
                    label="BENCH SUB"
                    type="outline"
                  />
                  <WWButton
                    labelStyle={{ textAlign: 'center' }}
                    label="RE-ENTRY"
                    type="filled"
                  />
                </WWView>
              )}
            </WWView>

            <WWButton
              label="APPLY"
              type="filled"
              backgroundColor={"#FF8017"}
              rightIcon={<LottieView style={{
                height: 30,
                width: 40
              }} source={AnimatedFile.WhiteArrow} autoPlay loop />}
              onPress={() => { actionSheetRef?.current?.hide() }}
            />
          </WWView>
        </WWActionSheet>
      </WWActionSheetProvider>
      {/* --------------------------------------------- */}


    </View>
  )
}

export default TestScreen