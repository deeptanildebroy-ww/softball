import React, { useState, useImperativeHandle, forwardRef } from 'react';
import { useNavigation, StackActions } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useStylesheet, wp, hp } from '../../../controller';
import { ColorName, useColor } from '../../../model';
import { ScreenParamList, Screens } from '../../../types';
import { WWAnimatedView, WWBlankSpace, WWButton, WWImage, WWLinearGradient, WWModal, WWPressable, WWScrollView, WWText, WWView } from '../../components';
import { tutorialModalStyles } from './Style';
import { FontFamily } from '../../../assets/fonts';
import { FontSize } from '../../../constants';
import { useDimensions, useFontSize } from '../../../hooks';
import { ImageStyle, StyleProp, ViewStyle } from 'react-native';
import { AnimatedFile, IconComponent } from '../../../assets';
import LottieView from 'lottie-react-native';
import { useSoftballRulesEngine } from '../../../hooks/useSoftballRulesEngine';
import { ToastMessage } from '../../../adapter/alert/ToastMessage';

// --- Types ---
export type TutorialStep = {
  imageSource: any;
  title: string;
  description: string;
};

export type TutorialModalRef = {
  start: (steps: TutorialStep[]) => void;
  close: () => void;
};

// --- Main Component ---
const TutorialModal = forwardRef<TutorialModalRef, {}>((props, ref) => {
  const [isVisible, setIsVisible] = useState(false);
  const [steps, setSteps] = useState<TutorialStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const { gameState, validateFullLineup, } = useSoftballRulesEngine()

  const styles = useStylesheet(tutorialModalStyles);
  const color = useColor();
  const { isPortrait, isTablet } = useDimensions();
  const navigation = useNavigation<StackNavigationProp<ScreenParamList>>();

  // --- Imperative API ---
  useImperativeHandle(ref, () => ({
    start: (tutorialSteps: TutorialStep[]) => {
      if (tutorialSteps.length > 0) {
        setSteps(tutorialSteps);
        setCurrentStepIndex(0);
        setIsVisible(true);
      }
    },
    close: () => setIsVisible(false),
  }));

  // --- Navigation Handlers ---
  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    } else {
      handleFinish();
    }
  };
  const handleSkip = () => {
    setIsVisible(false);
  };

  const handleFinish = () => {
    setIsVisible(false);

    if (gameState.lineup.length == 0) {
      navigation.navigate(Screens.CreateLineUp);
    } else if (validateFullLineup().error) {
      navigation.navigate(Screens.CreateGameLinesUp);
    } else {
      navigation.navigate(Screens.TabScreen)
    }
    // Optional: Navigate after tutorial

  };

  const currentStep = steps[currentStepIndex];

  const getCurrentStepDynamicHeight = (): ViewStyle => {
    return currentStepIndex === 1
      ? { minHeight: '65%' }
      : { minHeight: '45%' };
  };

  const getCurrentStepImageHeight = (): ImageStyle => {
    return currentStepIndex === 0 ? { height: 182 } : { height: 206 }
  }

  return (
    <WWModal isVisible={isVisible} onRequestClose={handleSkip} additionalStyles={[styles.modalStyles, getCurrentStepDynamicHeight()]}>
      {/* <WWScrollView style={{flex : 1}}> */}
      <WWAnimatedView style={styles.container}>
        <WWView flex={1}>
          <WWLinearGradient
            colors={[
              color?.[ColorName.primaryIndigo100],
              color?.[ColorName.primaryIndigo70],
              color?.[ColorName.primaryIndigo30]
            ]}
            style={styles.imageContainer}
          >
            <WWView style={{ position: 'absolute', top: 8, right: 12 }}>
              <WWPressable style={styles.closeIconContainer} onPress={handleSkip}>
                <IconComponent.CrossIcon width={15} height={15} stroke={color?.[ColorName.white]} />
              </WWPressable>
            </WWView>
            {currentStep && (
              <WWImage
                source={currentStep.imageSource}
                style={[styles.stepImage, getCurrentStepImageHeight()] as ImageStyle}
                resizeMode="contain"
              // style={styles.stepImage}
              />
            )}
          </WWLinearGradient>

          {/* Content Section */}
          <WWView flex={1} style={styles.contentContainer}>
            <WWText
              size={FontSize.Size.small_5x}
              color={color?.[ColorName.primaryIndigo100]}
            >
              {currentStep?.title}
            </WWText>
            <WWBlankSpace height={hp(0.5)} />
            <WWText
              size={FontSize.Size.small_3x}
              color={color?.[ColorName?.grey4]}
              family={FontFamily.INTER.REGULAR}
            >
              {currentStep?.description}
            </WWText>
            <WWBlankSpace height={hp(1)} />
            <WWView flex={1}>
              <WWButton
                label="GOT IT"
                labelStyle={{
                  fontFamily: FontFamily.OSWALD.MEDIUM,
                  fontSize: FontSize.Size.small_4x,
                  fontWeight: 500,
                  textAlign: 'left'
                }}
                type="filled"
                size="medium"
                style={styles.navButton}
                rightIcon={<LottieView style={styles.lottieContainer} source={AnimatedFile.WhiteArrow} autoPlay loop />}
                onPress={handleNext}
              />
            </WWView>
          </WWView>
        </WWView>
      </WWAnimatedView>
      {/* </WWScrollView> */}
    </WWModal>
  );
});

export default TutorialModal;
