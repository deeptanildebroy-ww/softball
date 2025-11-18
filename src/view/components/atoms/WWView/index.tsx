import React from 'react';
import { StyleProp, View, ViewProps, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface WWViewProps extends ViewProps {
  safeArea?: {
    top?: boolean;
    bottom?: boolean;
  };
  horizontalPaddings?: boolean;
  flex?: number;
  border?: boolean;
  horizontal?: boolean;
  themedBackground?: boolean;
  pressable?: boolean;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export const WWView: React.FC<WWViewProps> = ({
  safeArea,
  horizontalPaddings = false,
  flex,
  border = false,
  horizontal = false,
  themedBackground = false,
  pressable = false,
  children,
  style,
  ...props
}) => {
  const { top, bottom } = useSafeAreaInsets();

  const paddingTop = safeArea?.top ? top : undefined;
  const paddingBottom = safeArea?.bottom ? bottom : undefined;

  return (
    <View
      style={[
        {
          paddingHorizontal: horizontalPaddings ? 16 : undefined,
          paddingTop,
          paddingBottom,
          flex,
          borderWidth: border ? 1 : undefined,
          borderColor: border ? '#ddd' : undefined,
          flexDirection: horizontal ? 'row' : 'column',
          // backgroundColor: themedBackground ? theme.background : undefined,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
};


// usage
{/* <WWView safeArea={{ top: true, bottom: true }} flex horizontalPaddings>
  <Text>Safe from top and bottom</Text>
</WWView>

<WWView safeArea={{ top: true }} flex>
  <Text>Only safe top</Text>
</WWView>

<WWView>
  <Text>No safe area applied</Text>
</WWView> */}