import { FlatList, StyleSheet, Text, View } from 'react-native'
import React, { useState } from 'react'
import { useStylesheet } from '../../../controller'
import { WWModal, WWView } from '../../components'
import { GradientCard, Header, LineHeading, ModalHeader, PageBackground } from '../../sections'
import { ScrollView } from 'react-native-gesture-handler'
import WWEditButton from '../../components/ui/WWEditButton'

const Home = () => {
  // const styles = useStylesheet()
  const cardVariant = (index: number) => {
    if (index + 1 === 7) {
      return 'blue'
    }
    if (index + 1 === 10) {
      return 'orange'
    }
    else {
      return 'white'
    }
  }

  const [openFilter, setOpenFilter] = useState(false)

  return (
    <WWView style={{ flex: 1, backgroundColor: "white" }}>
      <Header

        isHeaderPickShow
        onClickFilter={() => { }}
      />

      <WWView
        style={{ flex: 1 }}
      >
        <WWModal isVisible={openFilter} onRequestClose={() => setOpenFilter(false)}>
          <ModalHeader
            title="This will make your lineup official for the pre-game home plate meeting Would you like to proceed?"
            onClose={() => setOpenFilter(false)}
          />
        </WWModal>
        <WWView style={{ paddingHorizontal: 10, backgroundColor: "", position: "relative", }}>


          <LineHeading title='Current Lineup' subtitle='Batting Order (1-9)' />
          <WWView style={{ position: "absolute", bottom: "15%", right: "5%", zIndex: 1 }}>

            <WWEditButton onPress={() => { }} />
          </WWView>
          <FlatList
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingBottom: 200
            }}
            data={Array(10).fill(1)}
            renderItem={({ item, index }) =>
              <>
                {index + 1 === 10 && <LineHeading title='Flex Players' />}
                <GradientCard
                  variant={cardVariant(index)}
                  showKebabIcon={true}
                  showNumber={true}
                  number={index + 1}

                />
              </>
            }

          />

        </WWView>
      </WWView>
    </WWView>
  )
}

export default Home

const styles = StyleSheet.create({})
