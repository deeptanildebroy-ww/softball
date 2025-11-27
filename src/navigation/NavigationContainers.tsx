import { NavigationContainer } from '@react-navigation/native';
import React from 'react';
import {Provider} from 'react-redux';
import { StackNavigation } from './StackNavigation';
import { store } from '../store';
import { WWBlankSpace } from '../view/components';
import { View } from 'react-native';

export const NavigationContainers = (): React.JSX.Element => {
    return (
        <Provider store={store}>
            <NavigationContainer>
                <StackNavigation />
                {/* <View style={{ height: 45 }} /> */}
            </NavigationContainer>
        </Provider>
    );
};
