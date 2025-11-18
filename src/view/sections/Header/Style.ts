import { FontFamily } from "../../../assets/fonts";
import { FontSize } from "../../../constants";
import { createStyle } from "../../../controller";
import { ColorName } from "../../../model";

export const headerStyles = createStyle(({ wp, hp, colors, dimension, fontSize }) => ({
  container: {
    flexDirection: 'row',
    // paddingHorizontal: wp(0.5),
    paddingVertical: !dimension?.isTablet ? dimension?.isPortrait ? hp(1) : wp(0.3) : dimension?.isPortrait ? hp(1) : wp(1),
    backgroundColor: colors?.[ColorName.white],
  },
  leftTitle: {
    fontFamily: FontFamily.UrbanistBold,
    fontSize: fontSize(FontSize.Size.medium_2x),
    color: colors?.[ColorName.black],
    flex: 1,
  },
  rightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  notificationWrapper: {
    marginRight: wp(2),
  },
  profileWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    marginRight: 10,
    borderRadius: 100,
  },
  userInfo: {
    marginRight: wp(1),
  },
  userName: {
    fontFamily: FontFamily.UrbanistBold,
    fontSize: fontSize(FontSize.Size.small_2x),
    color: colors?.[ColorName.black],
  },
  userRole: {
    fontFamily: FontFamily.UrbanistRegular,
    fontSize: fontSize(FontSize.Size.small_1x),
    color: colors?.[ColorName.grey5],
  },
  rightArrowWrapper: {
    marginLeft: wp(1),
  },
  menuButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    // alignItems: 'center',
    backgroundColor: 'transparent'
  }
}));
