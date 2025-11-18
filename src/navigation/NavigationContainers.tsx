import { NavigationContainer } from '@react-navigation/native';
import React from 'react';
import {Provider} from 'react-redux';
import { StackNavigation } from './StackNavigation';
import { store } from '../store';

export const NavigationContainers = (): React.JSX.Element => {
    return (
        <Provider store={store}>
            <NavigationContainer>
                <StackNavigation />
            </NavigationContainer>
        </Provider>
    );
};
