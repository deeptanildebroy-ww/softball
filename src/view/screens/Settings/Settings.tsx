import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { Header, PageBackground } from '../../sections'
import { WWAnimatedView, WWView } from '../../components'
import { SettingsStyles } from './Style'
import { useStylesheet } from '../../../controller'
// import { Header, PageBackground } from '../../sections'

const Settings = () => {
  const styles = useStylesheet(SettingsStyles);
  return (
    <PageBackground>
      <Header
        title={"Settings"}
      // isHeaderPickShow
      />
      <WWView safeArea={{ top: true, bottom: true }} style={styles.container}>
        <WWAnimatedView style={{ flex: 1, paddingHorizontal: 16 }} >
          <WWView>
            <Text>Settings</Text>
          </WWView>
        </WWAnimatedView>
      </WWView>
    </PageBackground>
  )
}

export default Settings

const styles = StyleSheet.create({})
