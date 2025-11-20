import { StyleSheet, } from 'react-native'
import React from 'react'
import { Header, PageBackground } from '../../sections'
import { useStylesheet } from '../../../controller';
import { RulesStyle } from './Style';
import { WWView } from '../../components';

const Rules = () => {
    const styles = useStylesheet(RulesStyle);
  return (
    <PageBackground>
        <WWView safeArea={{ top: true, bottom: true }} style={styles.container}>

        </WWView>
    </PageBackground>
  )
}

export default Rules

