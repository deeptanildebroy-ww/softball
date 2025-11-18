import React from 'react';
import { ColorValue, StyleProp, ViewStyle } from 'react-native';
import { WWView } from '../../atoms';

type WWBlankSpaceProp = {
    width?: number;
    height?: number;
    backgroundColor?: ColorValue;
    style?: StyleProp<ViewStyle>; // this style prop overwrite above width , height and backgroundcolor
};

export const WWBlankSpace: React.FC<WWBlankSpaceProp> = ({ style, height, width, backgroundColor }) => {
    return <WWView style={[{ height, width, backgroundColor }, style]} />;
};

// usage 
{/* <WWBlankSpace style={{ height: hp(1.5) }} /> */}