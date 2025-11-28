import React, {
    forwardRef,
    useCallback,
    useImperativeHandle,
    useRef,
    useState,
} from 'react';
import {
    View,
    StyleSheet,
    Modal,
    Pressable,
    Animated,
    Easing,
    BackHandler,
    KeyboardAvoidingView,
    Platform,
    ViewStyle,
    StyleProp,
} from 'react-native';

export type ModalPosition = 'top' | 'middle' | 'bottom';

export interface CustomModalRef {
    open: () => void;
    close: () => void;
}

export interface CustomModalProps {
    position?: ModalPosition;
    children?: React.ReactNode;
    disableBackdropClose?: boolean;
    backdropOpacity?: number;
    width?: number | 'auto' | 'full';
    animationDuration?: number;
    onOpen?: () => void;
    onClose?: () => void;
    autoCloseAfterMs?: number;
}

const CustomModal = forwardRef<CustomModalRef, CustomModalProps>(
    (
        {
            position = 'middle',
            children,
            disableBackdropClose = false,
            backdropOpacity = 0.4,
            width = 'auto',
            animationDuration = 220,
            onOpen,
            onClose,
            autoCloseAfterMs,
        },
        ref
    ) => {
        const [visible, setVisible] = useState(false);
        const fadeAnim = useRef(new Animated.Value(0)).current;

        // ➤ Animate In
        const fadeIn = useCallback(() => {
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: animationDuration,
                easing: Easing.out(Easing.ease),
                useNativeDriver: true,
            }).start();
        }, [animationDuration]);

        // ➤ Animate Out
        const fadeOut = useCallback(
            (callback?: () => void) => {
                Animated.timing(fadeAnim, {
                    toValue: 0,
                    duration: animationDuration,
                    easing: Easing.in(Easing.ease),
                    useNativeDriver: true,
                }).start(() => {
                    callback?.();
                });
            },
            [animationDuration]
        );

        // ❗ Imperative handler (open/close)
        useImperativeHandle(ref, () => ({
            open() {
                setVisible(true);
                fadeIn();
                onOpen?.();

                // Auto close timer if enabled
                if (autoCloseAfterMs) {
                    setTimeout(() => {
                        closeModal();
                    }, autoCloseAfterMs);
                }
            },
            close() {
                closeModal();
            },
        }));

        const closeModal = useCallback(() => {
            fadeOut(() => {
                setVisible(false);
                onClose?.();
            });
        }, [fadeOut, onClose]);

        // ➤ Android Back Button handler
        React.useEffect(() => {
            if (!visible) return;

            const backHandler = BackHandler.addEventListener(
                'hardwareBackPress',
                () => {
                    closeModal();
                    return true;
                }
            );

            return () => backHandler.remove();
        }, [visible]);

        // ➤ Modal container position mapping
        const positionStyles: Record<ModalPosition, ViewStyle> = {
            top: { justifyContent: 'flex-start', paddingTop: 40 },
            middle: { justifyContent: 'center' },
            bottom: { justifyContent: 'flex-end', paddingBottom: 20 },
        };
        const positionStyle = positionStyles[position];

        // ➤ Width presets
        const widthStyle: StyleProp<Pick<ViewStyle, 'width'>> =
            width === 'full'
                ? { width: '100%' }
                : width === 'auto'
                    ? {}
                    : { width };

        return (
            <Modal
                visible={visible}
                transparent
                statusBarTranslucent
                animationType="none"
                onRequestClose={closeModal}
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    style={[styles.flex]}
                >
                    {/* Backdrop */}
                    <Pressable
                        style={[styles.backdrop]}
                        onPress={!disableBackdropClose ? closeModal : undefined}
                    >
                        <Animated.View
                            style={[
                                styles.backdrop,
                                { backgroundColor: `rgba(0,0,0,${backdropOpacity})` },
                                { opacity: fadeAnim },
                            ]}
                        />
                    </Pressable>

                    {/* Modal Content */}
                    <View style={[styles.contentWrapper, positionStyle]}>
                        <Animated.View
                            style={[
                                styles.modalContent,
                                widthStyle,
                                width === 'auto' && styles.autoWidth,
                                {
                                    opacity: fadeAnim,
                                    transform: [
                                        {
                                            translateY: fadeAnim.interpolate({
                                                inputRange: [0, 1],
                                                outputRange: [40, 0],
                                            }),
                                        },
                                    ],
                                },
                            ]}
                        >
                            {children}
                        </Animated.View>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
        );
    }
);

export default CustomModal;

const styles = StyleSheet.create({
    flex: {
        flex: 1,
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
    },
    contentWrapper: {
        flex: 1,
        alignItems: 'center',
    },
    modalContent: {
        // backgroundColor: 'red',
        borderRadius: 14,
        // padding: 16,
        // elevation: 5,
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 8,
        maxWidth: '90%',
        maxHeight: "80%",
    },
    autoWidth: {
        alignSelf: 'stretch',
        marginHorizontal: 24,
    },
});
