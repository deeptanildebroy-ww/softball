import React from 'react';
import { View, ViewStyle, StyleProp } from 'react-native';
import ReactNativeModal, { ModalProps } from 'react-native-modal';

export interface WWModalProps extends Partial<ModalProps> {
  isHidden?: boolean;
  additionalStyles?: StyleProp<ViewStyle>;
  padding?: number;
  onRequestClose?: (closed: boolean) => void;
}

export const WWModal: React.FC<WWModalProps> = ({
  children,
  isHidden = false,
  isVisible = false,
  additionalStyles = {},
  padding = 20,
  onRequestClose = () => { },
  ...modalProps
}) => {
  if (isHidden) return null;

  const safeContainerStyle: StyleProp<ViewStyle> = [
    {
      justifyContent: 'center',
      margin: 0,
    },
  ];

  const onRequestCloseModal = () => {
    onRequestClose(true);
  };

  return (
    <ReactNativeModal
      // statusBarTranslucent
      isVisible={isVisible}
      style={safeContainerStyle}
      onBackdropPress={onRequestCloseModal}
      onBackButtonPress={onRequestCloseModal}
      backdropTransitionOutTiming={0}
      useNativeDriver
      hideModalContentWhileAnimating
      {...modalProps}
    >
      <View style={[{ padding, maxHeight: '90%' }, additionalStyles]}>
        {children}
      </View>
    </ReactNativeModal>
  );
};


// Usage
{/* <WWModal
  isVisible={show}
  onRequestClose={() => setShow(false)}
  animationIn="slideInUp"
  animationOut="slideOutDown"
  backdropColor="black"
  backdropOpacity={0.5}
  swipeDirection="down"
>
  <Text>Hello Modal</Text>
</WWModal> */}
