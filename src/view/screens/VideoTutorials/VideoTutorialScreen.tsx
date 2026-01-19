import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { PageBackground, Header } from '../../sections';
import { WWText, WWView, WWBlankSpace } from '../../components';
import { useStylesheet, hp } from '../../../controller';
import { ColorName, useColor } from '../../../model';
import { FontSize } from '../../../constants';
import { FontFamily } from '../../../assets/fonts';
import WWVideoPlayer from '../../components/ui/WWVideoPlayer';
import { VideoFile } from '../../../assets';
import { useNavigation } from '@react-navigation/native';

const VideoTutorialScreen: React.FC = () => {
  const color = useColor();
  const navigation = useNavigation();
  const [playingVideoId, setPlayingVideoId] = React.useState<string | null>(null);

  return (
    <PageBackground>
      <Header title="Strategy Videos" isBack={true} backPress={() => navigation.goBack()} />

      <WWView safeArea={{ bottom: true }} style={{ flex: 1 }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 30 }}
        >
          {/* Introduction */}
          <WWView style={{ paddingHorizontal: 16, paddingTop: 20 }}>
            <WWText
              color={color[ColorName.primaryIndigo100]}
              size={FontSize.Size.large_1x}
              family={FontFamily.INTER.BOLD}
            >
              Learn Softball Rules
            </WWText>
            <WWBlankSpace height={hp(1)} />
            <WWText
              color={color[ColorName.grey1]}
              family={FontFamily.INTER.MEDIUM}
              size={FontSize.Size.small_2x}
            >
              Watch these videos to help with your lineup management.
            </WWText>
          </WWView>

          <WWBlankSpace height={hp(3)} />

          {/* Video 1 */}
          <WWView style={styles.videoSection}>
            <WWView style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
              <WWText
                color={color[ColorName.black]}
                size={FontSize.Size.medium_2x}
                family={FontFamily.INTER.BOLD}
              >
                Video 1: Basic Flex/DP Substitution Rules
              </WWText>
            </WWView>

            <WWView>
              <WWVideoPlayer
                source={VideoFile.Video1}
                title="Click play to start"
                videoId="video1"
                currentPlayingId={playingVideoId}
                onPlay={(id) => setPlayingVideoId(id)}
              />
            </WWView>

            <WWView style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
              <WWText color={color[ColorName.grey2]} size={FontSize.Size.small_2x}>
                {/* Learn the basic flex/DP substitution rules for 10-player lineups. */}
              </WWText>
            </WWView>
          </WWView>

          <WWBlankSpace height={hp(2)} />

          {/* Video 2 */}
          <WWView style={styles.videoSection}>
            <WWView style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
              <WWText
                color={color[ColorName.black]}
                size={FontSize.Size.medium_2x}
                family={FontFamily.INTER.BOLD}
              >
                Video 2: How & Why to Create a OP
              </WWText>
            </WWView>

            <WWVideoPlayer
              source={VideoFile.Video2}
              title="Click play to start"
              videoId="video2"
              currentPlayingId={playingVideoId}
              onPlay={(id) => setPlayingVideoId(id)}
            />

            <WWView style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
              <WWText color={color[ColorName.grey2]} size={FontSize.Size.small_2x}>
                {/* Learn how to create an OP using flex/DP substitution rules. */}
              </WWText>
            </WWView>
          </WWView>

          <WWBlankSpace height={hp(2)} />

          {/* Video 3 */}
          <WWView style={styles.videoSection}>
            <WWView style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
              <WWText
                color={color[ColorName.black]}
                size={FontSize.Size.medium_2x}
                family={FontFamily.INTER.BOLD}
              >
                Video 3: When You Have A Pitcher Who can Hit
              </WWText>
            </WWView>

            <WWVideoPlayer
              source={VideoFile.Video3}
              title="Click play to start"
              videoId="video3"
              currentPlayingId={playingVideoId}
              onPlay={(id) => setPlayingVideoId(id)}
            />

            <WWView style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
              <WWText color={color[ColorName.grey2]} size={FontSize.Size.small_2x}>
                
              </WWText>
            </WWView>
          </WWView>

          <WWBlankSpace height={hp(2)} />

          {/* Video 4 */}
          <WWView style={styles.videoSection}>
            <WWView style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
              <WWText
                color={color[ColorName.black]}
                size={FontSize.Size.medium_2x}
                family={FontFamily.INTER.BOLD}
              >
                Video 4: {'(Part 2)'} When You Have a Pitcher Who can Hit
              </WWText>
            </WWView>

            <WWVideoPlayer
              source={VideoFile.Video4}
              title="Click play to start"
              videoId="video4"
              currentPlayingId={playingVideoId}
              onPlay={(id) => setPlayingVideoId(id)}
            />

            <WWView style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
              <WWText color={color[ColorName.grey2]} size={FontSize.Size.small_2x}>
                
              </WWText>
            </WWView>
          </WWView>

        </ScrollView>
      </WWView>
    </PageBackground>
  );
};

const styles = StyleSheet.create({
  videoSection: {
    backgroundColor: 'white',
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
});

export default VideoTutorialScreen;
