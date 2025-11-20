import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ScreenParamList, Screens } from '../types';
import { CreateLineUp, Rules, Splash, TestScreen, Welcome,  } from '../view/screens';

const Stack = createNativeStackNavigator<ScreenParamList>();

export const StackNavigation = (): React.JSX.Element => {
  return (
    <Stack.Navigator
      initialRouteName={Screens.TestScreen}
      screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name={Screens.Splash} component={Splash} />
      <Stack.Screen name={Screens.Welcome} component={Welcome} />
      <Stack.Screen name={Screens.CreateLineUp} component={CreateLineUp}/>
      <Stack.Screen name={Screens.Rules} component={Rules}/>
      <Stack.Screen name={Screens.TestScreen} component={TestScreen}/>
    </Stack.Navigator>
  );
};
