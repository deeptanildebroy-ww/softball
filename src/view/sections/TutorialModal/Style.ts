import { FontFamily } from "../../../assets/fonts";
import { FontSize } from "../../../constants";
import { createStyle } from "../../../controller";
import { ColorName } from "../../../model";


export const tutorialModalStyles = createStyle(({ wp, hp, colors, fontSize, dimension }) => ({
  modalStyles: {
    maxWidth: dimension?.isPortrait ? '85%' : '45%',
    borderRadius: 24,
    backgroundColor: colors?.[ColorName.white],
    alignSelf: 'center',
    padding: 0,
     height: dimension?.isPortrait ? '50%' : '75%',
  },
  container: {
    flex: 1,
    backgroundColor: colors?.[ColorName.white],
    borderRadius: 24,
    overflow: 'hidden',
  },
  lottieContainer: {
    height: 25,
    width: 25,
   
  },

  // Image section with gradient
  imageContainer: {
    flex: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepImage: {
    width: 75,

  },

  // Content section
  contentContainer: {
    paddingHorizontal: wp(5),
    paddingVertical: wp(5),
  },

  // Progress indicators
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: wp(4),
    gap: wp(1.5),
  },
  progressDot: {
    width: wp(2),
    height: wp(2),
    borderRadius: wp(1),
    backgroundColor: colors?.[ColorName.backgroundSlide20],
  },
  progressDotActive: {
    backgroundColor: colors?.[ColorName.primaryIndigo100],
    width: wp(6),
  },

  // Text content
  description: {

  },
  closeIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  navButton: {
    width: '45%',
  },
}));
