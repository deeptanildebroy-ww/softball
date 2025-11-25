import { StyleSheet, } from 'react-native'
import React from 'react'
import { Header, PageBackground } from '../../sections'
import { useStylesheet } from '../../../controller';
import { RulesStyle } from './Style';
import { WWFlatList, WWScrollView, WWText, WWView } from '../../components';
import { Ellipes } from '../../../assets/iconsComponents';
import { ColorName, useColor } from '../../../model';

const rulesData = [
  "Flex (Cameron): Fields a position but doesn't bat. Like MLB pitcher with DH.",
  "DP (Casey): Bats #7 but doesn't field. Like MLB DH.",
  "Flex bats ONLY by: Substituting for DP. Team drops to 9 players.",
  `DP/OP Rule: DP can take a field position (becomes DP/SS, etc). The current fielder becomes "OP" and may swap with any fielder.`,
  "Position Validation: All 9 field positions (P, C, 1B, 2B, 3B, SS, LF, CF, RF) must always be filled by active players.",




];

const Rules = () => {
  const styles = useStylesheet(RulesStyle);
  const color = useColor();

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
    <WWView style={{ flex: 1, backgroundColor: color?.[ColorName.white] }}>
      <Header
        title={"Rules & Premise"}
        isBack
      />
      {/* <PageBackground> */}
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
      {/* </PageBackground> */}
    </WWView>
  )
}

export default Rules

