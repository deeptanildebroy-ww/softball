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
        fontSize: FontSize.Size.medium_4x, 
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
        paddingBottom: 0,
        // marginBottom: 40,
        maxHeight: '77%',
        // paddingHorizontal: 1,
    },
    flatlist: {
        backgroundColor: colors ?.[ColorName.white],
        borderBottomLeftRadius: 15,
        borderBottomRightRadius: 15,
        paddingHorizontal: 16,
    },
    boldText: {
        fontWeight: 'bold',
    },
    ruleItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingVertical: 12,
        // backgroundColor: 'red',
    },
    bullet: {
        marginRight: 10,
        marginTop: 5,
    },
    ruleText: {
        flex: 1,
        fontSize: FontSize.Size.small_3x,
        fontFamily: FontFamily.INTER.MEDIUM,
        color: colors ?.[ColorName.grey4],
    },
    separator: {
        height: 1,
        backgroundColor: colors ?.[ColorName.seperator],
        marginVertical: 8,
    },
}));
