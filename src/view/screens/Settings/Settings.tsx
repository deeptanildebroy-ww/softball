import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { Header, PageBackground } from '../../sections'
import { WWAnimatedView, WWBlankSpace, WWFlatList, WWText, WWView } from '../../components'
import { SettingsStyles } from './Style'
import { hp, useStylesheet } from '../../../controller'
import { ColorName, useColor } from '../../../model'
import { FontSize } from '../../../constants'
import CardWithIcon from '../../sections/CardWithIcon/SettingsCardComponent'
import { useNavigation } from '@react-navigation/native'
import { ScreenParamList, Screens } from '../../../types'
import { StackNavigationProp } from '@react-navigation/stack'

const settingsData = [
  { id: '1', text: 'Game Log History', screen: Screens.Gamelog },
  { id: '2', text: 'Rules & Premise of Flex/DP', screen: Screens.Rules },
  {
    id: '3',
    text: 'View Strategy Videos',
    // screen: 'SettingsScreen' 
    screen: Screens.TestScreen  // This is for testing purpose
  },
];

const Settings = () => {
  const styles = useStylesheet(SettingsStyles);
  const color = useColor();
  const navigation = useNavigation<StackNavigationProp<ScreenParamList>>();
  const renderItem = ({ item }: { item: { text: string, screen: Screens } }) => (
    <CardWithIcon
      text={item.text}
      onPress={() => navigation.navigate(item.screen)}
    />
  );

  return (
    <WWView style={{ flex: 1, backgroundColor: color?.[ColorName.white] }}>
      <Header
        title={"Settings"}
      />
      {/* <PageBackground> */}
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
      {/* </PageBackground> */}
    </WWView>

  )
}

export default Settings

const styles = StyleSheet.create({})
