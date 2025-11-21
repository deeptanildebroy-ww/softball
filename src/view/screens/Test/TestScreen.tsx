import { View, Text, Alert } from 'react-native'
import React, { useRef } from 'react'
import GradientCard from '../../sections/Card/GradientCard'
import { BlueInfoCard, LineHeading, ToolTipButton } from '../../sections'
import SubstitutionModal, { SubstitutionModalRef } from '../../sections/SubstitutionModal/SubstitutionModal'
import { WWBlankSpace } from '../../components'

const TestScreen = () => {
  const subModalRef = useRef<SubstitutionModalRef>(null)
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

      <BlueInfoCard
        bulletPoints={["Bullet Point 1", "Bullet Point 2", "Bullet Point 3"]}
        heading='lkfjsdelfklfsdlskksdfsdfjsdflkjsdfsdjfsdklfjd '
      />

      <WWBlankSpace height={20} />
      <ToolTipButton
        label="Blue"
        type="blue"
        onPress={() => { Alert.alert("Blue Mango")}}
      />
      <WWBlankSpace height={20} />
      <ToolTipButton
        label="Blue"
        type="grey"
        onPress={() => { Alert.alert("Blue Mango")}}
      />

    </View>
  )
}

export default TestScreen