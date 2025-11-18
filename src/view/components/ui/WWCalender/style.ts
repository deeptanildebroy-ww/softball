// styles.ts
import { StyleSheet } from 'react-native';

const WHITE_SMOKE = '#F8F8F8';
const PURE_BLACK = '#000000';
const PURE_WHITE = '#FFFFFF';
const BORDER_WIDTH = 0.4;

const styles = StyleSheet.create({
    touchView: {
        height: 50,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: BORDER_WIDTH,
        borderColor: WHITE_SMOKE,
    },
    dateText: {
        fontSize: 18,
    },
    dateNameText: {
        fontSize: 13,
        color: PURE_WHITE
    }
});

export default styles;