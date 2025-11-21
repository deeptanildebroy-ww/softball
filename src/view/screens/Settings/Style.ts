import { FontFamily } from "../../../assets/fonts";
import { FontSize } from "../../../constants";
import { createStyle } from "../../../controller";
import { ColorName } from "../../../model";

export const SettingsStyles = createStyle(({ wp, hp, colors }) => ({
    container: {
        flex: 1,
        zIndex:1
    },
    lottieContainer:{
        height: 30,
    width: 40
    }
}));
