import React, { useRef, useState } from 'react';
import { Header, PageBackground } from '../../sections';
import { WWBlankSpace, WWButton, WWImage, WWScrollView, WWText, WWView } from '../../components';
import { AnimatedFile, ImageName } from '../../../assets';
import LottieView from 'lottie-react-native';
import { FontSize } from '../../../constants';
import { ColorName } from '../../../model';
import { hp, useStylesheet } from '../../../controller';
import { welcomeStyles } from './Style';
import TutorialModal, { TutorialModalRef, TutorialStep } from '../../sections/TutorialModal/TutorialModal';
import { useNavigation } from '@react-navigation/native';
import { ScreenParamList, Screens } from '../../../types';
import { StackNavigationProp } from '@react-navigation/stack';
import SubstitutionModal, { SubstitutionModalRef } from '../../sections/SubstitutionModal/SubstitutionModal';

const Welcome = () => {
  const styles = useStylesheet(welcomeStyles);
  const [tutorialModalOpen, setTutorialModalOpen] = useState<boolean>(false);
  const tutorialRef = useRef<TutorialModalRef>(null);
  const substitutionModalRef = useRef<SubstitutionModalRef>(null);
  const navigation = useNavigation<StackNavigationProp<ScreenParamList>>();

  const tutorialSteps: TutorialStep[] = [
    {
      imageSource: ImageName.tutorialBanner1,
      title: "Tutorial",
      description: "Set your batting order by dragging and dropping players.  They can also be dragged to the bench."
    },
    {
      imageSource: ImageName.tutorialBanner2,
      title: "Tutorial",
      description: "Once your line-up is ready, click Submit. This action in a real game is the umpire telling you that all line-ups are now official at the pre-game home plate meeting.  Once submitted, you can only make changes that follow the official substitution rules from the rulebook."
    },
    {
      imageSource: ImageName.tutorialBanner3,
      title: "Tutorial",
      description: "After submitting, click here to make in-game changes."
    }
  ];

  const substitutionModal: SubstituitionStep[] = [
    {
      title: 'sdvbn',
    }
  ]

  return (
    <>
      <PageBackground ballImage={true}>
        <WWView safeArea={{ top: true, bottom: true }} style={styles.container}>
          <WWScrollView>
            <WWView style={styles.itemContainer}>
              <WWBlankSpace height={hp(15)} />
              <WWText style={styles.headreText}>Optimize.{"\n"}Compete.{"\n"}Win Together.</WWText>
              <WWBlankSpace height={hp(1)} />
              <WWView style={styles.bodyContainer}>
                <WWText style={styles.bodyText}>Welcome to the Softball Flex/DP Training Simulator. Create your line-up, save starting line-ups, and master all of the nuances of the Flex/DP rule.</WWText>
              </WWView>
              <WWBlankSpace height={hp(2)} />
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
                onPress={() => { }}
              />
              <WWBlankSpace height={hp(2)} />
              <WWButton
                label="LOAD A PREVIOUS SAVE LINE-UP"
                rightIcon={<LottieView style={styles.lottieContainer} source={AnimatedFile.WhiteArrow} autoPlay loop />}
                onPress={() => {
                  substitutionModalRef.current?.open({
                    mode: 'card',
                    card: {
                      title: 'Flex Bats for DP',
                      subtitle: 'Cameron Carver (Flex) will take Casey Weiss’s batting spot #7, Casey Weiss leaves the game.',
                      bulletPoints: [],
                      summary: 'Team drops to 9 (temporarily removing the flex)'
                    },
                    actions: [
                      {
                        label: 'CANCEL',
                        type: 'secondary',
                        onPress: () => substitutionModalRef.current?.close(),
                      },
                      {
                        label: 'CONFIRM',
                        type: 'primary',
                        onPress: () => {

                          substitutionModalRef.current?.close();
                        },
                      }
                    ]
                  });
                }}
              />
              <WWBlankSpace height={hp(2)} />
              <WWText style={styles.bottomText} onPress={() => tutorialRef.current?.start(tutorialSteps)}>VIEW TUTORIAL</WWText>
              <WWBlankSpace height={hp(2)} />
              <WWText style={styles.bottomText}>VIEW STRATEGY VIDEOS</WWText>
              <WWBlankSpace height={hp(2)} />
              <WWText style={styles.bottomText}>VIEW DP/FLEX RULES</WWText>
              <WWBlankSpace height={hp(2)} />
            </WWView>
          </WWScrollView>
        </WWView>
      </PageBackground>
      <TutorialModal ref={tutorialRef} />
      <SubstitutionModal ref={substitutionModalRef} />
    </>
  );
};


export default Welcome;
