// // import React, { useState, useCallback } from 'react';
// // import {
// //     View,
// //     Text,
// //     StyleSheet,
// //     Pressable,
// //     ViewStyle,
// //     TextStyle,
// //     TouchableWithoutFeedback,
// // } from 'react-native';
// // import LinearGradient from 'react-native-linear-gradient';
// // import { KebabIcon } from '../../../assets/iconsComponents';
// // import { FontFamily } from '../../../assets/fonts';
// // import { FontSize } from '../../../constants';
// // import { IconComponent } from '../../../assets';
// // import { useColor } from '../../../model';

// // type CardVariant = 'blue' | 'orange' | 'white' | 'grey' | 'green';
// // type ButtonVariant = 'white' | 'orange';

// // interface GradientCardProps {
// //     title?: string;
// //     playingPosition?: string;
// //     originalPosition?: string;
// //     showNumber?: boolean;
// //     number?: number;
// //     variant?: CardVariant;
// //     showKebabIcon: boolean;
// //     onKebabPress?: () => void;
// //     showButton?: boolean;
// //     buttonText?: string;
// //     buttonColor?: string;
// //     onButtonPress?: () => void;
// //     buttonVariant?: ButtonVariant;
// //     onEdit?: () => void;
// //     onDelete?: () => void;
// //     showAvatar?: boolean;
// // }

// // const GRADIENTS: Record<CardVariant, string[]> = {
// //     blue: ['#233ACC', '#586EF6'],
// //     orange: ['#FF6B35', '#FF8F5C'],
// //     white: ['#FFFFFF', '#F5F5F5'],
// //     grey: ['#F0F0F0', '#F0F0F0'],
// //     green: ['#10B981', '#34D399'],
// // };

// // const TEXT_COLORS: Record<CardVariant, string> = {
// //     blue: '#FFFFFF',
// //     orange: '#FFFFFF',
// //     white: '#3544A7',
// //     grey: '#3544A7',
// //     green: '#FFFFFF',
// // };

// // const BUTTON_STYLES = {
// //     white: {
// //         backgroundColor: '#FFFFFF',
// //         textColor: '#233ACC',
// //         borderColor: '#B7E0FF',
// //         borderWidth: 1,
// //     },
// //     orange: {
// //         backgroundColor: '#FF6B35',
// //         textColor: '#FFFFFF',
// //         borderColor: 'transparent',
// //         borderWidth: 0,
// //     },
// // };

// // const GradientCard: React.FC<GradientCardProps> = ({
// //     title = 'Casey Weiss',
// //     playingPosition = 'DP',
// //     originalPosition = 'DP',
// //     showNumber = true,
// //     number = 7,
// //     variant = 'blue',
// //     showKebabIcon = true,
// //     onKebabPress,
// //     showButton = false,
// //     buttonText = 'Action',
// //     buttonColor,
// //     buttonVariant = 'white',
// //     onButtonPress = () => { },
// //     onEdit,
// //     onDelete,
// //     showAvatar = true,
// // }) => {
// //     const [isMenuVisible, setIsMenuVisible] = useState(false);

// //     const getInitial = (): string => title.charAt(0).toUpperCase();

// //     const colorModel = useColor()

// //     const colors = GRADIENTS[variant];
// //     const textColor = TEXT_COLORS[variant];
// //     const isLightVariant = variant === 'white' || variant === 'grey' || variant === 'orange';

// //     const avatarStyles = {
// //         backgroundColor: variant === 'white' ? '#233ACC' : '#FFFFFF',
// //         color: variant === 'white' ? '#FFFFFF' : '#1F2937',
// //     };

// //     const whiteVariantBorder =
// //         variant === 'white'
// //             ? {
// //                 borderWidth: 2,
// //                 borderColor: '#B7E0FF',
// //                 borderRadius: 15,
// //             }
// //             : {};

// //     const buttonStyles = BUTTON_STYLES[buttonVariant];

// //     const handleKebabPress = useCallback(() => {
// //         setIsMenuVisible(prev => !prev);
// //         onKebabPress?.();
// //     }, [onKebabPress]);

// //     const handleCloseMenu = useCallback(() => {
// //         setIsMenuVisible(false);
// //     }, []);

// //     const handleEdit = useCallback(() => {
// //         setIsMenuVisible(false);
// //         onEdit?.();
// //     }, [onEdit]);

// //     const handleDelete = useCallback(() => {
// //         setIsMenuVisible(false);
// //         onDelete?.();
// //     }, [onDelete]);

// //     return (
// //         <>
// //             {/* Backdrop to close menu when clicking outside */}


// //             <View style={styles.wrapper}>
// //                 <LinearGradient
// //                     colors={colors}
// //                     start={{ x: 0, y: 0 }}
// //                     end={{ x: 1, y: 1 }}
// //                     style={styles.container}>
// //                     <View style={styles.triangleContainer}>
// //                         {variant === 'white' ? (
// //                             <IconComponent.CardTriangleOrange height={160} width={160} />
// //                         ) : (
// //                             <IconComponent.CardTriangle height={160} width={160} />
// //                         )}
// //                     </View>

