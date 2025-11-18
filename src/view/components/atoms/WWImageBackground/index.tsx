import React, { useMemo, useState } from 'react';
import {
  ImageBackground,
  ImageBackgroundProps,
  ImageSourcePropType,
  StyleProp,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { ImageName } from '../../../../assets';

export interface WWImageBackgroundProps extends ImageBackgroundProps {
  width?: number;
  height?: number;
  onPress?: () => void;
  containerStyle?: StyleProp<ViewStyle>;
  fallbackSource?: ImageSourcePropType;
}

export const WWImageBackground: React.FC<WWImageBackgroundProps> = ({
  width,
  height,
  onPress,
  containerStyle,
  fallbackSource,
  style,
  source,
  resizeMode = 'cover',
  children,
  ...rest
}) => {
  const [hasError, setHasError] = useState(false);

  const defaultFallback = ImageName.NoImageAvaiable;
  const resolvedSource = useMemo(() => {
    return hasError ? fallbackSource ?? defaultFallback : source;
  }, [hasError, fallbackSource, source]);

  const finalStyle = useMemo(() => {
    const computedStyle: ViewStyle = {
      overflow: 'hidden',
    };

    if (width != null) {
      computedStyle.width = width;
    }

    if (height != null) {
      computedStyle.height = height;
    }

    if (width == null && height == null) {
      // When no width/height passed, use full flex
      computedStyle.flex = 1;
    }

    return [computedStyle, containerStyle];
  }, [width, height, containerStyle]);

  const imageStyle = useMemo(() => {
    const computedStyle: ViewStyle = {};

    if (width != null) {
      computedStyle.width = width;
    }

    if (height != null) {
      computedStyle.height = height;
    }

    if (width == null && height == null) {
      computedStyle.flex = 1;
    }

    return [computedStyle, style];
  }, [width, height, style]);

  const backgroundImage = (
    <ImageBackground
      {...rest}
      source={resolvedSource}
      resizeMode={resizeMode}
      style={imageStyle}
      onError={() => setHasError(true)}
    >
      {children}
    </ImageBackground>
  );

  if (onPress) {
    return (
      <TouchableOpacity style={finalStyle} onPress={onPress}>
        {backgroundImage}
      </TouchableOpacity>
    );
  }

  return <View style={finalStyle}>{backgroundImage}</View>;
};


// usage
{/* <WWImageBackground source={{ uri: '...' }}>
  <Text>Hello</Text>
</WWImageBackground> */}