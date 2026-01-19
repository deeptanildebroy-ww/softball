import { StyleSheet, } from 'react-native'
import React from 'react'
import { Header, PageBackground } from '../../sections'
import { useStylesheet } from '../../../controller';
import { RulesStyle } from './Style';
import { WWFlatList, WWScrollView, WWText, WWView } from '../../components';
import { Ellipes } from '../../../assets/iconsComponents';
import { ColorName, useColor } from '../../../model';
import { ImageName } from '../../../assets';

// const rulesData = [
//   "Flex (Cameron): Fields a position but doesn't bat. Like MLB pitcher with DH.",
//   "DP (Casey): Bats #7 but doesn't field. Like MLB DH.",
//   "Flex bats ONLY by: Substituting for DP. Team drops to 9 players.",
//   `DP/OP Rule: DP can take a field position (becomes DP/SS, etc). The current fielder becomes "OP" and may swap with any fielder.`,
//   "Position Validation: All 9 field positions (P, C, 1B, 2B, 3B, SS, LF, CF, RF) must always be filled by active players.",
// ];

const rulesData = [
  {
    title: "Flex (Cameron):",
    description: "Flex is always listed 10th on the lineup card and starts the game fielding only.  The flex can enter offensively but only into the DP spot in the line-up."
  },
  {
    title: "DP (Casey):",
    description: `Your line-up must start the game with a DP/Flex to use it during the game (cannot add once the game starts), even though you can “drop to 9" (e.g. remove the flex) at any point during the game.`
  },
  {
    title: "Flex bats ONLY by:",
    description: "Once any player leaves the game (out of the lineup), they have used a sub. Only starters can re-enter (one time) after being subbed out. Thus, if flex bats for DP, this counts as a sub for the player in the DP spot, but not the flex, since the flex player never leaves the game."
  },
  {
    title: "DP/OP Rule:",
    description: `The DP spot is initially listed as only hitting, however they can also enter the field and play a position, turning the player they entered into the field for, into the “OP” (Offensive Player), who now just hits. This does not change the Flex/DP relationship, i.e. the flex cannot hit for the OP- still can only just hit for the DP.`
  },
  // {
  //   title: "Position Validation:",
  //   description: "All 9 field positions (P, C, 1B, 2B, 3B, SS, LF, CF, RF) must always be filled by active players."
  // },
];

interface RuleItem {
  title: string;
  description: string;
}

const Rules = () => {
  const styles = useStylesheet(RulesStyle);
  const color = useColor();

  const renderRule = ({ item, index }: { item: RuleItem, index: number }) => (
    <WWView>
      <WWView style={styles.ruleItem}>
        <Ellipes style={styles.bullet} />
        <WWText style={styles.ruleText}>
          {/* <WWText style={styles.boldText}>{item.title}</WWText> */}
          {item.description}

        </WWText>
      </WWView>
      {index < rulesData.length - 1 && <WWView style={styles.separator} />}
    </WWView>
  );

  return (
    <PageBackground>
      <Header
        title={"Rules & Premises"}
        isBack
      />

      <WWView safeArea={{ bottom: true }} style={styles.container}>
        <WWView style={styles.bodycontainer}>
          <WWText style={styles.title}>View General Rules of the Flex/DP Positions</WWText>
          <WWView style={styles.rulesContainer}>
            <WWFlatList
              style={styles.flatlist}
              data={rulesData}
              renderItem={renderRule}
              keyExtractor={(item, index) => index.toString()}
              showsVerticalScrollIndicator={false}
            />
          </WWView>
        </WWView>
      </WWView>

    </PageBackground>

  )
}

export default Rules

