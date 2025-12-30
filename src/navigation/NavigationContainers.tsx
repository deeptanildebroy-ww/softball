import { NavigationContainer } from '@react-navigation/native';
import React, { useEffect } from 'react';
import {Provider} from 'react-redux';
import { StackNavigation } from './StackNavigation';
import { store } from '../store';
import { WWBlankSpace } from '../view/components';
import { View } from 'react-native';
import { useSoftballMockRulesEngine } from '../contextapi/SoftballMockContext';

export const NavigationContainers = (): React.JSX.Element => {

    const { resetMockGame } = useSoftballMockRulesEngine();
    
    useEffect(() => {
        resetMockGame()
    }, []);

    return (
        <Provider store={store}>
            <NavigationContainer>
                <StackNavigation />
                {/* <View style={{ height: 45 }} /> */}
            </NavigationContainer>
        </Provider>
    );
};
