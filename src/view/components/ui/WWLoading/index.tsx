import React from 'react';
import { WWView } from '../../atoms';
import LottieView from 'lottie-react-native';
import { hp, wp } from '../../../../controller';
import { AnimatedFile } from '../../../../assets';

export interface WWLoadingProps {
    height?: number;
    width?: number;
}

export const WWLoading: React.FC<WWLoadingProps> = ({
    height = hp(40),
    width = wp(40)
}) => {
    return (
        <WWView style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            {/* <LottieView style={{ height: height, width: width }} source={AnimatedFile.VaytoLoading} autoPlay loop /> */}
        </WWView>
    );
};
