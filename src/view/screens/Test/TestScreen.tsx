import { View, Text } from 'react-native'
import React from 'react'
import GradientCard from '../../sections/Card/GradientCard'
import { LineHeading } from '../../sections'

const TestScreen = () => {
  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 20, backgroundColor: "white" }}>
      <Text>TestScreen</Text>
      <GradientCard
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
      />
      <LineHeading title='Hero' subtitle='XXXX'/>
    </View>
  )
}

export default TestScreen