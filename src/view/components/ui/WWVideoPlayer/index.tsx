import React, { useRef, useState, useEffect } from 'react';
import { StyleSheet, View, useWindowDimensions, Modal, StatusBar, BackHandler, TouchableOpacity, Text } from 'react-native';
import Video, { VideoRef, OnLoadData } from 'react-native-video';
import { ReactVideoSource } from 'react-native-video';

interface WWVideoPlayerProps {
    source: ReactVideoSource;
    style?: any;
    title?: string;
    videoId?: string;
    currentPlayingId?: string | null;
    onPlay?: (videoId: string) => void;
}

const WWVideoPlayer: React.FC<WWVideoPlayerProps> = ({ source, style, videoId, currentPlayingId, onPlay }) => {
    // 1. Get dimensions
    const { width: windowWidth } = useWindowDimensions();
    const videoRef = useRef<VideoRef>(null);
    const [paused, setPaused] = useState(true);
    const [isFullscreen, setIsFullscreen] = useState(false);

    // 2. Handle Android Back Button in Fullscreen
    useEffect(() => {
        const backAction = () => {
            if (isFullscreen) {
                toggleFullscreen();
                return true;
            }
            return false;
        };
        const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
        return () => backHandler.remove();
    }, [isFullscreen]);

    // Handle pausing when another video starts playing
    useEffect(() => {
        if (videoId && currentPlayingId && currentPlayingId !== videoId) {
            setPaused(true);
        }
    }, [currentPlayingId, videoId]);

    const handleEnd = () => {
        setPaused(true);
        videoRef.current?.seek(0);
        if (isFullscreen) toggleFullscreen();
    };

    const toggleFullscreen = () => {
        if (isFullscreen) {
            setIsFullscreen(false);
            StatusBar.setHidden(false);
        } else {
            setIsFullscreen(true);
            StatusBar.setHidden(true);
        }
    };

    // 3. Define Player Size
    // Default mode: width = screen width (or parent), height = 16:9 aspect ratio
    // We use a container View with specific dimensions to constrain the video.
    const defaultHeight = windowWidth * 0.5625; // 16:9 ratio

    // 4. Render Video Component (Native Controls Enabled)
    const renderVideo = () => (
        <Video
            controls={true} // Use Native Controls
            ref={videoRef}
            source={source}
            style={styles.video} // Absolute fill ensures it fits the parent container
            paused={paused}
            muted={false}
            resizeMode="contain"
            onEnd={handleEnd}
            repeat={false}
            // Note: Native controls handle play/pause/seek internally
            // but we sync 'paused' state for programmatic control if needed
            onPlaybackRateChange={(data) => {
                const isPaused = data.playbackRate === 0;
                setPaused(isPaused);
                if (!isPaused && onPlay && videoId) {
                    onPlay(videoId);
                }
            }}
            onError={(error) => console.error('Video Error:', error)}
        />
    );

    // 5. Fullscreen Logic (Modal)
    if (isFullscreen) {
        return (
            <Modal
                visible={true}
                transparent={false}
                animationType="fade"
                onRequestClose={toggleFullscreen}
            >
                <View style={styles.fullscreenContainer}>
                    {renderVideo()}

                    {/* Optional: Custom Close Button for iOS/Android if native controls hide it */}
                    {/* <TouchableOpacity style={styles.closeButton} onPress={toggleFullscreen}>
                        <Text style={styles.closeText}>✕</Text>
                    </TouchableOpacity> */}
                </View>
            </Modal>
        );
    }

    // 6. Default Inline Logic
    return (
        <View style={[styles.container, { width: '100%', height: defaultHeight }, style]}>
            {renderVideo()}

            {/* Custom Fullscreen Trigger Overlay */}
            {/* Native controls often don't have a fullscreen button, so we add a transparent overlay or specific button */}
            {/* Since you wanted ONLY native controls, we typically assume the user rotates the device or we provide a separate button below */}
            {/* <TouchableOpacity style={styles.fsButtonOverlay} onPress={toggleFullscreen}>
                <Text style={styles.fsIcon}>⤢</Text>
            </TouchableOpacity> */}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: 'black',
        // 'overflow: hidden' ensures video doesn't bleed out if calculations are slightly off
        overflow: 'hidden',
        borderRadius: 8, // Optional: nice aesthetic for inline video
    },
    fullscreenContainer: {
        flex: 1,
        backgroundColor: 'black',
        justifyContent: 'center',
    },
    video: {
        // Crucial: Video fills its parent (container or modal)
        width: '100%',
        height: '100%',
    },
    // Floating Fullscreen Button (optional if native controls lack it)
    fsButtonOverlay: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: 'rgba(0,0,0,0.5)',
        padding: 8,
        borderRadius: 4,
        zIndex: 100, // Ensure it's above the video
    },
    fsIcon: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
    closeButton: {
        position: 'absolute',
        top: 20,
        right: 20,
        backgroundColor: 'rgba(0,0,0,0.5)',
        padding: 10,
        borderRadius: 20,
        zIndex: 100,
    },
    closeText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
    }
});

export default WWVideoPlayer;
