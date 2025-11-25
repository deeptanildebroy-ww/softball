import { FontFamily } from "../../../assets/fonts";
import { FontSize } from "../../../constants";
import { createStyle } from "../../../controller";
import { ColorName } from "../../../model";

export const welcomeStyles = createStyle(({ wp, hp, colors }) => ({
    container: {
        flex: 1,
        zIndex: 1
    },
    itemContainer: {
        paddingLeft: "5%",
        paddingRight: "7%",
        paddingVertical: "2%",
        justifyContent: 'center',
    },
    headreText: {
        fontSize: FontSize.Size.extraLarge_1x,
        color: colors?.[ColorName.primaryIndigo100]
    },
    bodyContainer: {
        paddingRight: "15%",
    },
    bodyText: {
        fontSize: FontSize.Size.small_3x,
        color: colors?.[ColorName.grey4]
    },
    bottomText: {
        fontSize: FontSize.Size.small_4x,
        color: colors?.[ColorName.primaryIndigo100],
        fontFamily: FontFamily.OSWALD.MEDIUM,
        textTransform: 'uppercase',
        textDecorationLine: 'underline'
    },
    lottieContainer: {
        height: 25,
        width: 40
    }
}));
