import React, { useMemo, useState } from 'react';
import {
  Image,
  ImageProps,
  StyleProp,
  TouchableOpacity,
  ViewStyle,
  ImageSourcePropType,
} from 'react-native';
import { WWView } from '../WWView';
import { ImageName } from '../../../../assets';

export interface WWImageProps extends Omit<ImageProps, 'source'> {
  width?: number;
  height?: number;
  onPress?: () => void;
  containerStyle?: StyleProp<ViewStyle>;
  fallbackSource?: ImageSourcePropType;
  source: ImageSourcePropType;
}

export const WWImage: React.FC<WWImageProps> = ({
  width = 40,
  height = 40,
  onPress,
  containerStyle,
  fallbackSource,
  style,
  source,
  resizeMode = 'cover',
  ...rest
}) => {
  const [hasError, setHasError] = useState(false);

  const defaultFallback = ImageName.NoImageAvaiable;

  const resolvedSource = useMemo(() => {
    return hasError ? fallbackSource ?? defaultFallback : source;
  }, [hasError, fallbackSource, source]);

  const containerStyles: StyleProp<ViewStyle> = [
    {
      width,
      height,
      justifyContent: 'center',
      alignItems: 'center',
    },
    containerStyle,
  ];

  const image = (
    <Image
      {...rest}
      source={resolvedSource}
      resizeMode={resizeMode}
      style={[{ width, height }, style]}
      onError={() => setHasError(true)}
    />
  );

  if (onPress) {
    return (
      <TouchableOpacity style={containerStyles} onPress={onPress}>
        {image}
      </TouchableOpacity>
    );
  }

  return <WWView style={containerStyles}>{image}</WWView>;
};



// usage
{/* <WWImage source={{ uri: '...' }}/> */ }
