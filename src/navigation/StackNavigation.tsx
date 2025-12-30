import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ScreenParamList, Screens } from '../types';
import { CreateLineUp, Gamelog, Home, Rules, Settings, Splash, TestScreen, Welcome, } from '../view/screens';
import TabNavigation from './TabNavigation';
import CreateGameLines from '../view/screens/CreateGameLines/CreateGameLines';
import LinesUpDragScreen from '../view/screens/LinesUpDragScreen/LinesUpDragScreen';
import { MockUpLinesUpDragScreenStyle } from '../view/screens/MockLineupScreen/Style';
import MockLineUpScreen from '../view/screens/MockLineupScreen/MockLineupScreen';
import MyLineUps from '../view/screens/MyLineUps/MyLineUps';
import VideoTutorialScreen from '../view/screens/VideoTutorials/VideoTutorialScreen';

const Stack = createNativeStackNavigator<ScreenParamList>();

export const StackNavigation = (): React.JSX.Element => {
  return (
    <Stack.Navigator
      initialRouteName={Screens.Splash}
      screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name={Screens.Splash} component={Splash} />
      <Stack.Screen name={Screens.Welcome} component={Welcome} />
      <Stack.Screen name={Screens.CreateLineUp} component={CreateLineUp} />
      <Stack.Screen name={Screens.MyLineUps} component={MyLineUps} />
      <Stack.Screen name={Screens.VideoTutorials} component={VideoTutorialScreen} />
      <Stack.Screen name={Screens.Rules} component={Rules} />
      <Stack.Screen name={Screens.Home} component={Home} />
      <Stack.Screen name={Screens.Settings} component={Settings} />
      <Stack.Screen name={Screens.TabScreen} component={TabNavigation} />
      <Stack.Screen name={Screens.Gamelog} component={Gamelog} />
      <Stack.Screen name={Screens.TestScreen} component={TestScreen} />
      <Stack.Screen name={Screens.CreateGameLinesUp} component={CreateGameLines} />
      <Stack.Screen name={Screens.LinesUpDragScreen} component={LinesUpDragScreen} />
      <Stack.Screen name={Screens.MockUpLinesUpDragScreen} component={MockLineUpScreen} />
    </Stack.Navigator>
  );
};
