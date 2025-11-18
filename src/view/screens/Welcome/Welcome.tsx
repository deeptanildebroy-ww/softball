import React from 'react';
import { PageBackground } from '../../sections';
import { WWBlankSpace, WWButton, WWImage, WWScrollView, WWText, WWView } from '../../components';
import { AnimatedFile, ImageName } from '../../../assets';
import LottieView from 'lottie-react-native';
import { FontSize } from '../../../constants';
import { ColorName } from '../../../model';
import { hp, useStylesheet } from '../../../controller';
import { welcomeStyles } from './Style';

const Welcome = () => {
    const styles = useStylesheet(welcomeStyles);
    return (
        <PageBackground ballImage>
            <WWView safeArea={{ top: true, bottom: true }} style={styles.container}>
                <WWScrollView>
                    <WWView style={styles.itemContainer}>
                    <WWBlankSpace height={hp(15)} />
                    <WWText style={styles.headreText}>Optimize.{"\n"}Compete.{"\n"}Win Together.</WWText>
                    <WWBlankSpace height={hp(1)} />
                    <WWView style={styles.bodyContainer}>
                        <WWText style={styles.bodyText}>Welcome to the Softball Flex/DP Training Simulator. Create your line-up, save starting line-ups, and master all of the nuances of the Flex/DP rule.</WWText>
                    </WWView>
                    <WWBlankSpace height={hp(2)} />
                    <WWButton
                        type='outline'
                        label="CREATE YOUR LINE-UP"
                        rightIcon={<LottieView style={{ height: 30, width: 40 }} source={AnimatedFile.BlueArrow} autoPlay loop />}
                        onPress={() => { }}
                    />
                    <WWBlankSpace height={hp(2)} />
                    <WWButton
                        type='outline'
                        label="USE MOCK LINE UP"
                        rightIcon={<LottieView style={{ height: 30, width: 40 }} source={AnimatedFile.BlueArrow} autoPlay loop />}
                        onPress={() => { }}
                    />
                    <WWBlankSpace height={hp(2)} />
                    <WWButton
                        label="LOAD A PREVIOUS SAVE LINE-UP"
                        rightIcon={<LottieView style={{ height: 30, width: 40 }} source={AnimatedFile.WhiteArrow} autoPlay loop />}
                        onPress={() => { }}
                    />
                    <WWBlankSpace height={hp(2)} />
                    <WWText style={styles.bottomText}>VIEW TUTORIAL</WWText>
                    <WWBlankSpace height={hp(2)} />
                    <WWText style={styles.bottomText}>VIEW STRATEGY VIDEOS</WWText>
                    <WWBlankSpace height={hp(2)} />
                    <WWText style={styles.bottomText}>VIEW DP/FLEX RULES</WWText>
                    <WWBlankSpace height={hp(2)} />
                    </WWView>
                </WWScrollView>
            </WWView>
        </PageBackground>
    );
};

export default Welcome;
