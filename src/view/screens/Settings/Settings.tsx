import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { Header, PageBackground } from '../../sections'
import { WWAnimatedView, WWBlankSpace, WWFlatList, WWText, WWView } from '../../components'
import { SettingsStyles } from './Style'
import { hp, useStylesheet } from '../../../controller'
import { ColorName, useColor } from '../../../model'
import { FontSize } from '../../../constants'
import CardWithIcon from '../../sections/CardWithIcon/SettingsCardComponent'

const settingsData = [
  { id: '1', text: 'Game Log History' },
  { id: '2', text: 'Rules' },
  { id: '3', text: 'Account' },
  { id: '4', text: 'Logout' },
];

const Settings = () => {
  const styles = useStylesheet(SettingsStyles);
  const color = useColor();

  const renderItem = ({ item }: { item: { text: string } }) => (
    <CardWithIcon text={item.text} />
  );

  return (
    <PageBackground>
      <Header
        title={"Settings"}
      // isHeaderPickShow
      />
      <WWView safeArea={{ top: true, bottom: true }} style={styles.container}>
        <WWAnimatedView style={{ flex: 1, paddingHorizontal: 18 }} >
          {/* <WWBlankSpace height={hp(5)} /> */}
          <WWFlatList
            data={settingsData}
            renderItem={renderItem}
            keyExtractor={item => item.id}
            showsVerticalScrollIndicator={false}
          />
        </WWAnimatedView>
      </WWView>
    </PageBackground>
  )
}

export default Settings

const styles = StyleSheet.create({})
