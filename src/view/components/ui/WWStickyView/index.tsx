import React, { ReactNode, useRef } from 'react';
import {
    StyleSheet,
    Animated,
    View,
    useWindowDimensions,
} from 'react-native';

type PositionType = 'left' | 'center' | 'right';

export interface WWStickyViewProps {
    // Header props (OPTIONAL)
    headerComponent?: ReactNode;
    headerExpandedHeight?: number;
    headerCollapsedHeight?: number;

    // Animated floating component props (optional - can be image or any view)
    animatedComponent?: ReactNode;
    animatedSize?: number;
    animatedSmallSize?: number;
    animatedExpandedPosition?: PositionType;
    animatedCollapsedPosition?: PositionType;

    // Body/Data props
    data: any[];
    renderItem: (info: { item: any; index: number }) => React.ReactElement | null;
    keyExtractor?: (item: any, index: number) => string;

    // Style props
    backgroundColor?: string;
    contentPaddingHorizontal?: number;
}

export const WWStickyView: React.FC<WWStickyViewProps> = ({
    headerComponent,
    headerExpandedHeight = 200,
    headerCollapsedHeight = 70,
    animatedComponent,
    animatedSize = 120,
    animatedSmallSize = 40,
    animatedExpandedPosition = 'center',
    animatedCollapsedPosition = 'left',
    data,
    renderItem,
    keyExtractor,
    backgroundColor = '#fff',
    contentPaddingHorizontal = 20,
}) => {
    const scrollY = useRef(new Animated.Value(0)).current;
    const { width } = useWindowDimensions();

    // Header height animation (only if header exists)
    const headerHeight = headerComponent ? scrollY.interpolate({
        inputRange: [0, headerExpandedHeight - headerCollapsedHeight],
        outputRange: [headerExpandedHeight, headerCollapsedHeight],
        extrapolate: 'clamp',
    }) : 0;

    // Animated component size
    const componentAnimatedSize = scrollY.interpolate({
        inputRange: [0, headerExpandedHeight - headerCollapsedHeight],
        outputRange: [animatedSize, animatedSmallSize],
        extrapolate: 'clamp',
    });

    // Animated component top position
    const componentTop = scrollY.interpolate({
        inputRange: [0, headerExpandedHeight - headerCollapsedHeight],
        outputRange: [
            headerComponent
                ? headerExpandedHeight - animatedSize / 2
                : animatedSize / 2,
            headerComponent
                ? headerCollapsedHeight / 2 - animatedSmallSize / 2
                : animatedSmallSize / 2,
        ],
        extrapolate: 'clamp',
    });

    // Calculate left position based on position type
    const getPositionValue = (position: PositionType, size: number) => {
        switch (position) {
            case 'left':
                return 16;
            case 'center':
                return width / 2 - size / 2;
            case 'right':
                return width - size - 16;
            default:
                return 16;
        }
    };

    // Animated component left position
    const componentLeft = scrollY.interpolate({
        inputRange: [0, headerExpandedHeight - headerCollapsedHeight],
        outputRange: [
            getPositionValue(animatedExpandedPosition, animatedSize),
            getPositionValue(animatedCollapsedPosition, animatedSmallSize),
        ],
        extrapolate: 'clamp',
    });

    // Calculate padding top based on whether header exists
    const contentPaddingTop = headerComponent
        ? headerExpandedHeight + (animatedComponent ? animatedSize / 2 : 0)
        : (animatedComponent ? animatedSize + 20 : 20);

    return (
        <View style={[styles.container, { backgroundColor }]}>
            {/* Animated Header (only if provided) */}
            {headerComponent && (
                <Animated.View style={[styles.header, { height: headerHeight }]}>
                    {headerComponent}
                </Animated.View>
            )}

            {/* Animated Component (optional - can be any component) */}
            {animatedComponent && (
                <Animated.View
                    style={[
                        styles.animatedContainer,
                        {
                            width: componentAnimatedSize,
                            height: componentAnimatedSize,
                            top: componentTop,
                            left: componentLeft,
                        },
                    ]}
                >
                    {animatedComponent}
                </Animated.View>
            )}

            {/* Animated FlatList */}
            <Animated.FlatList
                data={data}
                renderItem={renderItem}
                keyExtractor={keyExtractor || ((item, index) => index.toString())}
                contentContainerStyle={{
                    paddingTop: contentPaddingTop,
                    paddingHorizontal: contentPaddingHorizontal,
                }}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: false }
                )}
                scrollEventThrottle={16}
                showsVerticalScrollIndicator={false}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        position: 'absolute',
        width: '100%',
        zIndex: 1,
        overflow: 'hidden',
    },
    animatedContainer: {
        position: 'absolute',
        zIndex: 2,
        overflow: 'hidden',
    },
});




// usage 
// import React from 'react';
// import { View, Text, Image, StyleSheet } from 'react-native';
// import { WWStickyView } from './WWStrickyView';

// const ProfilePage: React.FC = () => {
//     const data = [
//         { id: '1', title: 'Profile Performance', type: 'section' },
//         { id: '2', posts: '18', engagement: '7.8%', views: '1.2K', type: 'stats' },
//     ];

//     const HeaderComponent = (
//         <Image
//             source={{
//                 uri: 'https://images.unsplash.com/photo-1522199710521-72d69614c702',
//             }}
//             style={styles.coverImage}
//             resizeMode="cover"
//         />
//     );

//     const AnimatedComponent = (
//         <Image
//             source={{ uri: 'https://i.pravatar.cc/150?img=32' }}
//             style={styles.profileImage}
//         />
//     );

//     const renderItem = ({ item }: any) => {
//         if (item.type === 'section') {
//             return <Text style={styles.sectionTitle}>{item.title}</Text>;
//         }

//         if (item.type === 'stats') {
//             return (
//                 <View style={styles.performanceContainer}>
//                     <View style={styles.performanceCard}>
//                         <Text style={styles.performanceValue}>{item.posts}</Text>
//                         <Text style={styles.performanceLabel}>Posts This Month</Text>
//                     </View>
//                     <View style={styles.performanceCard}>
//                         <Text style={styles.performanceValue}>{item.engagement}</Text>
//                         <Text style={styles.performanceLabel}>Engagement Rate</Text>
//                     </View>
//                     <View style={styles.performanceCard}>
//                         <Text style={styles.performanceValue}>{item.views}</Text>
//                         <Text style={styles.performanceLabel}>Profile Views</Text>
//                     </View>
//                 </View>

//             );
//         }

//         return null;
//     };

//     return (
//         <View style={styles.container}>
//             <WWStickyView
//                 headerComponent={HeaderComponent}
//                 animatedComponent={AnimatedComponent}
//                 animatedExpandedPosition="center"  // Center when expanded
//                 animatedCollapsedPosition="left"   // Left when collapsed
//                 data={data}
//                 renderItem={renderItem}
//             />
//         </View>
//     );
// };
