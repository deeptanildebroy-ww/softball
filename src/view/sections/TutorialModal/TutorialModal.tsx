import React, { useState } from 'react';
import { useNavigation, CommonActions, StackActions } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useStylesheet, wp } from '../../../controller';
import { useColor } from '../../../model';
import { ScreenParamList, Screens } from '../../../types';
import { WWButton, WWModal, WWText, WWView } from '../../components';
import { tutorialModalStyles } from './Style';

type TutorialModalProps = {
  isVisible?: boolean;
  onRequestClose?: () => void;
  onLogOut?: () => void;
};

const TutorialModal: React.FC<TutorialModalProps> = ({
  isVisible = false,
  onRequestClose,
  onLogOut,
}) => {
  const [logoutLoader, setLogoutLoader] = useState<boolean>(false);
  const styles = useStylesheet(tutorialModalStyles);
  const color = useColor();
  const navigation = useNavigation<StackNavigationProp<ScreenParamList>>();


  return (
    <WWModal isVisible={isVisible} onRequestClose={onRequestClose}>
      <WWView style={styles.container}>
        <WWText style={styles.headerText}>
          Do you want to logout your profile?
        </WWText>
        <WWText style={styles.bodyText}>
          Lorem ipsum dolor sit amet. Hic doloribus temporibus et deleniti
          adipisci ut earum porro.
        </WWText>
        <WWView style={styles.buttonMainContainer}>
          <WWView style={styles.buttonContainer}>
            <WWButton
              label="Yes"
              onPress={() => {
                setLogoutLoader(true);
              }}
              loading={logoutLoader}
            />
          </WWView>
        </WWView>
      </WWView>
    </WWModal>
  );
};

export default TutorialModal;
