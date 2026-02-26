import React, { useEffect } from 'react';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { ScreenParamList, Screens } from '../../../types';
import { WWImageBackground } from '../../components';
import { ImageName } from '../../../assets';

const Splash = () => {
    const navigation = useNavigation<StackNavigationProp<ScreenParamList>>();


    useEffect(() => {
        const timeout = setTimeout(async () => {
            navigationToScreen(Screens.Welcome);
        }, 2000);

        return () => clearTimeout(timeout); // Clean up on unmount
    }, [navigation]);

    // for navigate
    const navigationToScreen = (screenName: Screens) => {
        navigation.dispatch(
            CommonActions.reset({
                index: 0,
                routes: [
                    { name: screenName }
                ],
            })
        );
    }

    return (
        <WWImageBackground
            source={ImageName.SplashScreen}
        />
    );
};

export default Splash;