// //                     <View style={[styles.content, whiteVariantBorder]}>
// //                         {/* Left Section - Avatar */}
// //                       {showAvatar &&  <View style={styles.leftSection}>
// //                             <View style={[styles.avatar, { backgroundColor: avatarStyles.backgroundColor }]}>
// //                                 <Text style={[styles.avatarText, { color: avatarStyles.color }]}>
// //                                     {showNumber ? number : getInitial()}
// //                                 </Text>
// //                             </View>
// //                         </View>
// // }
// //                         {/* Middle Section - Info */}
// //                         <View style={styles.middleSection}>
// //                             <Text style={[styles.title, { color: textColor }]} numberOfLines={1}>
// //                                 {title}
// //                             </Text>
// //                             <Text style={[styles.subtitle, { color: textColor }]}>{playingPosition}</Text>
// //                             <Text style={[styles.subtitle, { color: textColor }]}>{originalPosition}</Text>
// //                         </View>
// //                         {isMenuVisible && (
// //                             <TouchableWithoutFeedback onPress={handleCloseMenu}>
// //                                 <View style={styles.backdrop} />
// //                             </TouchableWithoutFeedback>
// //                         )}

// //                         {/* Right Section - Actions */}
// //                         <View style={styles.rightSection}>

// //                             {showKebabIcon && (
// //                                 <View style={styles.kebabWrapper}>
// //                                     <Pressable
// //                                         onPress={handleKebabPress}
// //                                         style={({ pressed }) => [
// //                                             styles.kebabButton,
// //                                             pressed && styles.kebabButtonPressed,
// //                                         ]}
// //                                         android_ripple={{
// //                                             color: 'rgba(255, 255, 255, 0.2)',
// //                                             borderless: true,
// //                                         }}>
// //                                         <KebabIcon
// //                                             height={20}
// //                                             width={20}
// //                                             stroke={isLightVariant ? 'black' : 'white'}
// //                                         />
// //                                     </Pressable>

// //                                     {/* Dropdown Menu */}
// //                                     {isMenuVisible && (
// //                                         <View style={styles.dropdownMenu}>
// //                                             <Pressable
// //                                                 onPress={handleEdit}
// //                                                 style={({ pressed }) => [
// //                                                     styles.menuItem,
// //                                                     pressed && styles.menuItemPressed,
// //                                                 ]}>
// //                                                 <IconComponent.EditIcon height={20} width={20} fill={colorModel.primaryIndigo100} />
// //                                                 {/* <Text style={styles.menuItemText}>Edit</Text> */}
// //                                             </Pressable>

// //                                             <View style={styles.menuDivider} />

// //                                             <Pressable
// //                                                 onPress={handleDelete}
// //                                                 style={({ pressed }) => [
// //                                                     styles.menuItem,
// //                                                     pressed && styles.menuItemPressed,
// //                                                 ]}>
// //                                                 <IconComponent.DeleteIcon height={20} width={20} fill={colorModel.red} />

// //                                             </Pressable>
// //                                         </View>
// //                                     )}
// //                                 </View>
// //                             )}

// //                             {showButton && (
// //                                 <Pressable
// //                                     onPress={onButtonPress}
// //                                     style={({ pressed }) => [
// //                                         styles.actionButton,
// //                                         {
// //                                             backgroundColor: buttonColor || buttonStyles.backgroundColor,
// //                                             borderWidth: buttonStyles.borderWidth,
// //                                             borderColor: buttonStyles.borderColor,
// //                                         },
// //                                         pressed && styles.actionButtonPressed,
// //                                     ]}
// //                                     android_ripple={{
// //                                         color: 'rgba(0, 0, 0, 0.1)',
// //                                         borderless: false,
// //                                     }}>
// //                                     <Text style={[styles.buttonText, { color: buttonStyles.textColor }]}>
// //                                         {buttonText}
// //                                     </Text>
// //                                 </Pressable>
// //                             )}
// //                         </View>
// //                     </View>
// //                 </LinearGradient>
// //             </View>
// //         </>
// //     );
// // };

// // const styles = StyleSheet.create({
// //     backdrop: {
// //         position: 'absolute',
// //         top: 0,
// //         left: 0,
// //         right: 0,
// //         bottom: 0,
// //         zIndex: 5,
// //         width: "100%",
// //         flex: 1,
// //         // height:200,
// //         // backgroundColor: 'red',
// //     } as ViewStyle,
// //     wrapper: {
// //         position: 'relative',
// //         zIndex: 2,
// //     } as ViewStyle,
// //     container: {
// //         borderRadius: 15,
// //         overflow: 'hidden',
// //         marginVertical: 10,
// //     } as ViewStyle,
// //     triangleContainer: {
// //         position: 'absolute',
// //         right: -40,
// //         top: -50,
// //     } as ViewStyle,
// //     content: {
// //         flexDirection: 'row',
// //         alignItems: 'center',
// //         paddingVertical: 15,
// //         paddingHorizontal: 15,
// //     } as ViewStyle,
// //     leftSection: {
// //         justifyContent: 'center',
// //         alignItems: 'center',
// //         marginRight: 16,
// //     } as ViewStyle,
// //     avatar: {
// //         width: 50,
// //         height: 50,
// //         borderRadius: 40,
// //         alignItems: 'center',
// //         justifyContent: 'center',
// //     } as ViewStyle,
// //     avatarText: {
// //         fontSize: FontSize.Size.medium_2x,
// //         fontFamily: FontFamily.OSWALD.BOLD,
// //     } as TextStyle,
// //     middleSection: {
// //         flex: 1,
// //         justifyContent: 'center',
// //         marginRight: 12,
// //     } as ViewStyle,
// //     title: {
// //         fontSize: FontSize.Size.medium_2x,
// //         fontFamily: FontFamily.OSWALD.BOLD,
// //     } as TextStyle,
// //     subtitle: {
// //         fontSize: FontSize.Size.small_1x,
// //         fontFamily: FontFamily.INTER.MEDIUM,
// //         opacity: 0.9,
// //         marginTop: 2,
// //     } as TextStyle,
// //     rightSection: {
// //         flex: 1,
// //         flexDirection: 'column',
// //         alignItems: 'flex-end',
// //         gap: 12,
// //     } as ViewStyle,
// //     kebabWrapper: {
// //         position: 'relative',
// //         // backgroundColor:'red',
// //     } as ViewStyle,
// //     kebabButton: {
// //         padding: 8,
// //         borderRadius: 20,
// //         alignItems: 'center',
// //         justifyContent: 'center',
// //         // backgroundColor:'red',
// //     } as ViewStyle,
// //     kebabButtonPressed: {
// //         backgroundColor: 'rgba(255, 255, 255, 0.2)',
// //     } as ViewStyle,
// //     dropdownMenu: {
// //         position: 'absolute',
// //         top: '1%',
// //         right: 0,
// //         paddingVertical: 10,

