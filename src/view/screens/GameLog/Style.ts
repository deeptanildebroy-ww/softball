import { FontFamily } from "../../../assets/fonts";
import { FontSize } from "../../../constants";
import { createStyle } from "../../../controller";
import { ColorName } from "../../../model";


export const GamelogStyles = createStyle(({ wp, hp, colors }) => ({
    container: {
        flex: 1,
        zIndex: 1
    },
    logsContainer: {
        marginTop: hp(2)
    },
    logcard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 12,
        paddingVertical: 15,
        marginBottom: 12,
        borderColor: "#B7E0FF",
        borderWidth: 1
    }
    ,
    imagecontainer: {
        height: 60,
        width: 60,
        borderRadius: 45,
        backgroundColor: "#E8F2FF",
        justifyContent: "center",
        alignItems: "center",
    }


}));

