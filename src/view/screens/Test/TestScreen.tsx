import { View, Text } from 'react-native'
import React from 'react'
import GradientCard from '../../sections/Card/GradientCard'

const TestScreen = () => {
  return (
    <View style={{ flex: 1,justifyContent:"center",padding:20,backgroundColor:"white"}}>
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
      <GradientCard
      number={10}
      title="Casey Weiss"
      playingPosition="Playing: DP"
      originalPosition="Original: DP"

      showNumber={false}
      variant="grey"
      showKebabIcon={true}
      showButton={false}
      buttonVariant={'white'}
      // onKebabPress={() => {}}
      // buttonColor='red'
      // buttonText='Blue kfjsdkflsdfjlkfjdskfds '
      // onMenuPress={() => {}}
      />
    </View>
  )
}

export default TestScreen