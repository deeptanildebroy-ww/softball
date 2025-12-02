import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Header, PageBackground } from '../../sections';
import { WWAnimatedView, WWBlankSpace, WWScrollView, WWText, WWView } from '../../components';
import { hp, useStylesheet } from '../../../controller';
import { GamelogStyles } from './Style';
import { ColorName, useColor } from '../../../model';
import { FontSize } from '../../../constants';
import { FontFamily } from '../../../assets/fonts';
import LogCard, { GameLogItem } from '../../sections/LogCard/LogCard';  // import your extracted component
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGameLogEngine } from '../../../hooks/useGameLogEngine';

const gameLogs: GameLogItem[] = [
  {
    id: 1,
    type: 'success',
    log: "Casey Weiss (DP) now plays P; Flex removed (drop to 9).",
    time: "19:50:57"
  },
  {
    id: 2,
    type: 'target',
    log: "Position validation is active — all 9 defensive Position changes must always be filled!",
    time: "19:50:57"
  },
  {
    id: 3,
    type: 'swap',
    log: `Try "DP Takes Field" to create an OP, or "Flex Bats for DP" to drop to 9 players.`,
    time: "19:50:57"
  },
  {
    id: 4,
    type: 'info',
    log: `drop to 9 players.`,
    time: "19:50:57"
  },

];

const Gamelog = () => {
  const styles = useStylesheet(GamelogStyles);
  const color = useColor();
  const insets = useSafeAreaInsets();
  const { gameLogState } = useGameLogEngine();



  return (
    <PageBackground>
      <Header
        title="Game Log"
      />
      <WWView style={styles.container}>
        <WWAnimatedView style={{ flex: 1, paddingHorizontal: 16 }} >
          <WWText color={color?.[ColorName.primaryIndigo100]} size={FontSize.Size.medium_5x} >
            View Game Log
          </WWText>
          <WWBlankSpace height={10} />
          <WWText color={color?.[ColorName.grey4]} size={FontSize.Size.small_4x} family={FontFamily.INTER.REGULAR} >
            Track every change you’ve made
          </WWText>
          <WWScrollView style={[styles.logsContainer, { marginBottom: insets.bottom }]} showIndicator={false}>
            {gameLogState.length != 0 ? <>
              {gameLogState.map((item, index) => (
                <LogCard key={index} item={item} index={index} />
              ))}
            </> : <WWView style={{ justifyContent: "center", alignItems: "center", height: hp(40) }}>
              <WWText color={color?.[ColorName.grey5]} size={FontSize.Size.medium_3x} >
                No logs available
              </WWText>

            </WWView>}
          </WWScrollView>



        </WWAnimatedView>
      </WWView></PageBackground>


  );
};

export default Gamelog;

const styles = StyleSheet.create({});
