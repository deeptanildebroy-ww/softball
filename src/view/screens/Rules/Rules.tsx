import { StyleSheet, } from 'react-native'
import React from 'react'
import { Header, PageBackground } from '../../sections'
import { useStylesheet } from '../../../controller';
import { RulesStyle } from './Style';
import { WWFlatList, WWScrollView, WWText, WWView } from '../../components';
import { Ellipes } from '../../../assets/iconsComponents';

const rulesData = [
  "To use the Flex/DP during a game, you must start the game with both listed (cannot add them once the game starts)",
  "The Flex is always listed 10th on the lineup card, and fields only, UNLESS they bat for the DP, which is the only spot in the batting order in which the flex can hit",
  "Once any player leaves the game (out of the lineup), they have used a sub. Only starters may re-enter one time after being subbed out. Thus, if flex bats for DP, this counts as a sub for the player in the DP position",
  "The DP spot is initially listed as only hitting, however the DP can enter the field and play any position, turning the player they entered into the field for, into the \"OP\" (Offensive Player), who now just hits. The flex cannot hit for the OP, still can only hit for the DP.",
  "If the DP goes into the field for the position that the Flex occupies, that removes the flex and drops the line-up to 9. However this can be reversed if the DP goes back to \"hitting only,\" which then would have counted as a substitution for the player in the Flex position.",
  "xdsfgfdsf",
  "xdsfgfdsf",
  "xdsfgfdsf",
  "xdsfgfdsf",
  "xdsfgfdsf",
  "xdsfgfdsf",
  "xdsfgfdsf",
  "xdsfgfdsf",
  "xdsfgfdsf",
  "xdsfgfdsf",
  "xdsfgfdsf",
  "xdsfgfdsf",
  "xdsfgfdsf",


];

const Rules = () => {
  const styles = useStylesheet(RulesStyle);

  const renderRule = ({ item, index }: { item: string, index: number }) => (
    <WWView>
      <WWView style={styles.ruleItem}>
        <Ellipes style={styles.bullet} />
        <WWText style={styles.ruleText}>{item}</WWText>
      </WWView>
      {index < rulesData.length - 1 && <WWView style={styles.separator} />}
    </WWView>
  );

  return (
    <PageBackground>
      <Header
        title={"Create Line-Up"}
      // isHeaderPickShow
      // onClickFilter={()=>{}}
      />
      <WWView safeArea={{ top: true, bottom: true }} style={styles.container}>
        {/* Header Section  */}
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

