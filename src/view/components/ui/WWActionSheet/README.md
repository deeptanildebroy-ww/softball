# How to use WWActionSheet

import React, { useRef } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    ScrollView,
} from 'react-native';
import WWActionSheet, { WWActionSheetRef } from './WWActionSheet';
import { WWActionSheetProvider, useWWActionSheet } from './WWActionSheet/WWActionSheetProvider';

// ====== METHOD 1: Using Ref (Direct Control) ======
const DirectUsageExample: React.FC = () => {
    const actionSheetRef = useRef<WWActionSheetRef>(null);

    return (
        <View style={styles.container}>
            <TouchableOpacity
                style={styles.button}
                onPress={() => actionSheetRef.current?.show()}
            >
                <Text style={styles.buttonText}>Open Sheet (Ref Method)</Text>
            </TouchableOpacity>

            <WWActionSheet
                ref={actionSheetRef}
                gestureEnabled={true}
                closeOnTouchBackdrop={true}
                onOpen={() => console.log('Sheet opened')}
                onClose={() => console.log('Sheet closed')}
            >
                <View style={styles.sheetContent}>
                    <Text style={styles.sheetTitle}>Welcome to WWActionSheet</Text>
                    <Text style={styles.sheetDescription}>
                        Swipe down or tap outside to close
                    </Text>
                    <ScrollView style={{maxHeight:200}}>
                        <TouchableOpacity
                            style={styles.optionButton}
                            onPress={() => {
                                console.log('Option 1 selected');
                                actionSheetRef.current?.hide();
                            }}
                        >
                            <Text style={styles.optionText}>Option 1</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.optionButton}
                            onPress={() => {
                                console.log('Option 2 selected');
                                actionSheetRef.current?.hide();
                            }}
                        >
                            <Text style={styles.optionText}>Option 2</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.optionButton}
                            onPress={() => {
                                console.log('Option 2 selected');
                                actionSheetRef.current?.hide();
                            }}
                        >
                            <Text style={styles.optionText}>Option 2</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.optionButton}
                            onPress={() => {
                                console.log('Option 2 selected');
                                actionSheetRef.current?.hide();
                            }}
                        >
                            <Text style={styles.optionText}>Option 2</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.optionButton}
                            onPress={() => {
                                console.log('Option 2 selected');
                                actionSheetRef.current?.hide();
                            }}
                        >
                            <Text style={styles.optionText}>Option 2</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.optionButton}
                            onPress={() => {
                                console.log('Option 2 selected');
                                actionSheetRef.current?.hide();
                            }}
                        >
                            <Text style={styles.optionText}>Option 2</Text>
                        </TouchableOpacity>
                    </ScrollView>

                    <TouchableOpacity
                        style={[styles.optionButton, styles.cancelButton]}
                        onPress={() => actionSheetRef.current?.hide()}
                    >
                        <Text style={[styles.optionText, styles.cancelText]}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </WWActionSheet>
        </View>
    );
};

// ====== METHOD 2: Using Provider & Hook (Global Control) ======

// Custom Sheet Component
const MyCustomSheet: React.FC<{ payload?: any }> = ({ payload }) => {
    const { hide } = useWWActionSheet('my-custom-sheet');

    return (
        <View style={styles.sheetContent}>
            <Text style={styles.sheetTitle}>Custom Sheet</Text>
            {payload && (
                <Text style={styles.sheetDescription}>
                    Data: {JSON.stringify(payload)}
                </Text>
            )}

            <TouchableOpacity
                style={styles.optionButton}
                onPress={() => {
                    console.log('Action performed');
                    hide();
                }}
            >
                <Text style={styles.optionText}>Perform Action</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={[styles.optionButton, styles.cancelButton]}
                onPress={hide}
            >
                <Text style={[styles.optionText, styles.cancelText]}>Close</Text>
            </TouchableOpacity>
        </View>
    );
};

// Component using the hook
const ProviderUsageExample: React.FC = () => {
    const { show } = useWWActionSheet('my-custom-sheet');

    return (
        <View style={styles.container}>
            <TouchableOpacity
                style={styles.button}
                onPress={() => show({ message: 'Hello from provider!' })}
            >
                <Text style={styles.buttonText}>Open Sheet (Provider Method)</Text>
            </TouchableOpacity>
        </View>
    );
};

// ====== Main App Component ======
const ActionSheetExample: React.FC = () => {
    return (
        <WWActionSheetProvider
            sheets={{
                'my-custom-sheet': MyCustomSheet,
            }}
        >
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.app}>
                    <Text style={styles.header}>WWActionSheet Examples</Text>

                    <Text style={styles.sectionTitle}>Method 1: Direct Ref</Text>
                    <DirectUsageExample />

                    <Text style={styles.sectionTitle}>Method 2: Provider & Hook</Text>
                    <ProviderUsageExample />
                </View>
            </SafeAreaView>
        </WWActionSheetProvider>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    app: {
        flex: 1,
        padding: 20,
    },
    header: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 30,
        textAlign: 'center',
        color: '#333',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginTop: 20,
        marginBottom: 10,
        color: '#666',
    },
    container: {
        marginBottom: 20,
    },
    button: {
        backgroundColor: '#007AFF',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    sheetContent: {
        padding: 20,
        paddingBottom: 40,
    },
    sheetTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 10,
        color: '#333',
    },
    sheetDescription: {
        fontSize: 16,
        color: '#666',
        marginBottom: 20,
    },
    optionButton: {
        backgroundColor: '#f0f0f0',
        padding: 16,
        borderRadius: 12,
        marginBottom: 10,
        alignItems: 'center',
    },
    optionText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
    },
    cancelButton: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#ddd',
    },
    cancelText: {
        color: '#FF3B30',
    },
});

export default ActionSheetExample;