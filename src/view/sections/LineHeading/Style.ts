import { FontFamily } from "../../../assets/fonts";
import { FontSize } from "../../../constants";
import { createStyle } from "../../../controller";
import { ColorName } from "../../../model";
import { TextStyle, ViewStyle } from "react-native";


export const lineHeadingStyles = createStyle(({ wp, hp, colors, fontSize, dimension }) => ({
    container: {
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 20,
        justifyContent: "center",
    } as ViewStyle,
    title: {
        fontSize: FontSize.Size.medium_3x,
        fontFamily: FontFamily.OSWALD.BOLD,
        // fontStyle: 'italic',
        textAlign: 'center',
        // marginBottom: 8,
    } as TextStyle,
    subtitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
    } as ViewStyle,
    line: {
        marginTop: 10,
        // backgroundColor:"red",
        flex: 1,
        height: 1,
    } as ViewStyle,
    subtitle: {
        fontSize: FontSize.Size.small_2x,
        fontFamily: FontFamily.INTER.REGULAR,
        // fontStyle: 'italic',
        marginHorizontal: 12,
        textAlign: 'center',
    } as TextStyle,
    linesOnlyContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        width: '80%'
    } as ViewStyle,
    lineCentered: {
        flex: 1,
        height: 1,
    } as ViewStyle,
    lineSpacer: {
        width: 20,
    } as ViewStyle,
})) 
