import React from 'react';
import { WWView } from '../../components';
import CardWithIcon from '../../components/hoc/CardWithIcon/SettingsCardComponent';
import { StyleSheet } from 'react-native';

const TooScreen = () => {
    return (
        <WWView style={styles.container}>
            <CardWithIcon text="Game Log History" />
        </WWView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 20,
    },
});

export default TooScreen;
