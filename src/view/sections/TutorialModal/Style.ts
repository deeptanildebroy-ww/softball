import { FontFamily } from "../../../assets/fonts";
import { FontSize } from "../../../constants";
import { createStyle } from "../../../controller";
import { ColorName } from "../../../model";


export const tutorialModalStyles = createStyle(({ wp, hp, colors, fontSize, dimension }) => ({
    container: {
        paddingHorizontal: wp(7),
        paddingVertical: hp(3),
        backgroundColor: colors?.[ColorName.white],
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'center',
        borderRadius: 20,
        marginHorizontal: (!dimension?.isTablet && dimension?.isPortrait) ? '2%' : '20%'
    },
    headerText:{
        fontFamily: FontFamily.OSWALD.BOLD,
        fontSize: fontSize(FontSize.Size.medium_1x),
        color: colors?.[ColorName.black]
    },
    bodyText:{
        fontFamily: FontFamily.OSWALD.MEDIUM,
        fontSize: fontSize(FontSize.Size.small_3x),
        marginTop: hp(2),
        textAlign: 'center'
    },
    buttonMainContainer:{
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginTop: hp(2)
    },
    buttonContainer:{
        flex: 1
    },
    noButton:{
        borderColor: colors?.[ColorName.red]
    }
}));
