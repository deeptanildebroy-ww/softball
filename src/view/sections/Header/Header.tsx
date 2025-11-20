import React, { useEffect, useState } from 'react';
import { Pressable } from 'react-native';
import { headerStyles } from './Style';
import { AppMenuList, HeaderNames, HeaderProps, InnerNavScreens, InnerNavTypes, ProfileRespTypesProps, UserProfileDataType } from '@/types';
import { WWBlankSpace, WWImage, WWLinearGradient, WWText, WWView } from '../../components';
import { IconComponent, ImageName } from '../../../assets';
import { useStylesheet, wp } from '../../../controller';
import { useColor } from '../../../model';
import { useDimensions } from '../../../hooks';
import LinearGradient from 'react-native-linear-gradient';
import { FontSize } from '../../../constants';
import { FontFamily } from '../../../assets/fonts';


const Header: React.FC<HeaderProps> = ({
  title,
  userName = 'Soft Ball',
  userRole = '',
  userImage = ImageName.Profile,
  onProfilePress,
  onNotificationPress,
  isBorderBottom = true,
  toggleDrawer
}) => {
  const styles = useStylesheet(headerStyles);
  const colors = useColor();
  const dimension = useDimensions();


  return (
    <WWView style={styles.container} >
      <LinearGradient
        colors={["#586EF6", "#3850E4", "#233ACC"]}
        angleCenter={{ x: 0.5, y: 0.5 }}
        style={{paddingTop:40, paddingBottom:30, justifyContent:"center", alignItems:'center', borderBottomLeftRadius:30,borderBottomRightRadius:30}}
      >
        <WWText style={{fontSize:FontSize.Size.extraLarge_1x, color: colors?.white, fontFamily:FontFamily.OSWALD.SEMI_BOLD}}>Create Line-Up</WWText>
      </LinearGradient>
      <WWView style={{height:20,flex:1, marginHorizontal:30, backgroundColor:'red', top:-17}}>
          <IconComponent.HeaderCurve width={"100%"}/>
      </WWView>
    </WWView>
  );
};

export default Header;
