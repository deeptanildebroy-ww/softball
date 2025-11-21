import { FontFamily } from "../../../assets/fonts";
import { FontSize } from "../../../constants";
import { createStyle } from "../../../controller";
import { ColorName } from "../../../model";


export const GamelogStyles = createStyle(({ wp, hp, colors }) => ({
    container: {
        flex: 1,
        
    },
    logsContainer: {
        marginTop: hp(2)
    },
  
}));

