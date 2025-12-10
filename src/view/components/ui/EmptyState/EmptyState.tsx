import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { appIcon } from '../../../../assets/images/index';

const EmptyState = ({
    message = 'No data found',
    iconSize = 80,
    iconColor = '#ccc'
}) => {
    return (
        <View style={styles.container}>
            <Image
                source={appIcon}
                style={{ width: iconSize, height: iconSize }}
                resizeMode="contain"
            />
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
