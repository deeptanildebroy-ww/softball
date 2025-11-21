import { FontFamily } from "../../../assets/fonts";
import { FontSize } from "../../../constants";
import { createStyle } from "../../../controller";
import { ColorName } from "../../../model";

export const RulesStyle = createStyle(({ colors }) => ({
    container: {
        flex: 1,
    },
    bodycontainer: {
        flex: 1,
        paddingHorizontal: 16,
        paddingTop: 16,
    },
    title: {
        fontSize: FontSize.Size.large_1x, 
        color: colors ?.[ColorName.primaryIndigo100],
        textAlign: 'center',
        fontFamily: FontFamily.OSWALD.BOLD,
        marginBottom: 24,
        
    },
    rulesContainer: {
        flex: 1,
        backgroundColor: colors ?.[ColorName.lightpurple],
        borderRadius: 15,
        borderWidth: 1,
        borderColor: colors ?.[ColorName.purpleborder],
        paddingTop: 40,
        // paddingHorizontal: 1,
    },
    flatlist: {
        backgroundColor: colors ?.[ColorName.white],
        borderBottomLeftRadius: 10,
        borderBottomRightRadius: 10,
        paddingHorizontal: 16,
    },
    ruleItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginVertical: 12,
    },
    bullet: {
        marginRight: 10,
        marginTop: 5,
    },
    ruleText: {
        flex: 1,
        fontSize: FontSize.Size.small_4x,
        fontFamily: FontFamily.INTER.REGULAR,
        color: colors ?.[ColorName.black],
    },
    separator: {
        height: 1,
        backgroundColor: colors ?.[ColorName.seperator],
        marginVertical: 8,
    },
}));