// //         // marginTop: 4,
// //         backgroundColor: '#FFFFFF',
// //         borderRadius: 8,
// //         minWidth: 120,
// //         zIndex: 20,
// //         flexDirection: "row",
// //         justifyContent:"center",
// //     } as ViewStyle,
// //     menuItem: {
// //         paddingVertical: 10,
// //         paddingHorizontal: 16,
// //     } as ViewStyle,
// //     menuItemPressed: {
// //         backgroundColor: '#F3F4F6',
// //     } as ViewStyle,
// //     menuItemText: {
// //         fontSize: FontSize.Size.small_1x,
// //         fontFamily: FontFamily.INTER.MEDIUM,
// //         color: '#1F2937',
// //     } as TextStyle,
// //     menuDivider: {
// //         height: 1,
// //         backgroundColor: '#E5E7EB',
// //     } as ViewStyle,
// //     deleteText: {
// //         color: '#EF4444',
// //     } as TextStyle,
// //     actionButton: {
// //         paddingVertical: 8,
// //         paddingHorizontal: 16,
// //         borderRadius: 12,
// //         alignItems: 'center',
// //         justifyContent: 'center',
// //         minWidth: 80,
// //     } as ViewStyle,
// //     actionButtonPressed: {
// //         opacity: 0.8,
// //     } as ViewStyle,
// //     buttonText: {
// //         textAlign:"center",
// //         fontSize: FontSize.Size.small_1x,
// //         fontFamily: FontFamily.INTER.BOLD,
// //     } as TextStyle,
// // });

// // export default GradientCard


// import React, { useState, useCallback } from 'react';
// import {
//     View,
//     Text,
//     StyleSheet,
//     Pressable,
//     ViewStyle,
//     TextStyle,
//     TouchableWithoutFeedback,
// } from 'react-native';
// import LinearGradient from 'react-native-linear-gradient';
// import { KebabIcon } from '../../../assets/iconsComponents';
// import { FontFamily } from '../../../assets/fonts';
// import { FontSize } from '../../../constants';
// import { IconComponent } from '../../../assets';
// import { useColor } from '../../../model';

// type CardVariant = 'blue' | 'orange' | 'white' | 'grey' | 'green';
// type ButtonVariant = 'white' | 'orange';

// interface GradientCardProps {
//     title?: string;
//     playingPosition?: string;
//     originalPosition?: string;
//     showNumber?: boolean;
//     number?: number;
//     variant?: CardVariant;
//     showKebabIcon: boolean;
//     onKebabPress?: () => void;
//     showButton?: boolean;
//     buttonText?: string;
//     buttonColor?: string;
//     onButtonPress?: () => void;
//     buttonVariant?: ButtonVariant;
//     onEdit?: () => void;
//     onDelete?: () => void;
//     showAvatar?: boolean;
//     // New props for DraggableFlatList support (optional, won't break existing usage)
//     onLongPress?: () => void;  // For initiating drag (long press on entire card)
//     isActive?: boolean;        // For visual feedback during drag
// }

// const GRADIENTS: Record<CardVariant, string[]> = {
//     blue: ['#233ACC', '#586EF6'],
//     orange: ['#FF6B35', '#FF8F5C'],
//     white: ['#FFFFFF', '#F5F5F5'],
//     grey: ['#F0F0F0', '#F0F0F0'],
//     green: ['#10B981', '#34D399'],
// };

// const TEXT_COLORS: Record<CardVariant, string> = {
//     blue: '#FFFFFF',
//     orange: '#FFFFFF',
//     white: '#3544A7',
//     grey: '#3544A7',
//     green: '#FFFFFF',
// };

// const BUTTON_STYLES = {
//     white: {
//         backgroundColor: '#FFFFFF',
//         textColor: '#233ACC',
//         borderColor: '#B7E0FF',
//         borderWidth: 1,
//     },
//     orange: {
//         backgroundColor: '#FF6B35',
//         textColor: '#FFFFFF',
//         borderColor: 'transparent',
//         borderWidth: 0,
//     },
// };

// const GradientCard: React.FC<GradientCardProps> = ({
//     title = 'Casey Weiss',
//     playingPosition = 'DP',
//     originalPosition = 'DP',
//     showNumber = true,
//     number = 7,
//     variant = 'blue',
//     showKebabIcon = true,
//     onKebabPress,
//     showButton = false,
//     buttonText = 'Action',
//     buttonColor,
//     buttonVariant = 'white',
//     onButtonPress = () => { },
//     onEdit,
//     onDelete,
//     showAvatar = true,
//     onLongPress,  // New: drag handler
//     isActive = false,  // New: active state
// }) => {
//     const [isMenuVisible, setIsMenuVisible] = useState(false);

