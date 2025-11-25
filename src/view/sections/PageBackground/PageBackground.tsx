import React from 'react';
import {
    ImageSourcePropType,
    StatusBar,
    SafeAreaView,
    StatusBarStyle,
    StyleProp,
    StyleSheet,
    View,
    ViewStyle,
} from 'react-native';
import { WWAnimatedView, WWImage, WWImageBackground, WWImageBackgroundProps, WWView } from '../../components';
import { ImageName } from '../../../assets';

// Omit both 'style' AND 'defaultSource' to avoid type conflicts
export interface PageBackgroundProps extends Omit<WWImageBackgroundProps, 'style' | 'defaultSource'> {
    /**
     * Use SafeAreaView wrapper (iOS notch/Android cutout handling)
     * @default true
     */
    useSafeArea?: boolean;

    /**
     * StatusBar style
     * @default 'light-content'
     */
    statusBarStyle?: StatusBarStyle;

    /**
     * Hide StatusBar
     * @default false
     */
    hideStatusBar?: boolean;

    /**
     * Background color (visible before image loads or as fallback)
     * @default '#FFFFFF'
     */
    backgroundColor?: string;

    /**
     * Default background image when no source is provided
     */
    defaultSource?: ImageSourcePropType;

    // for show the different image
    isHeadreFooterImage?: boolean;

    /**
     * Style for the page container (outer wrapper)
     */
    pageStyle?: StyleProp<ViewStyle>;

    /**
     * Style for the content wrapper (inner container)
     */
    contentStyle?: StyleProp<ViewStyle>;

    /**
     * Ball/decoration image to display in bottom right
     */
    ballImage?: boolean;

    /**
     * Size of the ball image
     * @default 100
     */
    ballSize?: number;

    /**
     * Bottom offset for ball image
     * @default 0
     */
    ballBottom?: number;

    /**
     * Right offset for ball image
     * @default 0
     */
    ballRight?: number;
}

export const PageBackground: React.FC<PageBackgroundProps> = ({
    children,
    useSafeArea = true,
    statusBarStyle = 'light-content',
    hideStatusBar = false,
    backgroundColor = '#FFFFFF',
    isHeadreFooterImage = false,
    defaultSource = ImageName.WelcomeScreenBG,
    source,
    containerStyle,
    resizeMode = 'cover',
    pageStyle,
    contentStyle,
    ballImage,
    ballSize = 350,
    ballBottom = 0,
    ballRight = -125,
    ...wwImageBackgroundProps
}) => {
    const resolvedSource = source || isHeadreFooterImage ? defaultSource : ImageName.PageBackground;
    // As Directed by Sukanta Da for the Ball Overlaping Problem I have the replace SafeAreaView from React Native safe area content to SafeAreaView from React Native
    const Wrapper = useSafeArea ? View : View;

    return (
        <WWView style={[styles.container, pageStyle]} safeArea={{ top: false }}>
            {/* <StatusBar
                barStyle={statusBarStyle}
                hidden={hideStatusBar}
                translucent
                backgroundColor="transparent"
            /> */}

            <WWImageBackground
                source={resolvedSource}
                resizeMode={resizeMode}
                containerStyle={[
                    styles.backgroundContainer,
                    { backgroundColor },
                    containerStyle
                ]}
                {...wwImageBackgroundProps}
            >
                <Wrapper style={[styles.safeArea, contentStyle]}>
                    {children}
                </Wrapper>

                {/* Ball Image - Bottom Right */}
                {ballImage && (
                    <WWAnimatedView>
                        <WWImage
                            source={ImageName.Ball}
                            width={ballSize}
                            height={ballSize}
                            containerStyle={{
                                position: 'absolute',
                                bottom: ballBottom,
                                right: ballRight
                            }}
                            resizeMode="contain"
                        />
                    </WWAnimatedView>
                )}
            </WWImageBackground>
        </WWView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    backgroundContainer: {
        flex: 1,
        // backgroundColor:"blue"
    },
    safeArea: {
        flex: 1,
        // backgroundColor:"red",
    },
});

export default PageBackground;



// // Basic Usage
// <PageBackground source={{ uri: 'https://example.com/bg.jpg' }}>
//   <Text>Your content here</Text>
// </PageBackground>

// // With Default Background
// <PageBackground
//   defaultSource={ImageName.DefaultPageBackground}
//   backgroundColor="#1a1a1a"
// >
//   <ScrollView>
//     <Text>Content</Text>
//   </ScrollView>
// </PageBackground>

// // With Custom Styling
// <PageBackground
//   source={{ uri: 'https://example.com/bg.jpg' }}
//   backgroundColor="#2c3e50"
//   fallbackSource={ImageName.NoImageAvaiable}
// >
//   <LoginForm />
// </PageBackground>

// // With Blur or Overlay
// <PageBackground
//   source={{ uri: 'https://example.com/bg.jpg' }}
//   blurRadius={10}
//   imageStyle={{ opacity: 0.7 }}
// >
//   <View style={{ backgroundColor: 'rgba(0,0,0,0.3)', flex: 1 }}>
//     <Text>Overlayed content</Text>
//   </View>
// </PageBackground>
