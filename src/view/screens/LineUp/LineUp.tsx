import React, { useRef, useState } from 'react';
import { PageBackground } from '../../sections';
import { WWAnimatedView, WWBlankSpace, WWButton, WWImage, WWScrollView, WWText, WWView } from '../../components';
import { AnimatedFile, ImageName } from '../../../assets';
import LottieView from 'lottie-react-native';
import { FontSize } from '../../../constants';
import { ColorName, useColor } from '../../../model';
import { hp, useStylesheet } from '../../../controller';
import TutorialModal, { TutorialModalRef, TutorialStep } from '../../sections/TutorialModal/TutorialModal';
import { LineUpStyles } from './Style';
import { FontFamily } from '../../../assets/fonts';
import { StarBackground } from '../../../assets/iconsComponents';

const CreateLineUp = () => {
  const styles = useStylesheet(LineUpStyles);
  const color = useColor();
  return (
    <>
      <PageBackground ballImage={false}>
        <WWView safeArea={{ top: true, bottom: true }} style={styles.container}>
          <WWAnimatedView style={{flex : 1, paddingHorizontal : 16}}>
            <WWView flex={1} style={{justifyContent : 'center'}}>
              <WWView style={{justifyContent : 'center', alignItems : 'center'}}>
                <WWText color={color?.[ColorName.primaryIndigo100]} size={FontSize.Size.extraLarge_1x}>
                  Create Line-up
                </WWText>
              </WWView>
              <WWView flex={1} style={{ justifyContent: 'center', alignItems: 'center' }}>
                <StarBackground />
                <WWView style={{position : 'relative', top :-100}}>
                  <WWView style={{ width: 144, height: 144, borderRadius: 144, backgroundColor: '#E5F4FF', justifyContent: 'center', alignItems: 'center' }}>
                    <WWImage source={ImageName.helmentImage} style={{ width: 95, height: 80 }} />
                  </WWView>
                </WWView>
              </WWView>
              <WWView style={{ justifyContent: 'center', alignItems: 'center' }}>
                <WWText color={color?.[ColorName.grey1]} size={FontSize.Size.small_3x} family={FontFamily.INTER.REGULAR} align="center">
                  You haven’t added any members yet. Click below to add a new players to your Team.
                </WWText>
              </WWView>
            </WWView>
          </WWAnimatedView>

        </WWView>
      </PageBackground>
    </>
  );
};


export default CreateLineUp;