//     const getInitial = (): string => title.charAt(0).toUpperCase();

//     const colorModel = useColor()

//     const colors = GRADIENTS[variant];
//     const textColor = TEXT_COLORS[variant];
//     const isLightVariant = variant === 'white' || variant === 'grey' || variant === 'orange';

//     const avatarStyles = {
//         backgroundColor: variant === 'white' ? '#233ACC' : '#FFFFFF',
//         color: variant === 'white' ? '#FFFFFF' : '#1F2937',
//     };

//     const whiteVariantBorder =
//         variant === 'white'
//             ? {
//                 borderWidth: 2,
//                 borderColor: '#B7E0FF',
//                 borderRadius: 15,
//             }
//             : {};

//     const buttonStyles = BUTTON_STYLES[buttonVariant];

//     const handleKebabPress = useCallback(() => {
//         if (isActive) return;  // Disable menu during drag
//         setIsMenuVisible(prev => !prev);
//         onKebabPress?.();
//     }, [onKebabPress, isActive]);

//     const handleCloseMenu = useCallback(() => {
//         setIsMenuVisible(false);
//     }, []);

//     const handleEdit = useCallback(() => {
//         if (isActive) return;  // Disable during drag
//         setIsMenuVisible(false);
//         onEdit?.();
//     }, [onEdit, isActive]);

//     const handleDelete = useCallback(() => {
//         if (isActive) return;  // Disable during drag
//         setIsMenuVisible(false);
//         onDelete?.();
//     }, [onDelete, isActive]);

//     return (
//         <>
//             {/* Backdrop to close menu when clicking outside */}
//             {isMenuVisible && (
//                 <TouchableWithoutFeedback onPress={handleCloseMenu}>
//                     <View style={styles.backdrop} />
//                 </TouchableWithoutFeedback>
//             )}

//             <Pressable  // New: Wrap entire card for long press drag
//                 onLongPress={onLongPress}  // New: Handle drag initiation
//                 disabled={isActive}  // New: Disable interactions during drag
//                 style={({ pressed }) => [
//                     styles.wrapper,
//                     pressed && styles.wrapperPressed,  // Optional: subtle press feedback
//                 ]}
//             >
//                 <LinearGradient
//                     colors={colors}
//                     start={{ x: 0, y: 0 }}
//                     end={{ x: 1, y: 1 }}
//                     style={[
//                         styles.container,
//                         // New: Active state styles for drag feedback
//                         isActive && styles.activeContainer,
//                     ]}
//                 >
//                     <View style={styles.triangleContainer}>
//                         {variant === 'white' ? (
//                             <IconComponent.CardTriangleOrange height={160} width={160} />
//                         ) : (
//                             <IconComponent.CardTriangle height={160} width={160} />
//                         )}
//                     </View>

//                     <View style={[styles.content, whiteVariantBorder]}>
//                         {/* Left Section - Avatar */}
//                         {showAvatar && (
//                             <View style={styles.leftSection}>
//                                 <View style={[styles.avatar, { backgroundColor: avatarStyles.backgroundColor }]}>
//                                     <Text style={[styles.avatarText, { color: avatarStyles.color }]}>
//                                         {showNumber ? number : getInitial()}
//                                     </Text>
//                                 </View>
//                             </View>
//                         )}
//                         {/* Middle Section - Info */}
//                         <View style={styles.middleSection}>
//                             <Text style={[styles.title, { color: textColor }]} numberOfLines={1}>
//                                 {title}
//                             </Text>
//                             <Text style={[styles.subtitle, { color: textColor }]}>{playingPosition}</Text>
//                             <Text style={[styles.subtitle, { color: textColor }]}>{originalPosition}</Text>
//                         </View>

//                         {/* Right Section - Actions */}
//                         <View style={styles.rightSection}>
//                             {showKebabIcon && (
//                                 <View style={styles.kebabWrapper}>
//                                     <Pressable
//                                         onPress={handleKebabPress}
//                                         disabled={isActive}  // New: Disable during drag
//                                         style={({ pressed }) => [
//                                             styles.kebabButton,
//                                             pressed && styles.kebabButtonPressed,
//                                         ]}
//                                         android_ripple={{
//                                             color: 'rgba(255, 255, 255, 0.2)',
//                                             borderless: true,
//                                         }}>
//                                         <KebabIcon
//                                             height={20}
//                                             width={20}
//                                             stroke={isLightVariant ? 'black' : 'white'}
//                                         />
//                                     </Pressable>

//                                     {/* Dropdown Menu */}
//                                     {isMenuVisible && !isActive && (  // New: Hide menu during drag
//                                         <View style={styles.dropdownMenu}>
//                                             <Pressable
//                                                 onPress={handleEdit}
//                                                 style={({ pressed }) => [
//                                                     styles.menuItem,
//                                                     pressed && styles.menuItemPressed,
//                                                 ]}>
//                                                 <IconComponent.EditIcon height={20} width={20} fill={colorModel.primaryIndigo100} />
//                                             </Pressable>

//                                             <View style={styles.menuDivider} />

