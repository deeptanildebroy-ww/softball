// components/ui/DPFlexPromptOverlay.tsx
import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Animated } from 'react-native';
import { useColor } from '../../../../model';
import { FontFamily } from '../../../../assets/fonts';
import { WWView } from '../../atoms';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface DPFlexPromptOverlayProps {
  visible: boolean;
  type: 'needFLEX' | 'needDP';
  onAddPress: () => void;
  onDismiss: () => void;
}

const DPFlexPromptOverlay: React.FC<DPFlexPromptOverlayProps> = ({
    visible,
    type,
    onAddPress,
    onDismiss
}) => {
    const color = useColor();
    const { top } = useSafeAreaInsets();

    if (!visible) return null;

    const message = type === 'needFLEX'
        ? 'DP added successfully! Add FLEX to complete your 10-player lineup.'
        : 'FLEX added successfully! Add DP to complete your 10-player lineup.';

    const buttonText = type === 'needFLEX' ? 'Add FLEX' : 'Add DP';
    const bgColor = type === 'needFLEX' ? '#FF9500' : '#2B42D4';

    return (
        <View style={[styles.overlay, { top: top + 20 }]}>
            <View style={styles.centeredContainer}>
                <View style={[styles.banner, { backgroundColor: bgColor }]}>
                    <View style={styles.content}>
                        <Text style={styles.message}>{message}</Text>

                        <View style={styles.buttonRow}>
                            <TouchableOpacity
                                style={[styles.button, styles.addButton]}
                                onPress={onAddPress}
                            >
                                <Text style={styles.addButtonText}>{buttonText}</Text>
                            </TouchableOpacity>

                            {/* <TouchableOpacity
                                style={[styles.button, styles.dismissButton]}
                                onPress={onDismiss}
                            >
                                <Text style={styles.dismissButtonText}>Later</Text>
                            </TouchableOpacity> */}
                        </View>
                    </View>

                    {/* <TouchableOpacity style={styles.closeIcon} onPress={onDismiss}>
                        <Text style={styles.closeText}>✕</Text>
                    </TouchableOpacity> */}
                </View>
            </View>
        </View>
    );
};
const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 1000,
    elevation: 1000,
    alignItems: 'center', // Centers children horizontally
  },
  centeredContainer: {
    width: 340,
    maxWidth: '90%', // Responsive on smaller screens
  },
  banner: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12, // Add rounded corners
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  content: {
    flex: 1,
    paddingRight: 10,
  },
  message: {
    color: 'white',
    fontSize: 14,
    fontFamily: FontFamily.INTER.MEDIUM,
    marginBottom: 12,
    lineHeight: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    minWidth: 80,
    alignItems: 'center',
  },
  addButton: {
    backgroundColor: 'white',
  },
  addButtonText: {
    color: '#2B42D4',
    fontSize: 13,
    fontFamily: FontFamily.INTER.BOLD,
  },
  dismissButton: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: 'white',
  },
  dismissButtonText: {
    color: 'white',
    fontSize: 13,
    fontFamily: FontFamily.INTER.SEMI_BOLD,
  },
  closeIcon: {
    padding: 8,
  },
  closeText: {
    color: 'white',
    fontSize: 20,
    fontFamily: FontFamily.INTER.BOLD,
  },
});


export default DPFlexPromptOverlay;
