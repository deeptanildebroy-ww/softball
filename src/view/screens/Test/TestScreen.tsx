import { View, Text, Alert } from 'react-native'
import React, { useRef, useState } from 'react'
import GradientCard from '../../sections/Card/GradientCard'
import { BlueInfoCard, LineHeading, ToolTipButton } from '../../sections'
import SubstitutionModal, { SubstitutionModalRef } from '../../sections/SubstitutionModal/SubstitutionModal'
import { WWBlankSpace, WWModal, WWView } from '../../components'
import CustomModal, { CustomModalRef } from '../../sections/CustomModal/CustomModal'
import ModalHeader from '../../sections/ModalHeader/ModalHeader'

const TestScreen = () => {
  const subModalRef = useRef<SubstitutionModalRef>(null)
  const customModalRef = useRef<CustomModalRef>(null)
  const [preGamePlateModal, setPreGamePlateModal] = useState(false);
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
        position="top"
      // onOpen={() => { Alert.alert("Blue Mango") }}
      // onClose={() => { customModalRef?.current?.close() }}
      >

        <WWView>

          
        <Text>Jooo</Text>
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
        onPress={() => { setPreGamePlateModal(true) }}
      />



      <WWModal isVisible={preGamePlateModal} onRequestClose={() => setPreGamePlateModal(false)} >
        <ModalHeader
          title="This will make your lineup official for the pre-game home plate meeting Would you like to proceed?"
          onClose={() => setPreGamePlateModal(false)}
        />

        <WWView style={{
          flex:1,
          backgroundColor:'white',
          padding:20,
        }}>
          <Text>Hiii</Text>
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

        </WWView>
      </WWModal>
    </View>
  )
}

export default TestScreen