//                                             <Pressable
//                                                 onPress={handleDelete}
//                                                 style={({ pressed }) => [
//                                                     styles.menuItem,
//                                                     pressed && styles.menuItemPressed,
//                                                 ]}>
//                                                 <IconComponent.DeleteIcon height={20} width={20} fill={colorModel.red} />
//                                             </Pressable>
//                                         </View>
//                                     )}
//                                 </View>
//                             )}

//                             {showButton && !isActive && (  // New: Disable button during drag
//                                 <Pressable
//                                     onPress={onButtonPress}
//                                     disabled={isActive}
//                                     style={({ pressed }) => [
//                                         styles.actionButton,
//                                         {
//                                             backgroundColor: buttonColor || buttonStyles.backgroundColor,
//                                             borderWidth: buttonStyles.borderWidth,
//                                             borderColor: buttonStyles.borderColor,
//                                         },
//                                         pressed && styles.actionButtonPressed,
//                                     ]}
//                                     android_ripple={{
//                                         color: 'rgba(0, 0, 0, 0.1)',
//                                         borderless: false,
//                                     }}>
//                                     <Text style={[styles.buttonText, { color: buttonStyles.textColor }]}>
//                                         {buttonText}
//                                     </Text>
//                                 </Pressable>
//                             )}
//                         </View>
//                     </View>
//                 </LinearGradient>
//             </Pressable>
//         </>
//     );
// };

// const styles = StyleSheet.create({
//     backdrop: {
//         position: 'absolute',
//         top: 0,
//         left: 0,
//         right: 0,
//         bottom: 0,
//         zIndex: 5,
//         width: "100%",
//         flex: 1,
//     } as ViewStyle,
//     wrapper: {
//         position: 'relative',
//         zIndex: 2,
//     } as ViewStyle,
//     wrapperPressed: {  // New: Optional subtle press feedback (not drag-specific)
//         opacity: 0.95,
//     } as ViewStyle,
//     container: {
//         borderRadius: 15,
//         overflow: 'hidden',
//         marginVertical: 10,
//     } as ViewStyle,
//     activeContainer: {  // New: Visual feedback during drag
//         transform: [{ scale: 1.02 }],  // Slight scale up
//         elevation: 8,  // Android shadow
//         shadowColor: '#000',  // iOS shadow
//         shadowOffset: { width: 0, height: 4 },
//         shadowOpacity: 0.25,
//         shadowRadius: 8,
//     } as ViewStyle,
//     triangleContainer: {
//         position: 'absolute',
//         right: -40,
//         top: -50,
//     } as ViewStyle,
//     content: {
//         flexDirection: 'row',
//         alignItems: 'center',
//         paddingVertical: 15,
//         paddingHorizontal: 15,
//     } as ViewStyle,
//     leftSection: {
//         justifyContent: 'center',
//         alignItems: 'center',
//         marginRight: 16,
//     } as ViewStyle,
//     avatar: {
//         width: 50,
//         height: 50,
//         borderRadius: 40,
//         alignItems: 'center',
//         justifyContent: 'center',
//     } as ViewStyle,
//     avatarText: {
//         fontSize: FontSize.Size.medium_2x,
//         fontFamily: FontFamily.OSWALD.BOLD,
//     } as TextStyle,
//     middleSection: {
//         flex: 1,
//         justifyContent: 'center',
//         marginRight: 12,
//     } as ViewStyle,
//     title: {
//         fontSize: FontSize.Size.medium_2x,
//         fontFamily: FontFamily.OSWALD.BOLD,
//     } as TextStyle,
//     subtitle: {
//         fontSize: FontSize.Size.small_1x,
//         fontFamily: FontFamily.INTER.MEDIUM,
//         opacity: 0.9,
//         marginTop: 2,
//     } as TextStyle,
//     rightSection: {
//         flex: 1,
//         flexDirection: 'column',
//         alignItems: 'flex-end',
//         gap: 12,
//     } as ViewStyle,
//     kebabWrapper: {
//         position: 'relative',
//     } as ViewStyle,
//     kebabButton: {
//         padding: 8,
//         borderRadius: 20,
//         alignItems: 'center',
//         justifyContent: 'center',
//     } as ViewStyle,
//     kebabButtonPressed: {
//         backgroundColor: 'rgba(255, 255, 255, 0.2)',
//     } as ViewStyle,
//     dropdownMenu: {
//         position: 'absolute',
//         top: '1%',
//         right: 0,
//         paddingVertical: 10,
//         backgroundColor: '#FFFFFF',
//         borderRadius: 8,
//         minWidth: 120,
//         zIndex: 20,
//         flexDirection: "row",
//         justifyContent:"center",
//     } as ViewStyle,
//     menuItem: {
//         paddingVertical: 10,
//         paddingHorizontal: 16,
//     } as ViewStyle,
//     menuItemPressed: {
//         backgroundColor: '#F3F4F6',
//     } as ViewStyle,
//     menuItemText: {
//         fontSize: FontSize.Size.small_1x,
//         fontFamily: FontFamily.INTER.MEDIUM,
//         color: '#1F2937',
//     } as TextStyle,
//     menuDivider: {
//         height: 1,
//         backgroundColor: '#E5E7EB',
//     } as ViewStyle,
//     deleteText: {
//         color: '#EF4444',
//     } as TextStyle,
//     actionButton: {
//         paddingVertical: 8,
//         paddingHorizontal: 16,
//         borderRadius: 12,
//         alignItems: 'center',
//         justifyContent: 'center',
//         minWidth: 80,
//     } as ViewStyle,
//     actionButtonPressed: {
//         opacity: 0.8,
//     } as ViewStyle,
//     buttonText: {
//         textAlign:"center",
//         fontSize: FontSize.Size.small_1x,
//         fontFamily: FontFamily.INTER.BOLD,
//     } as TextStyle,
// });

