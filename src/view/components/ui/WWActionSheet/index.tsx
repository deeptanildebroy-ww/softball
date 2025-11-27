import React, {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
  useCallback,
  ReactNode
} from 'react';
import {
  Modal,
  View,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  ScrollView,
  ViewStyle,
  PanResponder,
} from 'react-native';
import { useBehavior } from '../../../../hooks';


const { height: SCREEN_HEIGHT } = Dimensions.get('window');


// Types
export interface WWActionSheetProps {
  id?: string;
  children?: ReactNode;
  containerStyle?: ViewStyle;
  gestureEnabled?: boolean;
  closeOnTouchBackdrop?: boolean;
  closeOnPressBack?: boolean;
  defaultOverlayOpacity?: number;
  overlayColor?: string;
  elevation?: number;
  indicatorStyle?: ViewStyle;
  closeAnimationDuration?: number;
  openAnimationDuration?: number;
  springOffset?: number;
  extraScroll?: number;
  onClose?: () => void;
  onOpen?: () => void;
  onBeforeShow?: () => void;
  statusBarTranslucent?: boolean;
  drawUnderStatusBar?: boolean;
  useBottomSafeAreaPadding?: boolean;
  showIndicator?: boolean; // NEW: Control indicator visibility
}


export interface WWActionSheetRef {
  show: () => void;
  hide: () => void;
  setModalVisible: (visible: boolean) => void;
}


const WWActionSheet = forwardRef<WWActionSheetRef, WWActionSheetProps>(
  (
    {
      id,
      children,
      containerStyle,
      gestureEnabled = true,
      closeOnTouchBackdrop = true,
      closeOnPressBack = true,
      defaultOverlayOpacity = 0.3,
      overlayColor = '#000000',
      elevation = 5,
      indicatorStyle,
      closeAnimationDuration = 300,
      openAnimationDuration = 700,
      springOffset = 50,
      extraScroll = 0,
      onClose,
      onOpen,
      onBeforeShow,
      statusBarTranslucent = true,
      drawUnderStatusBar = false,
      useBottomSafeAreaPadding = true,
      showIndicator = false, // NEW: Default to false to hide indicator
    },
    ref
  ) => {
    const [visible, setVisible] = useState(false);
    const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
    const overlayOpacity = useRef(new Animated.Value(0)).current;
    const sheetHeight = useRef(0);
    const behavior = useBehavior();


    const panResponder = useRef(
      PanResponder.create({
        onStartShouldSetPanResponder: () => gestureEnabled,
        onMoveShouldSetPanResponder: (_, gestureState) => {
          return gestureEnabled && Math.abs(gestureState.dy) > 5;
        },
        onPanResponderMove: (_, gestureState) => {
          if (gestureState.dy > 0) {
            translateY.setValue(gestureState.dy);
          }
        },
        onPanResponderRelease: (_, gestureState) => {
          if (gestureState.dy > 50 || gestureState.vy > 0.5) {
            hideSheet();
          } else {
            Animated.spring(translateY, {
              toValue: 0,
              useNativeDriver: true,
              bounciness: 8,
            }).start();
          }
        },
      })
    ).current;


    const showSheet = useCallback(() => {
      if (onBeforeShow) {
        onBeforeShow();
      }


      setVisible(true);


      Animated.parallel([
        Animated.timing(overlayOpacity, {
          toValue: defaultOverlayOpacity,
          duration: openAnimationDuration,
          useNativeDriver: true,
        }),
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
          bounciness: 8,
        }),
      ]).start(() => {
        if (onOpen) {
          onOpen();
        }
      });
    }, [
      onBeforeShow,
      onOpen,
      overlayOpacity,
      translateY,
      defaultOverlayOpacity,
      openAnimationDuration,
    ]);


    const hideSheet = useCallback(() => {
      Animated.parallel([
        Animated.timing(overlayOpacity, {
          toValue: 0,
          duration: closeAnimationDuration,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: SCREEN_HEIGHT,
          duration: closeAnimationDuration,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setVisible(false);
        if (onClose) {
          onClose();
        }
      });
    }, [overlayOpacity, translateY, closeAnimationDuration, onClose]);


    useImperativeHandle(ref, () => ({
      show: showSheet,
      hide: hideSheet,
      setModalVisible: (vis: boolean) => {
        if (vis) {
          showSheet();
        } else {
          hideSheet();
        }
      },
    }));


    const handleBackdropPress = () => {
      if (closeOnTouchBackdrop) {
        hideSheet();
      }
    };


    const handleRequestClose = () => {
      if (closeOnPressBack) {
        hideSheet();
      }
    };


    return (
      <Modal
        visible={visible}
        transparent
        animationType="none"
        statusBarTranslucent={statusBarTranslucent}
        onRequestClose={handleRequestClose}
      >
        <KeyboardAvoidingView
          style={styles.container}
          behavior={behavior}
        >
          <TouchableOpacity
            style={styles.overlay}
            activeOpacity={1}
            onPress={handleBackdropPress}
          >
            <Animated.View
              style={[
                styles.overlayBackground,
                {
                  backgroundColor: overlayColor,
                  opacity: overlayOpacity,
                },
              ]}
            />
          </TouchableOpacity>


          <Animated.View
            style={[
              styles.sheetContainer,
              {
                transform: [{ translateY }],
                elevation,
                marginHorizontal: 16, // ADDED: Horizontal margins
              },
              containerStyle,
            ]}
            onLayout={(e) => {
              sheetHeight.current = e.nativeEvent.layout.height;
            }}
            {...(gestureEnabled ? panResponder.panHandlers : {})}
          >
            {/* MODIFIED: Only show indicator if showIndicator is true */}
            {gestureEnabled && showIndicator && (
              <View style={styles.indicatorContainer}>
                <View style={[styles.indicator, indicatorStyle]} />
              </View>
            )}


            <ScrollView
              bounces={false}
              showsVerticalScrollIndicator={false}
              style={styles.scrollView}
            >
              {children}
            </ScrollView>
          </Animated.View>
        </KeyboardAvoidingView>
      </Modal>
    );
  }
);


WWActionSheet.displayName = 'WWActionSheet';


const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  overlayBackground: {
    flex: 1,
  },
  sheetContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: SCREEN_HEIGHT * 0.9,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -3,
    },
    shadowOpacity: 0.25,
    shadowRadius: 5,
  },
  indicatorContainer: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  indicator: {
    width: 40,
    height: 4,
    backgroundColor: '#D1D5DB',
    borderRadius: 2,
  },
  scrollView: {
    flex: 1,
  },
});


export default WWActionSheet;
