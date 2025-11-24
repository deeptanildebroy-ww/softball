import React, { useRef, useState } from 'react';
import { GradientCard, LineHeading, ModalHeader, PageBackground } from '../../sections';
import { WWBlankSpace, WWButton, WWModal, WWScrollView, WWText, WWView } from '../../components';
import { AnimatedFile, ImageName } from '../../../assets';
import LottieView from 'lottie-react-native';
import { hp, useStylesheet } from '../../../controller';
import { welcomeStyles } from './Style';
import TutorialModal, { TutorialModalRef, TutorialStep } from '../../sections/TutorialModal/TutorialModal';
import { useNavigation } from '@react-navigation/native';
import { ScreenParamList, Screens } from '../../../types';
import { StackNavigationProp } from '@react-navigation/stack';
import ReusableModal, { ReusableModalRef } from '../../sections/SubstitutionModal/SubstitutionModal';
import { FlatList } from 'react-native';




const Welcome = () => {
  const styles = useStylesheet(welcomeStyles);
  const [tutorialModalOpen, setTutorialModalOpen] = useState<boolean>(false);
  const tutorialRef = useRef<TutorialModalRef>(null);
  const modalRef = useRef<ReusableModalRef>(null);

  const [openEdit, setOpenEdit] = React.useState(false);
  const navigation = useNavigation<StackNavigationProp<ScreenParamList>>();
  const [openMockUpModal, setOpenMockUpModal] = useState(false);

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

  const startingPlayers = Array(9).fill({ type: 'starting' });
  const flexPlayers = Array(3).fill({ type: 'flex' });
  const benchPlayers = Array(3).fill({ type: 'bench' });

  const listData = [
    { type: 'heading', title: 'Current Lineup' },
    ...startingPlayers.map((_, i) => ({
      type: 'player',
      position: i + 1,
      variant: i + 1 === 7 ? 'blue' : i + 1 === 10 ? 'orange' : 'white'
    })),

    { type: 'heading', title: 'Flex Players' },
    ...flexPlayers.map((_, i) => ({
      type: 'player',
      position: 10 + i,
      variant: 'white'
    })),

    { type: 'heading', title: 'Available Bench' },
    ...benchPlayers.map((_) => ({
      type: 'bench'
    })),
  ];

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
                onPress={() => {
                  setOpenMockUpModal(true)
                }}
              />
              <WWBlankSpace height={hp(2)} />
              <WWButton
                label="LOAD A PREVIOUS SAVE LINE-UP"
                rightIcon={<LottieView style={styles.lottieContainer} source={AnimatedFile.WhiteArrow} autoPlay loop />}
                onPress={() => {
                  //  modalRef.current?.open();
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

      {/* // change according to the screens needs */}
      <ReusableModal
        ref={modalRef}
        headerTitle="My Modal Title"
        headerSubtitle="Optional subtitle here"
        type="singleButton" // or 'backCancel' or 'singleButton cancelConfirm// '
        confirmText="OK"
        cancelText="Cancel"
        confirmType="primary" // 'primary' | 'secondary' | 'danger'
        cancelType="secondary"

        onConfirm={() => {
          console.log('Confirmed');
          modalRef.current?.close();
        }}
        onCancel={() => {
          console.log('Cancelled');
          modalRef.current?.close();
        }}
        confirmDisabled={false}
        modalHeight="50%" // optional, default is 40%
      >
        {/* Content inside the modal */}
        <WWText>Hello World</WWText>
      </ReusableModal>



      <WWModal
        isVisible={openMockUpModal}
        onRequestClose={() => setOpenMockUpModal(false)}
        additionalStyles={{ maxHeight: "90%" }}
      >
        <ModalHeader
          title="Mock Line-up"
          subHeading='Hold and drag your player’s name to move their spot in the batting order, or to the bench.'
        />
        <WWView style={{ padding: 10, backgroundColor: "white" }}>
          <FlatList
            data={listData}
            keyExtractor={(_, index) => index.toString()}
            showsVerticalScrollIndicator={false}
            // style={{flex:1}}
            contentContainerStyle={{ flexGrow: 1, paddingBottom: 100 }}
            renderItem={({ item }) => {
              // if (item.type === 'heading') {
              //   return <LineHeading title={item.title} />;
              // }

              if (item.type === 'player') {
                return (
                  <GradientCard
                    variant={item.variant}
                    showKebabIcon={true}
                    showNumber={true}
                    number={item.position}
                  />
                );
              }

              if (item.type === 'bench') {
                return (
                  <GradientCard
                    variant="grey"
                    showKebabIcon={false}
                    showButton={true}
                    buttonText='Add to starting line-up'
                    showNumber={false}
                  />
                );
              }

              return null;
            }}
            ListFooterComponent={() => <WWButton
              label="Cancel"
              type="filled"
              backgroundColor={"#F5523C"}
              rightIcon={<LottieView style={{
                height: 30,
                width: 40
              }} source={AnimatedFile.WhiteArrow} autoPlay loop />}
              onPress={() => { setTutorialModalOpen(false) }}
            />}
          />

        </WWView>

      </WWModal>
    </>
  );
};


export default Welcome;