// export default GradientCard;



import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Pressable,
    ViewStyle,
    TextStyle,
    TouchableWithoutFeedback,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { KebabIcon } from '../../../assets/iconsComponents';
import { FontFamily } from '../../../assets/fonts';
import { FontSize } from '../../../constants';
import { IconComponent } from '../../../assets';
import { useColor } from '../../../model';
import { WWView } from '../../components';

type CardVariant = 'blue' | 'orange' | 'white' | 'grey' | 'green';
type ButtonVariant = 'white' | 'orange';

interface GradientCardProps {
    id?: string | number; // Added ID prop
    title?: string;
    titleStyle?: TextStyle;
    playingPosition?: string;
    originalPosition?: string;
    showNumber?: boolean;
    number?: number;
    variant?: CardVariant;
    showKebabIcon: boolean;
    onKebabPress?: () => void;
    showButton?: boolean;
    buttonText?: string;
    buttonColor?: string;
    onButtonPress?: (id?: string | number) => void; // Callback accepts ID
    buttonVariant?: ButtonVariant;
    onEdit?: (id?: string | number) => void; // Callback accepts ID
    onDelete?: (id?: string | number) => void; // Callback accepts ID
    showAvatar?: boolean;
    onLongPress?: () => void;
    isActive?: boolean;
    notAllowedDelete?: boolean;
    isTwoButtonEnabled?: boolean
    OnClickUponChangeButton?: (id?: string | number) => void;
    playerRole?: string;
    onPlayRolePress?: () => void;
    playerUnavailable?: boolean;
    IsChangeIconRequired?: boolean,
    isEditAllowed?: boolean
}

const GRADIENTS: Record<CardVariant, string[]> = {
    blue: ['#233ACC', '#586EF6'],
    orange: ['#FF6B35', '#FF8F5C'],
    white: ['#FFFFFF', '#F5F5F5'],
    grey: ['#F0F0F0', '#F0F0F0'],
    green: ['#10B981', '#34D399'],
};

const TEXT_COLORS: Record<CardVariant, string> = {
    blue: '#FFFFFF',
    orange: '#FFFFFF',
    white: '#7F7F7F',
    grey: '#7F7F7F',
    green: '#FFFFFF',
};

const BUTTON_STYLES = {
    white: {
        backgroundColor: '#FFFFFF',
        textColor: '#233ACC',
        borderColor: '#B7E0FF',
        borderWidth: 1,
    },
    orange: {
        backgroundColor: '#FF6B35',
        textColor: '#FFFFFF',
        borderColor: 'transparent',
        borderWidth: 0,
    },
};

