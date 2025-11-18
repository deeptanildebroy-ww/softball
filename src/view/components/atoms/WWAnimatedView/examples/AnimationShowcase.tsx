// examples/AnimationShowcase.tsx
import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    Dimensions,
    Switch,
    Alert
} from 'react-native';
import WWAnimatedView from '../components/WWAnimatedView';
import GestureAnimatedView from '../components/GestureAnimatedView';
import { WWAnimationType } from '../types/animation.types';
import { getAnimationsByCategory, calculateStaggerDelay } from '../utils/animation.utils';
import { AnimationBuilder } from '../utils/AnimationBuilder';
import { ANIMATION_PRESETS } from '../presets/AnimationPresets';

const { width: screenWidth } = Dimensions.get('window');

/**
 * Showcase component demonstrating various animation capabilities
 */
const AnimationShowcase: React.FC = () => {
    const [selectedAnimation, setSelectedAnimation] = useState<WWAnimationType>('fadeIn');
    const [selectedCategory, setSelectedCategory] = useState<'entrance' | 'exit' | 'special'>('entrance');
    const [shouldExit, setShouldExit] = useState(false);
    const [useStagger, setUseStagger] = useState(false);
    const [showGesture, setShowGesture] = useState(false);
    const [animationKey, setAnimationKey] = useState(0);
    const [isLooping, setIsLooping] = useState(false);
    
    // Animation categories
    const entranceAnimations = getAnimationsByCategory();
    const exitAnimations = getAnimationsByCategory();
    const specialAnimations = getAnimationsByCategory();
    
    const currentAnimations =
        selectedCategory === 'entrance'
            ? entranceAnimations
            : selectedCategory === 'exit'
            ? exitAnimations
            : specialAnimations;

    // Trigger animation restart
    const restartAnimation = () => {
        setAnimationKey(prev => prev + 1);
        setShouldExit(false);
    };

    // Handle exit animation
    const triggerExit = () => {
        setShouldExit(true);
        setTimeout(() => {
            setShouldExit(false);
            setAnimationKey(prev => prev + 1);
        }, 1000);
    };

    // Demo components
    const DemoBox = ({ index = 0 }: { index?: number }) => (
        <View style={[styles.demoBox, { backgroundColor: `hsl(${index * 60}, 70%, 60%)` }]}>
            <Text style={styles.demoText}>Demo {index + 1}</Text>
        </View>
    );

    const renderAnimationButton = (animation: WWAnimationType, index: number) => (
        <TouchableOpacity
            key={animation}
            style={[
                styles.animationButton,
                selectedAnimation === animation && styles.selectedButton
            ]}
            onPress={() => {
                setSelectedAnimation(animation);
                restartAnimation();
            }}
        >
            <Text style={[
                styles.buttonText,
                selectedAnimation === animation && styles.selectedButtonText
            ]}>
                {animation}
            </Text>
        </TouchableOpacity>
    );

    const renderCategoryButton = (category: 'entrance' | 'exit' | 'special') => (
        <TouchableOpacity
            key={category}
            style={[
                styles.categoryButton,
                selectedCategory === category && styles.selectedCategoryButton
            ]}
            onPress={() => {
                setSelectedCategory(category);
                if (category === 'entrance') {
                    setSelectedAnimation('fadeIn');
                } else if (category === 'exit') {
                    setSelectedAnimation('fadeOut');
                } else {
                    setSelectedAnimation('pulse');
                }
                restartAnimation();
            }}
        >
            <Text style={[
                styles.categoryText,
                selectedCategory === category && styles.selectedCategoryText
            ]}>
                {category.charAt(0).toUpperCase() + category.slice(1)}
            </Text>
        </TouchableOpacity>
    );

    const renderStaggeredExample = () => (
        <View style={styles.staggerContainer}>
            <Text style={styles.sectionTitle}>Staggered Animation Example</Text>
            {[0, 1, 2, 3].map((index) => (
                <WWAnimatedView
                    key={`stagger-${animationKey}-${index}`}
                    type={selectedAnimation}
                    delay={calculateStaggerDelay(index, 100)}
                    shouldExit={shouldExit}
                    onExitComplete={() => index === 3 && restartAnimation()}
                >
                    <DemoBox index={index} />
                </WWAnimatedView>
            ))}
        </View>
    );

    const renderGestureExample = () => (
        <View style={styles.gestureContainer}>
            <Text style={styles.sectionTitle}>Gesture Animation Example</Text>
            <GestureAnimatedView
                key={`gesture-${animationKey}`}
                enablePan
                enablePinch
                style={styles.gestureBox}
            >
                <DemoBox />
            </GestureAnimatedView>
            <Text style={styles.gestureHint}>
                Try pinching, rotating, or dragging the box above!
            </Text>
        </View>
    );

    const renderPresetExample = () => {
        const presetNames = Object.keys(ANIMATION_PRESETS);
        return (
            <View style={styles.presetContainer}>
                <Text style={styles.sectionTitle}>Animation Presets</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {presetNames.map((presetName) => (
                        <TouchableOpacity
                            key={presetName}
                            style={styles.presetButton}
                            onPress={() => {
                                Alert.alert(
                                    'Preset Info',
                                    `This would demonstrate the ${presetName} preset configuration`
                                );
                            }}
                        >
                            <Text style={styles.presetText}>{presetName}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>
        );
    };

    const renderBuilderExample = () => {
        const customAnimation = AnimationBuilder
            .create()
            .fadeIn()
            .slideInRight()
            .withDuration(800)
            .withEasing('bounce')
            .build();

        return (
            <View style={styles.builderContainer}>
                <Text style={styles.sectionTitle}>Animation Builder Example</Text>
                <TouchableOpacity
                    style={styles.builderButton}
                    onPress={() => {
                        Alert.alert(
                            'Builder Demo',
                            'This demonstrates a custom animation built with AnimationBuilder'
                        );
                    }}
                >
                    <Text style={styles.builderButtonText}>Try Builder Animation</Text>
                </TouchableOpacity>
            </View>
        );
    };

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>WWAnimatedView Showcase</Text>
                <Text style={styles.subtitle}>Explore different animation types and configurations</Text>
            </View>

            {/* Category Selection */}
            <View style={styles.categoryContainer}>
                <Text style={styles.sectionTitle}>Animation Categories</Text>
                <View style={styles.categoryRow}>
                    {(['entrance', 'exit', 'special'] as const).map(renderCategoryButton)}
                </View>
            </View>

            {/* Animation Selection */}
            <View style={styles.animationContainer}>
                <Text style={styles.sectionTitle}>
                    {selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)} Animations
                </Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={styles.animationRow}>
                        {currentAnimations.map(renderAnimationButton)}
                    </View>
                </ScrollView>
            </View>

            {/* Controls */}
            <View style={styles.controlsContainer}>
                <Text style={styles.sectionTitle}>Controls</Text>
                
                <View style={styles.controlRow}>
                    <Text style={styles.controlLabel}>Use Stagger:</Text>
                    <Switch
                        value={useStagger}
                        onValueChange={setUseStagger}
                        trackColor={{ false: '#767577', true: '#81b0ff' }}
                        thumbColor={useStagger ? '#f5dd4b' : '#f4f3f4'}
                    />
                </View>

                <View style={styles.controlRow}>
                    <Text style={styles.controlLabel}>Show Gesture Demo:</Text>
                    <Switch
                        value={showGesture}
                        onValueChange={setShowGesture}
                        trackColor={{ false: '#767577', true: '#81b0ff' }}
                        thumbColor={showGesture ? '#f5dd4b' : '#f4f3f4'}
                    />
                </View>

                <View style={styles.controlRow}>
                    <Text style={styles.controlLabel}>Loop Animation:</Text>
                    <Switch
                        value={isLooping}
                        onValueChange={setIsLooping}
                        trackColor={{ false: '#767577', true: '#81b0ff' }}
                        thumbColor={isLooping ? '#f5dd4b' : '#f4f3f4'}
                    />
                </View>

                <View style={styles.buttonRow}>
                    <TouchableOpacity style={styles.actionButton} onPress={restartAnimation}>
                        <Text style={styles.actionButtonText}>Restart</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionButton} onPress={triggerExit}>
                        <Text style={styles.actionButtonText}>Trigger Exit</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Main Demo */}
            <View style={styles.demoContainer}>
                <Text style={styles.sectionTitle}>
                    Current Animation: {selectedAnimation}
                </Text>
                
                {useStagger ? (
                    renderStaggeredExample()
                ) : (
                    <WWAnimatedView
                        key={`main-${animationKey}`}
                        type={selectedAnimation}
                        shouldExit={shouldExit}
                        loop={isLooping}
                        onStart={() => console.log('Animation started')}
                        onComplete={() => console.log('Animation completed')}
                        onExitStart={() => console.log('Exit animation started')}
                        onExitComplete={() => console.log('Exit animation completed')}
                        style={styles.mainDemo}
                    >
                        <DemoBox />
                    </WWAnimatedView>
                )}
            </View>

            {/* Gesture Demo */}
            {showGesture && renderGestureExample()}

            {/* Presets Demo */}
            {renderPresetExample()}

            {/* Builder Demo */}
            {renderBuilderExample()}

            {/* Footer */}
            <View style={styles.footer}>
                <Text style={styles.footerText}>
                    WWAnimatedView provides 30+ animation types with full customization
                </Text>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    header: {
        padding: 20,
        alignItems: 'center',
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 5,
    },
    subtitle: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
        marginBottom: 15,
    },
    categoryContainer: {
        padding: 20,
        backgroundColor: '#fff',
        marginTop: 10,
    },
    categoryRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
    },
    categoryButton: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        backgroundColor: '#f0f0f0',
        borderRadius: 20,
        minWidth: 80,
        alignItems: 'center',
    },
    selectedCategoryButton: {
        backgroundColor: '#007AFF',
    },
    categoryText: {
        fontSize: 14,
        color: '#333',
        fontWeight: '500',
    },
    selectedCategoryText: {
        color: '#fff',
    },
    animationContainer: {
        padding: 20,
        backgroundColor: '#fff',
        marginTop: 10,
    },
    animationRow: {
        flexDirection: 'row',
        paddingHorizontal: 10,
    },
    animationButton: {
        paddingHorizontal: 15,
        paddingVertical: 8,
        backgroundColor: '#f8f8f8',
        borderRadius: 15,
        marginHorizontal: 5,
        borderWidth: 1,
        borderColor: '#e0e0e0',
    },
    selectedButton: {
        backgroundColor: '#007AFF',
        borderColor: '#007AFF',
    },
    buttonText: {
        fontSize: 12,
        color: '#333',
        fontWeight: '500',
    },
    selectedButtonText: {
        color: '#fff',
    },
    controlsContainer: {
        padding: 20,
        backgroundColor: '#fff',
        marginTop: 10,
    },
    controlRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    controlLabel: {
        fontSize: 16,
        color: '#333',
        fontWeight: '500',
    },
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginTop: 10,
    },
    actionButton: {
        paddingHorizontal: 30,
        paddingVertical: 12,
        backgroundColor: '#34C759',
        borderRadius: 8,
        minWidth: 100,
        alignItems: 'center',
    },
    actionButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    demoContainer: {
        padding: 20,
        backgroundColor: '#fff',
        marginTop: 10,
        alignItems: 'center',
    },
    mainDemo: {
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 120,
    },
    demoBox: {
        width: 80,
        height: 80,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    demoText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
    },
    staggerContainer: {
        alignItems: 'center',
        minHeight: 200,
    },
    gestureContainer: {
        padding: 20,
        backgroundColor: '#fff',
        marginTop: 10,
        alignItems: 'center',
    },
    gestureBox: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    gestureHint: {
        fontSize: 14,
        color: '#666',
        marginTop: 15,
        textAlign: 'center',
        fontStyle: 'italic',
    },
    presetContainer: {
        padding: 20,
        backgroundColor: '#fff',
        marginTop: 10,
    },
    presetButton: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        backgroundColor: '#FF9500',
        borderRadius: 8,
        marginHorizontal: 5,
        alignItems: 'center',
        justifyContent: 'center',
    },
    presetText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    builderContainer: {
        padding: 20,
        backgroundColor: '#fff',
        marginTop: 10,
        alignItems: 'center',
    },
    builderButton: {
        paddingHorizontal: 30,
        paddingVertical: 15,
        backgroundColor: '#FF3B30',
        borderRadius: 8,
        alignItems: 'center',
    },
    builderButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    footer: {
        padding: 20,
        backgroundColor: '#fff',
        marginTop: 10,
        alignItems: 'center',
        marginBottom: 30,
    },
    footerText: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        fontStyle: 'italic',
    },
});

export default AnimationShowcase;
