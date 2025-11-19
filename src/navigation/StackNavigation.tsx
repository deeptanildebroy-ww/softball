import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ScreenParamList, Screens } from '../types';
import { Splash, Welcome,  } from '../view/screens';
import CreateLineUp from '../view/screens/LineUp/LineUp';

const Stack = createNativeStackNavigator<ScreenParamList>();

export const StackNavigation = (): React.JSX.Element => {
  return (
    <Stack.Navigator
      initialRouteName={Screens.Splash}
      screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name={Screens.Splash} component={Splash} />
      <Stack.Screen name={Screens.Welcome} component={Welcome} />
      <Stack.Screen name={Screens.CreateLineUp} component={CreateLineUp}/>
    </Stack.Navigator>
  );
};
