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
import { useNavigation } from '@react-navigation/native';

type HeaderProps = {
  title?: string;
  isHeaderPickShow?: boolean;
  onClickFilter?: () => void;
  filterBoxText?: string;
  isBack?: boolean;
}

const Header: React.FC<HeaderProps> = ({
  title,
  isHeaderPickShow = false,
  onClickFilter,
  filterBoxText = "Substitutions & line-up changes",
  isBack = false
}) => {
  const styles = useStylesheet(headerStyles);
  const colors = useColor();
  const dimension = useDimensions();
  const navigation = useNavigation();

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
        <WWView style={{ flexDirection: "row", flex: 1 }}>
          {isBack && <WWPressable onPress={() => navigation.goBack()} style={{ backgroundColor: "#5367EB", borderRadius: 100, alignSelf: "center", padding: 15, flex: 0.2 }}>
            <IconComponent.BackIcon />
          </WWPressable>}
          {title && <WWView style={{ flex: 0.8, justifyContent:'center', alignItems:"center" }}><WWText style={{ fontSize: FontSize.Size.extraLarge_1x, color: colors?.white, fontFamily: FontFamily.OSWALD.SEMI_BOLD }}>{title}</WWText></WWView>}
        </WWView>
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