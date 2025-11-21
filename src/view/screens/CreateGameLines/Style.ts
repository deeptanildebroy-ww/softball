import { FontFamily } from "../../../assets/fonts";
import { FontSize } from "../../../constants";
import { createStyle } from "../../../controller";
import { ColorName } from "../../../model";


export const CreateGameLinesUpStyles = createStyle(({ wp, hp, colors }) => ({
    container: {
        flex: 1,
        zIndex: 1
    },
    bottomButtomConatainer: {
        flexDirection: "row",
        gap: wp(1),
        marginVertical: hp(2)
        // position:"absolute",

    },
    lottieContainer: {
        height: 30,
        width: 40
    },
    Bottombutton: {

    },

    inputGroup: {
        paddingHorizontal: 16,
        paddingVertical: 30
    }



}));

