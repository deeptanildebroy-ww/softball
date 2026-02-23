import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GradientCard, LineHeading, ModalHeader, PageBackground } from '../../sections';
import { WWBlankSpace, WWButton, WWModal, WWScrollView, WWText, WWView } from '../../components';
import { AnimatedFile, ImageName } from '../../../assets';
import LottieView from 'lottie-react-native';
import { hp, useStylesheet, wp } from '../../../controller';
import { welcomeStyles } from './Style';
import TutorialModal, { TutorialModalRef, TutorialStep } from '../../sections/TutorialModal/TutorialModal';
import { useNavigation } from '@react-navigation/native';
import { ScreenParamList, Screens } from '../../../types';
import { StackNavigationProp } from '@react-navigation/stack';
import ReusableModal, { ReusableModalRef } from '../../sections/SubstitutionModal/SubstitutionModal';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import DraggableFlatList, { RenderItemParams, ScaleDecorator } from 'react-native-draggable-flatlist';
import { mmkvStorage, StorageController } from '../../../store/mmkv/StorageController';
import { PersistanceStorageKey } from '../../../store/mmkv/PersistanceStorageKey';
import { generateUUID } from '../../../utils/uuid';
import { FontFamily } from '../../../assets/fonts';
import { FontSize } from '../../../constants';
import { MOCK_INITIAL_STATE } from '../../../model/data/constants';
import { ToastMessage } from '../../../adapter/alert/ToastMessage';
import { StatusBar } from 'react-native';
import { useSoftballRulesEngine } from '../../../contextapi/SoftballContext';
import { showToast } from '../../../utils/showToast';
import useUpdate from '../../../hooks/useUpdate';

// Player Interface
interface Player {
  id: string;
  player: string;
  starter: boolean;
  isBenched: boolean;
  batting: boolean;
  fielding: boolean;
  battingOrder: number;
  position: string | null;
  originalPosition: string;
  type: 'regular' | 'DP' | 'FLEX' | 'BENCH';
  originalType: 'regular' | 'DP' | 'FLEX';
  reentriesUsed: number;
}

const Welcome = () => {
  const styles = useStylesheet(welcomeStyles);
  const tutorialRef = useRef<TutorialModalRef>(null);
  const navigation = useNavigation<StackNavigationProp<ScreenParamList>>();

  const { checkForUpdate } = useUpdate();

  const tutorialSteps: TutorialStep[] = [
    {
      imageSource: ImageName.tutorialBanner1,
      title: "Tutorial",
      description:
        "Set your batting order by clicking on the number button next to the player's name. Set their fielding position by clicking the button to the right of their name."
    },
    {
      imageSource: ImageName.tutorialBanner2,
      title: "Tutorial",
      description:
        "Once your line-up is ready, click Submit. This action in a real game is the umpire telling you that \"all line-ups are official\" at the pre-game home plate meeting. Once submitted, you will only be allowed to make changes that follow the official substitution rules from the rulebook."
    },
    {
      imageSource: ImageName.tutorialBanner3,
      title: "Tutorial",
      description:
        "After submitting your line-up, click here to make in-game changes."
    },
    {
      imageSource: ImageName.tutorialBanner4,
      title: "Tutorial",
      description:
        "If you choose \"create your own line-up,\" the line-up will be saved once you click \"submit\" and proceed to the simulation. Access that line-up by clicking \"load previous line-ups\" on the home page."
    }
  ];




  useEffect(() => {
    checkForUpdate();
  }, []);




  return (
    <PageBackground ballImage={true} source={ImageName.WelcomeScreenBG} statusBarStyle={"dark-content"}>
      <WWView style={styles.container}>
        <WWScrollView>
          <WWView style={styles.itemContainer}>
            <WWBlankSpace height={hp(10)} />
            <WWText style={styles.headreText}>Optimize.{"\n"}Compete.{"\n"}Win Together.</WWText>
            <WWBlankSpace height={hp(1.5)} />
            <WWView style={styles.bodyContainer}>
              <WWText style={styles.bodyText}>
                Welcome to the Softball Flex/DP Training Simulator. Create your line-up, save starting line-ups, and master all of the nuances of the Flex/DP rule.
              </WWText>
            </WWView>
            <WWBlankSpace height={hp(1.5)} />
            <WWButton
              type='outline'
              label="CREATE YOUR LINE-UP"
              rightIcon={<LottieView style={styles.lottieContainer} source={AnimatedFile.BlueArrow} autoPlay loop />}
              onPress={() => {
                navigation.navigate(Screens.CreateLineUp)
              }}
            />
            <WWBlankSpace height={hp(2)} />
            <WWButton
              type='outline'
              label="USE MOCK LINE UP"
              rightIcon={<LottieView style={styles.lottieContainer} source={AnimatedFile.BlueArrow} autoPlay loop />}
              onPress={() => {
                navigation.navigate(Screens.MockUpLinesUpDragScreen)
              }
              }
            />
            <WWBlankSpace height={hp(2)} />
            <WWButton
              label="LOAD PREVIOUS LINE-UPS"
              rightIcon={<LottieView style={styles.lottieContainer} source={AnimatedFile.WhiteArrow} autoPlay loop />}
              onPress={() => {
                navigation.navigate(Screens.MyLineUps)
              }}
            />
            <WWBlankSpace height={hp(2)} />
            <WWText style={[styles.bottomText]} onPress={() => tutorialRef.current?.start(tutorialSteps)}>
              VIEW TUTORIAL
            </WWText>
            <WWBlankSpace height={hp(2)} />
            <WWText style={styles.bottomText}
              onPress={() => navigation.navigate(Screens.VideoTutorials)}
            >VIEW STRATEGY VIDEOS</WWText>
            <WWBlankSpace height={hp(2)} />
            <WWText style={styles.bottomText} onPress={() => navigation.navigate(Screens.Rules)}>
              VIEW DP/FLEX RULES
            </WWText>
            <WWBlankSpace height={hp(2)} />
          </WWView>
        </WWScrollView>
      </WWView>

      <TutorialModal ref={tutorialRef} />




    </PageBackground>

  );
};

export default Welcome;
