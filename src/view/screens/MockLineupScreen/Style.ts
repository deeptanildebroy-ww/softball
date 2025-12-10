import { FontFamily } from "../../../assets/fonts";
import { FontSize } from "../../../constants";
import { createStyle } from "../../../controller";
import { ColorName } from "../../../model";

export const MockUpLinesUpDragScreenStyle = createStyle(({ wp, hp, colors }) => ({
    container: {
        flex: 1,
        justifyContent: "center"
    },
    bottomButtomConatainer: {
        flexDirection: "row",
        gap: wp(2),
        marginVertical: hp(2),
        paddingHorizontal: 16

    },
    Bottombutton: {
        height: hp(6)
    },
    lottieContainer: {
        height: 25,
        width: 40
    },

}));

