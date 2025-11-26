import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  StatusBar,
} from 'react-native';
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColor } from '../model';
import { wp, hp } from '../controller';
import { Screens } from '../types';
import { FontFamily } from '../assets/fonts';
import HomeIcon from '../assets/iconsComponents/HomeIcon';
import GameLogIcon from '../assets/iconsComponents/GameLogIcon';
import SettingIcon from '../assets/iconsComponents/SettingIcon';
import { Gamelog, Home, Settings } from '../view/screens';

const Bottom = createBottomTabNavigator();

// Custom TabBar component
const CustomTabBar = ({ state, descriptors, navigation }: any) => {
  const Colors = useColor();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.tabBar,
        {
          // backgroundColor: '#FFFFFF', 
          height: hp(8),
          paddingBottom: insets.bottom + hp(3.5)
        },
      ]}>
      {state.routes.map((route: any, index: number) => {
        const { options } = descriptors[route.key];
        const label = options.tabBarLabel || route.name;
        const isFocused = state.index === index;

        const icons: any = {
          [Screens.Home]: isFocused
            ? <HomeIcon stroke={'#DE8FFF'} fill={'#DE8FFF'} />
            : <HomeIcon stroke={'#8B8B8B'} />,
          [Screens.Gamelog]: isFocused
            ? <GameLogIcon stroke={'#DE8FFF'} fill={'#DE8FFF'} />
            : <GameLogIcon stroke={'#8B8B8B'} />,
          [Screens.Settings]: isFocused
            ? <SettingIcon stroke={'#DE8FFF'} fill={'#DE8FFF'} />
            : <SettingIcon stroke={'#8B8B8B'} />,
        };

        const source = icons[route.name];

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            activeOpacity={1}
            style={styles.tabItem}>
            {/* Indicator above the icon */}
            <View style={styles.indicatorContainer}>
              {isFocused && <View style={[styles.indicator, {}]} />}
            </View>
            {/* Icon */}
            {icons[route.name]}
            {/* Label */}
            <Text
              style={[
                styles.label,
                {
                  color: isFocused ? '#DE8FFF' : '#8B8B8B',
                },
              ]}>
              {(label)}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    width: '100%',
    // paddingBottom: 11,
    // borderTopWidth: 1,
    elevation: 0,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    borderTopWidth: 0.3,
    height: 60,
    // elevation:0.1,
    // elevation:2,
    borderTopColor: '#E3E3E3',
  },
  indicatorContainer: {
    height: Platform.OS === 'ios' ? 4 : 4,
    width: 30,
    marginBottom: 1,
  },
  indicator: {
    height: 3,
    borderRadius: 2,
    width: 50,
    alignSelf: 'center',
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    fontFamily: FontFamily.INTER.MEDIUM,
    marginTop: 3,
    bottom: 2,
  },
});

const TabNavigation = () => {
  const Colors = useColor();

  return (
    <>
      <StatusBar
        backgroundColor={'white'}
        barStyle="dark-content"

      />
      <Bottom.Navigator
        tabBar={props => <CustomTabBar {...props} />}
        screenOptions={{
          headerShown: false,
          tabBarHideOnKeyboard: true,
          tabBarShowLabel: true,

        }}>
        <Bottom.Screen name={Screens.Home} component={Home} />
        <Bottom.Screen name={Screens.Gamelog} component={Gamelog} />
        <Bottom.Screen name={Screens.Settings} component={Settings} />
      </Bottom.Navigator>
    </>
  );
};

export default TabNavigation;