const GradientCard: React.FC<GradientCardProps> = ({
    id, // Destructure ID
    title = 'Casey Weiss',
    titleStyle,
    playingPosition = '',
    originalPosition = '',
    showNumber = true,
    number = 7,
    variant = 'blue',
    showKebabIcon = true,
    onKebabPress,
    showButton = false,
    buttonText = 'Action',
    buttonColor,
    buttonVariant = 'white',
    onButtonPress,
    onEdit,
    onDelete,
    showAvatar = true,
    onLongPress,
    isActive = false,
    notAllowedDelete = false,
    isTwoButtonEnabled = false,
    OnClickUponChangeButton,
    playerRole,
    onPlayRolePress,
    playerUnavailable = false,
    IsChangeIconRequired = false,
    isEditAllowed = true

}) => {
    const [isMenuVisible, setIsMenuVisible] = useState(false);

    const getInitial = (): string => title.charAt(0).toUpperCase();
    const colorModel = useColor();

    const colors = GRADIENTS[variant];
    const textColor = TEXT_COLORS[variant];
    const isLightVariant = variant === 'white' || variant === 'grey' || variant === 'orange';

    const avatarStyles = {
        backgroundColor: variant === 'white' ? '#233ACC' : '#FFFFFF',
        color: variant === 'white' ? '#FFFFFF' : '#1F2937',
    };

    const whiteVariantBorder = variant === 'white'
        ? { borderWidth: 1, borderColor: '#B7E0FF', borderRadius: 15 }
        : {};

    const buttonStyles = BUTTON_STYLES[buttonVariant];

    const handleKebabPress = useCallback(() => {
        if (isActive) return;
        setIsMenuVisible(prev => !prev);
        onKebabPress?.();
    }, [onKebabPress, isActive]);

    const handleCloseMenu = useCallback(() => {
        setIsMenuVisible(false);
    }, []);

    const handleEdit = useCallback(() => {
        if (isActive) return;
        setIsMenuVisible(false);
        // Pass the ID back to parent
        onEdit?.(id);
    }, [onEdit, isActive, id]);

    const handleDelete = useCallback(() => {
        if (isActive) return;
        setIsMenuVisible(false);
        // Pass the ID back to parent
        onDelete?.(id);
    }, [onDelete, isActive, id]);

    const handleButtonPress = useCallback(() => {
        if (isActive) return;
        onButtonPress?.(id); // Pass ID to callback
    }, [onButtonPress, isActive, id]);

    return (
        <>
            {/* Backdrop to close menu when clicking outside */}
            {isMenuVisible && (
                <TouchableWithoutFeedback onPress={handleCloseMenu}>
                    <View style={styles.backdrop} />
                </TouchableWithoutFeedback>
            )}

            <Pressable
                onLongPress={onLongPress}
                disabled={isActive}
                style={({ pressed }) => [
                    styles.wrapper,
                    pressed && styles.wrapperPressed,
                    // FIX: Raise zIndex above backdrop (5) when menu is visible
                    isMenuVisible && { zIndex: 10 }
                ]}
            >
                <LinearGradient
                    colors={colors}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={[
                        styles.container,
                        isActive && styles.activeContainer,
                    ]}
                >
                    <View style={styles.triangleContainer}>
                        {variant === 'white' ? (
                            <IconComponent.CardTriangleOrange height={160} width={160} />
                        ) : (
                            <IconComponent.CardTriangle height={160} width={160} />
                        )}
                    </View>

                    <View style={[styles.content, whiteVariantBorder]}>
                        {showAvatar && (
                            <View style={styles.leftSection}>

                                {variant == "blue" || variant == "green" || variant == "orange" ?
                                    <WWView style={[styles.avatar, { backgroundColor: avatarStyles.backgroundColor }]}>
                                        <Text style={[styles.avatarText, { color: "#3544A7" }]}>
                                            {showNumber ? number : getInitial()}
                                        </Text>
                                    </WWView> :
                                    <View style={{
                                        width: 45,
                                        height: 45,
                                        borderRadius: 40,
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        overflow: 'hidden',
                                        backgroundColor: playerUnavailable ? '#8b8c91ff' : '#233ACC'
                                    }}>
                                        {/* <LinearGradient
                                            colors={playerUnavailable ? ['#8b8c91ff', '#8b8c91ff'] : [' , '#586EF6']}
                                            start={{ x: 0, y: 0.7 }}
                                            end={{ x: 1, y: 0.2 }}
                                            style={[styles.avatar, { backgroundColor: avatarStyles.backgroundColor }]}> */}
                                        <Text style={[styles.avatarText, { color: "#FFFFFF" }]}>
                                            {showNumber ? number : getInitial()}
                                        </Text>
                                        {/* </LinearGradient> */}
                                    </View>
                                }


                            </View>
                        )}

                        <View style={styles.middleSection}>
                            <Text style={[styles.title, { color: variant == "blue" || variant == "green" || variant == "orange" ? "#FFFFFF" : "#3544A7" }, titleStyle]} >
                                {title}
                            </Text>
                            <Text style={[styles.subtitle, { color: textColor }]}>{playingPosition}</Text>
                            <Text style={[styles.subtitle, { color: textColor }]}>{originalPosition}</Text>
                        </View>

                        <View style={styles.rightSection}>
                            {showKebabIcon && !isTwoButtonEnabled && (
                                <View style={styles.kebabWrapper}>
                                    <Pressable
                                        onPress={handleKebabPress}
                                        disabled={isActive}
                                        style={({ pressed }) => [
                                            styles.kebabButton,
                                            pressed && styles.kebabButtonPressed,
                                        ]}
                                        android_ripple={{ color: 'rgba(255, 255, 255, 0.2)', borderless: true }}>
                                        <KebabIcon height={20} width={20} stroke={isLightVariant ? 'black' : 'white'} />
                                    </Pressable>

                                    {isMenuVisible && !isActive && (
                                        <View style={styles.dropdownMenu}>

                                            {IsChangeIconRequired && <Pressable
                                                onPress={() => {
                                                    if (isActive) return;
                                                    setIsMenuVisible(false); OnClickUponChangeButton?.(id)
                                                }}
                                                style={({ pressed }) => [styles.menuItem]}>
                                                <IconComponent.ChangeIcon height={20} width={20} color={colorModel.primaryIndigo100} />
                                            </Pressable>}
                                            <Pressable
                                                onPress={handleEdit}
                                                style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]}>
                                                <IconComponent.EditIcon height={20} width={20} fill={colorModel.primaryIndigo100} />
                                            </Pressable>

                                            <View style={styles.menuDivider} />

                                            {notAllowedDelete == false && <Pressable
                                                onPress={handleDelete}
                                                style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]}>
                                                <IconComponent.DeleteIcon height={20} width={20} fill={colorModel.red} />
                                            </Pressable>}

                                        </View>
                                    )}
                                </View>
                            )}

                            {showButton && !isActive && !isTwoButtonEnabled && (
                                <Pressable
                                    onPress={handleButtonPress}
                                    disabled={isActive}
                                    style={({ pressed }) => [
                                        styles.actionButton,
                                        {
                                            backgroundColor: buttonColor || buttonStyles.backgroundColor,
                                            borderWidth: buttonStyles.borderWidth,
                                            borderColor: buttonStyles.borderColor,
                                        },
                                        pressed && styles.actionButtonPressed,
                                    ]}>
                                    <Text style={[styles.buttonText, { color: buttonStyles.textColor }]}>
                                        {buttonText}
                                    </Text>
                                </Pressable>
                            )}

                            {isMenuVisible == false && isTwoButtonEnabled && <>
                                <WWView style={{ gap: 4 }}>
                                    <Pressable
                                        onPress={() => OnClickUponChangeButton?.(id)}
                                        // disabled={isActive}
                                        style={({ pressed }) => [
                                            styles.actionButton,
                                            {
                                                backgroundColor: variant == "orange" ? "white" : "#FF8017",
                                                borderWidth: buttonStyles.borderWidth,
                                                borderColor: variant == "orange" ? "white" : "#FF8017"
                                            },
                                            pressed && styles.actionButtonPressed,
                                        ]}>
                                        <Text style={[styles.buttonText, { color: variant == "orange" ? "#3544A7" : "white" }]}>
                                            Change
                                        </Text>
                                    </Pressable>


                                    {isEditAllowed && <Pressable
                                        onPress={() => onEdit?.(id)}
                                        style={({ pressed }) => [styles.actionButton, {
                                            backgroundColor: buttonColor || buttonStyles.backgroundColor,
                                            borderWidth: buttonStyles.borderWidth,
                                            borderColor: variant == "orange" ? "white" : buttonStyles.borderColor,
                                        },
                                        pressed && styles.actionButtonPressed,]}>
                                        <Text style={[styles.buttonText, { color: buttonStyles.textColor }]}>
                                            Edit
                                        </Text>
                                    </Pressable>}


                                </WWView>
                            </>}
                            {playerRole && <View style={variant == "orange" ? styles.FlexBackground : variant == "blue" ? styles.DpBackground : variant == "green" ? styles.OPBackground : styles.NormalBackground}><Text onPress={() => onPlayRolePress?.()} style={variant == "orange" ? styles.FlexRoleText : variant == "blue" ? styles.DpRoleText : styles.NormalRoleText}>{playerRole}</Text></View>}
                        </View>
                    </View>
                </LinearGradient>
            </Pressable>
        </>
    );
};

