import React, { useState } from 'react';
import { logOutModalStyles } from './Style';
import { useNavigation, CommonActions, StackActions } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useStylesheet, wp } from '../../../controller';
import { useColor } from '../../../model';
import { ScreenParamList, Screens } from '../../../types';
import { clearStorage } from '../../../store';
import { WWBlankSpace, WWButton, WWModal, WWText, WWView } from '../../components';

type LogoutModalProps = {
  isVisible?: boolean;
  onRequestClose?: () => void;
  onLogOut?: () => void;
};

const LogoutModal: React.FC<LogoutModalProps> = ({
  isVisible = false,
  onRequestClose,
  onLogOut,
}) => {
  const [logoutLoader, setLogoutLoader] = useState<boolean>(false);
  const styles = useStylesheet(logOutModalStyles);
  const color = useColor();
  const navigation = useNavigation<StackNavigationProp<ScreenParamList>>();


  // const for function logout with navigation
  const onLogOutSession = async () => {
    onLogOut?.(); // Optional: perform logout action
    await clearStorage();
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [
          { name: Screens.SignIn }
        ],
      })
    );
  }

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
                onLogOutSession();
              }}
              loading={logoutLoader}
            />
          </WWView>
          {!logoutLoader &&
            <>
              <WWBlankSpace width={wp(3)} />
              <WWView style={styles.buttonContainer}>
                <WWButton
                  label="No!"
                  type="outline"
                  style={styles.noButton}
                  textColor={color.red}
                  onPress={onRequestClose}
                />
              </WWView>
            </>
          }
        </WWView>
      </WWView>
    </WWModal>
  );
};

export default LogoutModal;
