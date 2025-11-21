import React, { forwardRef, useImperativeHandle, useState } from 'react';
import { ViewStyle } from 'react-native';
import {
  WWModal,
  WWAnimatedView,
  WWView,
  WWLinearGradient,
  WWText,
  WWPressable,
  WWButton,
} from '../../components';
import { useStylesheet, wp } from '../../../controller';
import { ColorName, useColor } from '../../../model';
import { FontFamily } from '../../../assets/fonts';
import { FontSize } from '../../../constants';
import { substitutionModalStyles } from './Style';
import { AnimatedFile, IconComponent } from '../../../assets';
import LottieView from 'lottie-react-native';

// --- Types ---
export interface ReusableModalProps {
  headerTitle: string;
  headerSubtitle?: string;
  children?: React.ReactNode;
  type?: 'cancelConfirm' | 'confirm' | 'singleButton' | 'backCancel'; // Added 'backCancel'
  confirmText?: string;
  cancelText?: string;
  backText?: string;
  confirmType?: 'primary' | 'secondary' | 'danger';
  cancelType?: 'primary' | 'secondary' | 'danger';
  backType?: 'primary' | 'secondary' | 'danger';
  onConfirm?: () => void;
  onCancel?: () => void;
  onBack?: () => void;
  confirmDisabled?: boolean;
  modalHeight?: ViewStyle['minHeight'];
}

export type ReusableModalRef = {
  open: () => void;
  close: () => void;
};

// Helper to map button types to WWButton props
const getButtonProps = (
  type: 'primary' | 'secondary' | 'danger' | undefined,
  color: Record<string, string> | undefined
) => {
  switch (type) {
    case 'primary':
      return { type: 'solid', color: color?.[ColorName.primaryIndigo100] || undefined };
    case 'secondary':
      return { type: 'outline', color: color?.[ColorName.primaryIndigo70] || undefined };
    case 'danger':
      return { type: 'danger' };
    default:
      return { type: 'outline' };
  }
};

// --- Component ---
const ReusableModal = forwardRef<ReusableModalRef, ReusableModalProps>((props, ref) => {
  const [visible, setVisible] = useState(false);
  const styles = useStylesheet(substitutionModalStyles);
  const color = useColor();

  useImperativeHandle(ref, () => ({
    open: () => setVisible(true),
    close: () => setVisible(false),
  }));

  const modalHeight = props.modalHeight || '40%';
  const modalType = props.type || 'cancelConfirm';

  // Default button labels
  const confirmLabel = props.confirmText || 'CONFIRM';
  const cancelLabel = props.cancelText || 'CANCEL';
  const backLabel = props.backText || 'BACK';

  const confirmBtnProps = getButtonProps(props.confirmType, color);
  const cancelBtnProps = getButtonProps(props.cancelType, color);
  const backBtnProps = getButtonProps(props.backType, color);

  return (
    <WWModal
      isVisible={visible}
      onRequestClose={props.onCancel}
      additionalStyles={[styles.modalStyles, { minHeight: modalHeight }]}
    >
      <WWAnimatedView style={styles.container}>
        <WWView style={{ height: modalHeight }}>
          {/* Header with gradient */}
          <WWLinearGradient
            colors={[
              color?.[ColorName.primaryIndigo100],
              color?.[ColorName.primaryIndigo70],
              color?.[ColorName.primaryIndigo30],
            ]}
            style={styles.headerContainer}
          >
            <WWView style={styles.headerContent}>
              <WWText
                size={FontSize.Size.small_5x}
                color={color?.[ColorName.white]}
                family={FontFamily.OSWALD.MEDIUM}
              >
                {props.headerTitle}
              </WWText>
              {props.headerSubtitle && (
                <WWText
                  size={FontSize.Size.small_2x}
                  color={color?.[ColorName.white]}
                  family={FontFamily.INTER.REGULAR}
                >
                  {props.headerSubtitle}
                </WWText>
              )}
            </WWView>
            <WWView style={{ position: 'absolute', top: 8, right: 12 }}>
              <WWPressable style={styles.closeIconContainer} onPress={props.onCancel}>
                <IconComponent.CrossIcon width={15} height={15} stroke={color?.[ColorName.white]} />
              </WWPressable>
            </WWView>
          </WWLinearGradient>

          {/* Content Area */}
          <WWView flex={1} style={styles.contentContainer}>
            {props.children}

            {/* Button area based on modal type */}
            <WWView style={styles.actionContainer}>
              {/* Back + Cancel Type */}
              {modalType === 'backCancel' && (
                <>
                  <WWView style={{ flex: 1, alignSelf: 'center' }}>
                    <WWButton
                      label={backLabel}
                      {...backBtnProps}
                      size="medium"
                      type='outline'
                      style={styles.backContainer}
                      onPress={props.onBack}
                      rightIcon={
                        backBtnProps.type !== 'danger' ? (
                          <LottieView
                            style={styles.lottieContainer}
                            source={AnimatedFile.BlueArrow}
                            autoPlay
                            loop
                          />
                        ) : null
                      }
                    />
                  </WWView>
                  <WWView style={{ width: wp(2) }} />
                  <WWView style={{ flex: 1 }}>
                    <WWButton
                      label={cancelLabel}
                      {...cancelBtnProps}
                      size="medium"
                      type='secondary'
                      style={styles.cancelCOntainer}
                      onPress={props.onCancel}
                      rightIcon={
                        cancelBtnProps.type !== 'danger' ? (
                          <LottieView
                            style={styles.lottieContainer}
                            source={AnimatedFile.WhiteArrow}
                            autoPlay
                            loop
                          />
                        ) : null
                      }
                    />
                  </WWView>
                </>
              )}

              {/* CancelConfirm or SingleButton */}
              {(modalType === 'cancelConfirm' || modalType === 'singleButton') && (
                <WWView style={[
                  { flex: 1, alignSelf: 'center' },
                  modalType === 'singleButton' && styles.singleButtonStyle
                ]}>
                  <WWButton
                    label={cancelLabel}
                    {...cancelBtnProps}
                    type='secondary'
                    size="medium"
                    style={[
                      styles.cancelButton,
                      modalType === 'singleButton' && styles.singleButtonStyle // set width for single button
                    ]}
                    onPress={props.onCancel}
                    rightIcon={
                      cancelBtnProps.type !== 'danger' ? (
                        <WWView style={{justifyContent:'flex-end'}}>
                        <LottieView
                          style={styles.lottieContainer}
                          source={AnimatedFile.WhiteArrow}
                          autoPlay
                          loop
                        />
                        </WWView>
                      ) : null
                    }
                    disabled={props.confirmDisabled && modalType === 'singleButton'}
                  />
                </WWView>
              )}

              {(modalType === 'cancelConfirm' || modalType === 'confirm') && (
                <>
                  {modalType === 'cancelConfirm' && <WWView style={{ width: wp(2) }} />}
                  <WWView style={{ flex: 1 }}>
                    <WWButton
                      label={confirmLabel}
                      {...confirmBtnProps}
                      type='outline'
                      size="medium"
                      style={styles.confirmButton}
                      onPress={props.onConfirm}
                      disabled={props.confirmDisabled}
                      rightIcon={
                        confirmBtnProps.type !== 'danger' ? (
                          <LottieView
                            style={styles.lottieContainer}
                            source={AnimatedFile.BlueArrow}
                            autoPlay
                            loop
                          />
                        ) : null
                      }
                    />
                  </WWView>
                </>
              )}
            </WWView>
          </WWView>
        </WWView>
      </WWAnimatedView>
    </WWModal>
  );
});

export default ReusableModal;
