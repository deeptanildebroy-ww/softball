import React, { ReactNode } from 'react';
import { View, ViewStyle, StyleSheet, ViewProps, DimensionValue } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

type GradientDirection =
  | 'top'
  | 'bottom'
  | 'left'
  | 'right'
  | 'topLeft'
  | 'topRight'
  | 'bottomLeft'
  | 'bottomRight';

interface GradientCoordinates {
  x: number;
  y: number;
}

interface WWLinearGradientProps extends ViewProps {
  colors?: string[];
  direction?: GradientDirection;
  type?: 'linear' | 'radial';
  radialDirection?: 'centerToOutside' | 'outsideToCenter';
  style?: ViewStyle | ViewStyle[];
  children?: ReactNode;
  borderRadius?: number;
  opacity?: number;
  width?: DimensionValue;
  height?: DimensionValue;
  start?: GradientCoordinates;
  end?: GradientCoordinates;
  angle?: number;
  angleCenter?: GradientCoordinates;
  useAngle?: boolean;
}

export const WWLinearGradient: React.FC<WWLinearGradientProps> = ({
  colors = ['#15AE99', '#4FC6B3', '#A6E4DC'],
  direction = 'bottom',
  type = 'linear',
  radialDirection = 'centerToOutside',
  style,
  children,
  borderRadius,
  opacity = 1,
  width,
  height,
  start: customStart,
  end: customEnd,
  angle,
  angleCenter,
  useAngle,
  ...otherProps
}) => {
  // Convert direction to start/end coordinates for react-native-linear-gradient
  const getGradientCoordinates = (dir: GradientDirection) => {
    const coordinates = {
      top: { start: { x: 0.5, y: 1 }, end: { x: 0.5, y: 0 } },
      bottom: { start: { x: 0.5, y: 0 }, end: { x: 0.5, y: 1 } },
      left: { start: { x: 1, y: 0.5 }, end: { x: 0, y: 0.5 } },
      right: { start: { x: 0, y: 0.5 }, end: { x: 1, y: 0.5 } },
      topLeft: { start: { x: 1, y: 1 }, end: { x: 0, y: 0 } },
      topRight: { start: { x: 0, y: 1 }, end: { x: 1, y: 0 } },
      bottomLeft: { start: { x: 1, y: 0 }, end: { x: 0, y: 1 } },
      bottomRight: { start: { x: 0, y: 0 }, end: { x: 1, y: 1 } },
    };
    return coordinates[dir];
  };

  // For radial gradients, we'll use a circular arrangement with useAngle
  const renderRadialGradient = () => {
    // Reverse colors if direction is outsideToCenter
    const radialColors = radialDirection === 'outsideToCenter' ? [...colors].reverse() : colors;

    const gradientStyle: ViewStyle[] = [
      styles.gradient,
      {
        opacity,
        borderRadius: borderRadius || ((style as ViewStyle)?.borderRadius || 0),
      },
    ];

    // Add custom dimensions if provided
    if (width !== undefined) gradientStyle.push({ width });
    if (height !== undefined) gradientStyle.push({ height });

    // Add user styles last to allow override
    if (style) gradientStyle.push(style as ViewStyle);

    return (
      <LinearGradient
        colors={radialColors}
        start={{ x: 0.5, y: 0.5 }}
        end={{ x: 1, y: 1 }}
        useAngle={true}
        angle={0}
        angleCenter={{ x: 0.5, y: 0.5 }}
        style={gradientStyle}
        {...otherProps}
      >
        {children}
      </LinearGradient>
    );
  };

  const renderLinearGradient = () => {
    // Use custom coordinates if provided, otherwise use direction-based coordinates
    const coordinates = customStart && customEnd
      ? { start: customStart, end: customEnd }
      : getGradientCoordinates(direction);

    const gradientStyle: ViewStyle[] = [
      styles.gradient,
      {
        opacity,
        borderRadius: borderRadius || ((style as ViewStyle)?.borderRadius || 0),
      },
    ];

    // Add custom dimensions if provided
    if (width !== undefined) gradientStyle.push({ width });
    if (height !== undefined) gradientStyle.push({ height });

    // Add user styles last to allow override
    if (style) gradientStyle.push(style as ViewStyle);

    const gradientProps: any = {
      colors,
      start: coordinates.start,
      end: coordinates.end,
      style: gradientStyle,
      ...otherProps,
    };

    // Add optional angle props if provided
    if (useAngle !== undefined) gradientProps.useAngle = useAngle;
    if (angle !== undefined) gradientProps.angle = angle;
    if (angleCenter !== undefined) gradientProps.angleCenter = angleCenter;

    return (
      <LinearGradient {...gradientProps}>
        {children}
      </LinearGradient>
    );
  };

  return type === 'radial' ? renderRadialGradient() : renderLinearGradient();
};

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
});



// usage 
{/* <WWLinearGradient 
  colors={['#15AE99', '#4FC6B3']}
  useAngle={true}
  angle={45}
  angleCenter={{ x: 0.5, y: 0.5 }}
>
  <Text>Content</Text>
</WWLinearGradient>


<WWLinearGradient 
  start={{ x: 0, y: 0 }}
  end={{ x: 1, y: 1 }}
  width={300}
  height={200}
  colors={['#15AE99', '#4FC6B3', '#A6E4DC']}
>
  <Text>Content</Text>
</WWLinearGradient>

<WWLinearGradient 
  direction="bottom"
  colors={['#15AE99', '#4FC6B3']}
>
  <Text>Content</Text>
</WWLinearGradient>*/}