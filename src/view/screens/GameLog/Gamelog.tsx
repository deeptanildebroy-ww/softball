import { StyleSheet, Text, View, Image } from 'react-native'
import React from 'react'
import { Header, PageBackground } from '../../sections'
import { WWAnimatedView, WWBlankSpace, WWScrollView, WWText, WWView } from '../../components'
import { useStylesheet } from '../../../controller'
import { GamelogStyles } from './Style'
import { ColorName, useColor } from '../../../model'
import { FontSize } from '../../../constants'
import { FontFamily } from '../../../assets/fonts'
import { box_tick, exclaimation, goal, tick } from '../../../assets/images'




const gameLogs: any = [
  {
    icon: tick,
    des: "Casey Weiss (DP) now plays P; Flex removed (drop to 9).",
    time: "19:50:57"
  },
  {
    icon: exclaimation,
    des: "Position validation is active — all 9 defensive Position changes must always be filled!",
    time: "19:50:57"
  },
  {
    icon: box_tick,
    des: `Try "DP Takes Field" to create an OP, or "Flex Bats for DP" to drop to 9 players.`,
    time: "19:50:57"
  },
  {
    icon: goal,
    des: "Training simulator loaded! Casey Weiss (DP) bats #7 but does not field. Cameron Carver (Flex) fields but does not bat.",
    time: "19:50:57"
  },
  {
    icon: exclaimation,
    des: "Position validation is active — all 9 defensive Position changes must always be filled!",
    time: "19:50:57"
  },
  {
    icon: box_tick,
    des: `Try "DP Takes Field" to create an OP, or "Flex Bats for DP" to drop to 9 players.`,
    time: "19:50:57"
  },
];


const Gamelog = () => {
  const styles = useStylesheet(GamelogStyles);
  const color = useColor();
  return (
    <>
      <Header title="Game Log" />
      <PageBackground ballImage={false}>
        <WWView safeArea={{ top: true, bottom: true }} style={styles.container}>
          <WWAnimatedView style={{ flex: 1, paddingHorizontal: 16 }} >
            <WWText color={color?.[ColorName.primaryIndigo100]} size={FontSize.Size.extraLarge_1x} >
              View Game Log
            </WWText>
            <WWBlankSpace height={10} />
            <WWText color={color?.[ColorName.grey1]} size={FontSize.Size.small_4x} family={FontFamily.INTER.REGULAR} >
              Track every change you’ve made
            </WWText>


            <WWScrollView style={styles.logsContainer} showIndicator={false}>
              {gameLogs.map((item: any, index: number) => (
                <View
                  key={index}
                  style={[styles.logcard, { backgroundColor: index == 0 ? "#4BB85780" : "" }]}
                >
                  {/* ICON */}
                  <View
                    style={styles.imagecontainer}
                  >
                    <Image
                      source={item.icon}
                      style={{ height: 35, width: 35, resizeMode: "contain" }}
                    />
                  </View>
                  <View style={{ flex: 1, paddingHorizontal: 10 }}>
                    <Text
                      style={{ fontSize: 14, color: "#333", fontWeight: "500" }}
                    >
                      {item.des}
                    </Text>
                  </View>


                  <Text style={{ fontSize: 12, color: "#777" }}>{item.time}</Text>
                </View>
              ))}
            </WWScrollView>


          </WWAnimatedView>
        </WWView>
      </PageBackground>
    </>
  )
}


export default Gamelog


const styles = StyleSheet.create({})


