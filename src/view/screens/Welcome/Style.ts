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
        fontSize: FontSize.Size.small_2xl,
        color: colors?.[ColorName.grey4],
        fontFamily: FontFamily.INTER.REGULAR,
    },
    bottomText: {
        fontSize: FontSize.Size.small_3x,
        color: colors?.[ColorName.primaryIndigo100],
        fontFamily: FontFamily.OSWALD.MEDIUM,
        textTransform: 'uppercase',
        letterSpacing: 2,
        textDecorationLine: 'underline'
    },
    lottieContainer: {
        height: 25,
        width: 40
    },
    footerContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: '#eee',
        backgroundColor: '#fff',
    },
    button: {
        flex: 1,
        height: 50,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: 8,
    },
    cancelButton: {
        backgroundColor: '#f5f5f5',
        borderWidth: 1,
        borderColor: '#ddd',
    },
    cancelText: {
        color: '#666',
        fontWeight: '600',
        fontSize: 16,
    },
    proceedText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 16,
    },
}));
