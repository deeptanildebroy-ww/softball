import React, { useEffect } from 'react';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { ScreenParamList, Screens } from '../../../types';
import { getData, useAppDispatch } from '../../../store';
import { StorageData } from '../../../constants';
import { setUser } from '../../../store/redux/sliceStore/authSlice';
import { WWImageBackground } from '../../components';
import { ImageName } from '../../../assets';
import { mmkvStorage, StorageController } from '../../../store/mmkv/StorageController';

const Splash = () => {
    const navigation = useNavigation<StackNavigationProp<ScreenParamList>>();
    const dispatch = useAppDispatch();

    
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
