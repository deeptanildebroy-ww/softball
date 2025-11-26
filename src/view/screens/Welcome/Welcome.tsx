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
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import DraggableFlatList, { RenderItemParams, ScaleDecorator } from 'react-native-draggable-flatlist';
import { useSoftballRulesEngine } from '../../../hooks/useSoftballRulesEngine';




const Welcome = () => {
  const styles = useStylesheet(welcomeStyles);
  const [tutorialModalOpen, setTutorialModalOpen] = useState<boolean>(false);
  const tutorialRef = useRef<TutorialModalRef>(null);
  const modalRef = useRef<ReusableModalRef>(null);
  const { gameState, addPlayer, getAvailablePositions } = useSoftballRulesEngine()

  const [openEdit, setOpenEdit] = React.useState(false);
  const navigation = useNavigation<StackNavigationProp<ScreenParamList>>();
  const [openMockUpModal, setOpenMockUpModal] = useState(false);
  const cardVariant = (index: number) => {
    if (index + 1 === 7) {
      return 'blue'
    }
    if (index + 1 === 10) {
      return 'orange'
    }
    else {
      return 'white'
    }
  }

  const [players, setPlayers] = useState<any>([
    { id: '1', title: 'Casey Weiss', variant: 'blue', position: 1, type: 'player' },
    { id: '2', title: 'John Doe', variant: 'orange', position: 2, type: 'player' },
    { id: '3', title: 'Jane Smith', variant: 'blue', position: 3, type: 'player' },
    { id: '4', title: 'Mike Johnson', variant: 'green', position: 4, type: 'player' },
    { id: '5', title: 'Sarah Wilson', variant: 'orange', position: 5, type: 'player' },
    { id: '6', title: 'David Brown', variant: 'blue', position: 6, type: 'player' },
    { id: '7', title: 'Emily Davis', variant: 'grey', position: 7, type: 'player' },
    { id: '8', title: 'Robert Taylor', variant: 'green', position: 8, type: 'player' },
    { id: '9', title: 'Lisa Anderson', variant: 'orange', position: 9, type: 'player' },
    { id: 'flex-header', title: 'Flex Players', type: 'header' },
    { id: '10', title: 'James Wilson', variant: 'blue', position: 10, type: 'player' },
    { id: 'bench-header', title: 'Bench Players', type: 'header' },
    { id: '11', title: 'James Wilson', variant: 'blue', position: 11, type: 'player' },
  ]);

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



  // const renderItem = ({ item, drag, isActive, getIndex }: RenderItemParams<any>) => {
  //   const index = getIndex(); // This gets the current index from DraggableFlatList

  //   return (
  //     <>
  //       {/* Show "Flex Players" heading when index === 9 */}
  //       {/* {index === 9 && (
  //         <LineHeading title='Flex Players' />
  //       )} */}

  //       {/* Show "Bench Players" heading when index === 10 */}
  //       {/* {index === 10 && (
  //         <LineHeading title='Bench Players' />
  //       )} */}

  //       {/* Only the card is draggable */}
  //       <ScaleDecorator>
  //         <WWView>
  //           <GradientCard
  //             title={item.title}
  //             playingPosition={`Pos ${item.position}`}
  //             originalPosition={`Pos ${item.position}`}
  //             number={item.position}
  //             variant={item.variant}
  //             showKebabIcon={false}
  //             showButton={false}
  //             showAvatar={true}
  //             onEdit={() => { }}
  //             onDelete={() => { }}
  //             onLongPress={drag}
  //             isActive={isActive}
  //           />
  //         </WWView>
  //       </ScaleDecorator>
  //     </>
  //   );
  // };




  const renderItem = ({ item, drag, isActive }: RenderItemParams<any>) => {
    // Headers are not draggable
    if (item.type === 'header') {
      return (
        <WWView pointerEvents="none">
          <LineHeading title={item.title} />
        </WWView>
      );
    }

    // Only player cards are draggable
    return (
      <ScaleDecorator>
        <WWView>
          <GradientCard
            title={item.title}
            playingPosition={`Pos ${item.position}`}
            originalPosition={`Pos ${item.position}`}
            number={item.position}
            variant={item.variant}
            showKebabIcon={false}
            showButton={false}
            showAvatar={true}
            onEdit={() => { }}
            onDelete={() => { }}
            onLongPress={drag}
            isActive={isActive}
          />
        </WWView>
      </ScaleDecorator>
    );
  };
  return (

    <PageBackground ballImage={true}>
      <WWView style={styles.container}>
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
            <WWText style={styles.bottomText} onPress={() => navigation.navigate(Screens.Rules)}>VIEW DP/FLEX RULES</WWText>
            <WWBlankSpace height={hp(2)} />
          </WWView>
        </WWScrollView>
      </WWView>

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
        <GestureHandlerRootView style={{ height: '90%' }}>
          <WWView >
            <DraggableFlatList
              key={players.map((p: any) => p.id).join('-')}
              data={players}
              keyExtractor={(item) => item.id}
              renderItem={renderItem}
              onDragEnd={({ data, from, to }) => {
                const fromItem = players[from];
                const toItem = players[to];

                // Block any drag involving headers
                if (fromItem?.type === 'header' || toItem?.type === 'header') {
                  return;
                }

                if (from === to) return;

                const newPlayers = [...players];
                const temp = newPlayers[from];
                newPlayers[from] = newPlayers[to];
                newPlayers[to] = temp;

                // Update positions only for players
                if (newPlayers[from].type === 'player') {
                  newPlayers[from] = { ...newPlayers[from], position: from + 1 };
                }
                if (newPlayers[to].type === 'player') {
                  newPlayers[to] = { ...newPlayers[to], position: to + 1 };
                }

                setPlayers(newPlayers);
              }}
              extraData={players}
              showsVerticalScrollIndicator={false}
              activationDistance={120}
              autoscrollThreshold={100}
              autoscrollSpeed={200}
              contentContainerStyle={{
                paddingHorizontal: 16,
                paddingVertical: 8,
                backgroundColor: '#fff',
                borderBottomLeftRadius: 25,
                borderBottomRightRadius: 25
              }}
            />
          </WWView>
        </GestureHandlerRootView>

      </WWModal>
    </PageBackground>


  );
};


export default Welcome;
