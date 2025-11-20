import React from 'react';
import { headerStyles } from './Style';
import { WWPressable, WWText, WWView } from '../../components';
import { IconComponent } from '../../../assets';
import { hp, useStylesheet } from '../../../controller';
import { useColor } from '../../../model';
import { useDimensions } from '../../../hooks';
import LinearGradient from 'react-native-linear-gradient';
import { FontSize } from '../../../constants';
import { FontFamily } from '../../../assets/fonts';

type HeaderProps = {
  title?: string;
  isHeaderPickShow?: boolean;
  onClickFilter?: () => void;
  filterBoxText?: string;
}

const Header: React.FC<HeaderProps> = ({
  title,
  isHeaderPickShow = false,
  onClickFilter,
  filterBoxText = "Substitutions & line-up changes"
}) => {
  const styles = useStylesheet(headerStyles);
  const colors = useColor();
  const dimension = useDimensions();

  // #5166EA
  return (
    <WWView style={styles.container} >
      <LinearGradient
        colors={["#586EF6", "#3850E4", "#233ACC"]}
        angleCenter={{ x: 0.5, y: 0.5 }}
        style={{ paddingTop: hp(7), paddingBottom: hp(5), justifyContent: "center", alignItems: 'center', borderBottomLeftRadius: 30, borderBottomRightRadius: 30 }}
      >
        {isHeaderPickShow && <WWView style={{ position: 'absolute', right: '30%' }}>
          <IconComponent.HeaderPick />
        </WWView>}
        {title && <WWText style={{ fontSize: FontSize.Size.extraLarge_1x, color: colors?.white, fontFamily: FontFamily.OSWALD.SEMI_BOLD }}>Create Line-Up</WWText>}
        {onClickFilter && <WWView style={{ paddingVertical: 5, backgroundColor: '#5166EA', paddingHorizontal: 10, borderRadius: 20, flexDirection: 'row', marginHorizontal: '5%' }}>
          <WWView style={{ flex: 0.9, justifyContent: 'center' }}>
            <WWText style={{ fontSize: FontSize.Size.small_5x, color: colors?.white, fontFamily: FontFamily.OSWALD.SEMI_BOLD }}>{filterBoxText}</WWText>
          </WWView>
          <WWView style={{ flex: 0.1, justifyContent: 'center', alignItems: "center" }}>
            <WWPressable style={{ paddingHorizontal: 10, paddingVertical: 10, backgroundColor: colors?.white, borderRadius: 12 }}>
              <IconComponent.FilterIcon />
            </WWPressable>
          </WWView>
        </WWView>}
      </LinearGradient>
      <WWView style={{ height: 20, flex: 1, marginHorizontal: 30, top: -17 }}>
        <IconComponent.HeaderCurve width={"100%"} />
      </WWView>
    </WWView>
  );
};

export default Header;


// usage 

// <Header
//   title={"Create Line-Up"}
//   isHeaderPickShow
//   // onClickFilter={()=>{}}
// />