const styles = StyleSheet.create({
    backdrop: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 5, // This was covering the menu because wrapper was zIndex 2
        width: "100%",
        flex: 1,
    } as ViewStyle,
    wrapper: {
        position: 'relative',
        zIndex: 2, // Default zIndex
    } as ViewStyle,
    wrapperPressed: {
        opacity: 0.95,
    } as ViewStyle,
    container: {
        borderRadius: 15,
        overflow: 'hidden',
        marginVertical: 10,
    } as ViewStyle,
    activeContainer: {
        transform: [{ scale: 1.02 }],
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
    } as ViewStyle,
    triangleContainer: {
        position: 'absolute',
        right: -40,
        top: -50,
    } as ViewStyle,
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 15,
        paddingHorizontal: 15,
    } as ViewStyle,
    leftSection: {
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    } as ViewStyle,
    avatar: {
        width: 45,
        height: 45,
        borderRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
    } as ViewStyle,
    avatarText: {
        fontSize: FontSize.Size.small_4x,
        fontFamily: FontFamily.OSWALD.BOLD,
    } as TextStyle,
    middleSection: {
        flex: 1,
        justifyContent: 'center',
        marginRight: 12,
    } as ViewStyle,
    title: {
        fontSize: FontSize.Size.small_4x,
        fontFamily: FontFamily.OSWALD.BOLD,
    } as TextStyle,
    subtitle: {
        fontSize: FontSize.Size.small_1x,
        fontFamily: FontFamily.INTER.EXTRA_BOLD,
        opacity: 0.9,
        marginTop: 2,
    } as TextStyle,
    rightSection: {
        flex: 1,
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: 12,
    } as ViewStyle,
    kebabWrapper: {
        position: 'relative',
    } as ViewStyle,
    kebabButton: {
        padding: 8,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    } as ViewStyle,
    kebabButtonPressed: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
    } as ViewStyle,
    dropdownMenu: {
        position: 'absolute',
        top: '1%',
        right: 0,
        paddingVertical: 10,
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
        minWidth: 100,
        zIndex: 20,
        flexDirection: "row",
        justifyContent: "center",
    } as ViewStyle,
    menuItem: {
        paddingVertical: 10,
        paddingHorizontal: 16,
    } as ViewStyle,
    menuItemPressed: {
        backgroundColor: '#F3F4F6',
    } as ViewStyle,
    menuItemText: {
        fontSize: FontSize.Size.small_1x,
        fontFamily: FontFamily.INTER.MEDIUM,
        color: '#1F2937',
    } as TextStyle,
    menuDivider: {
        height: 1,
        backgroundColor: '#E5E7EB',
    } as ViewStyle,
    deleteText: {
        color: '#EF4444',
    } as TextStyle,
    actionButton: {
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 80,
    } as ViewStyle,
    actionButtonPressed: {
        opacity: 0.8,
    } as ViewStyle,
    buttonText: {
        textAlign: "center",
        fontSize: FontSize.Size.small_1x,
        fontFamily: FontFamily.INTER.BOLD,
    } as TextStyle,

    FlexBackground: {
        backgroundColor: '#FFFFFF',
        padding: 7,
        borderRadius: 11
    },
    DpBackground: {
        backgroundColor: '#FFFFFF',
        padding: 7,
        borderRadius: 11
    },
    OPBackground: {
        backgroundColor: '#FFFFFF',
        padding: 7,
        borderRadius: 11
    },
    NormalBackground: {
        backgroundColor: "#c6f6d5",
        padding: 7,
        borderRadius: 11
    },
    FlexRoleText: {
        fontSize: FontSize.Size.small_2x,
        color: "#3544A7",
        textAlign: "center",
    },
    NormalRoleText: {
        fontSize: FontSize.Size.small_2x,
        color: "#22543d",
        textAlign: "center",
    },
    DpRoleText: {
        fontSize: FontSize.Size.small_2x,
        color: "#3544A7",
        textAlign: "center",
    }

});

export default GradientCard;
