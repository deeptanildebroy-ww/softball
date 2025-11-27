import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Header } from '../../sections';
import { WWAnimatedView, WWBlankSpace, WWScrollView, WWText, WWView } from '../../components';
import { useStylesheet } from '../../../controller';
import { GamelogStyles } from './Style';
import { ColorName, useColor } from '../../../model';
import { FontSize } from '../../../constants';
import { FontFamily } from '../../../assets/fonts';
import LogCard, { GameLogItem } from '../../sections/LogCard/LogCard';  // import your extracted component
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const gameLogs: GameLogItem[] = [
  {
    type: 'tick',
    des: "Casey Weiss (DP) now plays P; Flex removed (drop to 9).",
    time: "19:50:57"
  },
  {
    type: 'exclaimation',
    des: "Position validation is active — all 9 defensive Position changes must always be filled!",
    time: "19:50:57"
  },
  {
    type: 'box_tick',
    des: `Try "DP Takes Field" to create an OP, or "Flex Bats for DP" to drop to 9 players.`,
    time: "19:50:57"
  },
  // {
  //   type: 'goal',
  //   des: "Training simulator loaded! Casey Weiss (DP) bats #7 but does not field. Cameron Carver (Flex) fields but does not bat.",
  //   time: "19:50:57"
  // },
  // {
  //   type: 'exclaimation',
  //   des: "Position validation is active — all 9 defensive Position changes must always be filled!",
  //   time: "19:50:57"
  // },
  // {
  //   type: 'box_tick',
  //   des: `Try "DP Takes Field" to create an OP, or "Flex Bats for DP" to drop to 9 players.`,
  //   time: "19:50:57"
  // },
];

const Gamelog = () => {
  const styles = useStylesheet(GamelogStyles);
  const color = useColor();
  const insets = useSafeAreaInsets();
  return (
    <WWView style={{ flex: 1, backgroundColor: "white" }}>
      <Header
        title="Game Log"
      />
      <WWView style={styles.container}>
        <WWAnimatedView style={{ flex: 1, paddingHorizontal: 16 }} >
          <WWText color={color?.[ColorName.primaryIndigo100]} size={FontSize.Size.extraLarge_1x} >
            View Game Log
          </WWText>
          <WWBlankSpace height={10} />
          <WWText color={color?.[ColorName.grey1]} size={FontSize.Size.small_4x} family={FontFamily.INTER.REGULAR} >
            Track every change you’ve made
          </WWText>
          <WWScrollView style={[styles.logsContainer, { marginBottom: insets.bottom }]} showIndicator={false}>
            {gameLogs.map((item, index) => (
              <LogCard key={index} item={item} index={index} />
            ))}
          </WWScrollView>



        </WWAnimatedView>
      </WWView>
    </WWView>
  );
};

export default Gamelog;

const styles = StyleSheet.create({});
