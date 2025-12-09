import { View, Text, TouchableOpacity, StyleSheet, StyleProp, ViewStyle } from 'react-native'
import React from 'react'
import LinearGradient from 'react-native-linear-gradient'
import { IconComponent } from '../../../../assets'

interface WWEditButtonProps {
    onPress?: () => void,
    style?: StyleProp<ViewStyle>,

}

const WWEditButton: React.FC<WWEditButtonProps> = ({ onPress, style }) => {
    return (
        <TouchableOpacity onPress={onPress}>
            <LinearGradient colors={["#233ACC", "#586EF6"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.container, style]}>

                <IconComponent.LineupExitIcon width={30} height={30} fill='#FFFFFF' />

            </LinearGradient>
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    container: {
        width: 60,
        height: 60,
        borderRadius: 100,
        alignItems: "center",
        justifyContent: "center",
        // padding:10,
    }
})

export default WWEditButton;