import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { IconComponent } from '../../../../assets';

const EmptyState = ({
    message = 'No data found',
    iconSize = 80,
    iconColor = '#ccc'
}) => {
    return (
        <View style={styles.container}>
            <IconComponent.AppLogo width={iconSize} height={iconSize} />
            <Text style={styles.message}>{message}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    message: {
        marginTop: 16,
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        fontWeight: '500',
    },
});

export default EmptyState;
