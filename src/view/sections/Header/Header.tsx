import React, { useEffect, useState } from 'react';
import { Pressable } from 'react-native';
import { headerStyles } from './Style';
import { AppMenuList, HeaderNames, HeaderProps, InnerNavScreens, InnerNavTypes, ProfileRespTypesProps, UserProfileDataType } from '@/types';
import { WWBlankSpace, WWImage, WWText, WWView } from '../../components';
import { IconComponent, ImageName } from '../../../assets';
import { useStylesheet, wp } from '../../../controller';
import { useColor } from '../../../model';
import { useDimensions } from '../../../hooks';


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
    <WWView
      style={[
        styles.container,
        isBorderBottom && { borderBottomColor: colors.grey5, borderBottomWidth: 0.5 }
      ]}
    >
      {!dimension.isTablet &&
        <Pressable
          style={styles.menuButton}
          onPress={toggleDrawer}
        >
          <IconComponent.DrawerMenuIcon />
        </Pressable>}
      {!dimension.isTablet && <WWBlankSpace width={wp(1)} />}
      <WWText style={styles.leftTitle}>{"currentTitle"}</WWText>

      <WWView style={styles.rightContainer}>
        <Pressable style={styles.notificationWrapper}>
          <IconComponent.NotificationIcon height={30} width={30} />
        </Pressable>

        <Pressable style={styles.profileWrapper}>
          <WWImage
            source={userImage}
            width={40}
            height={40}
            style={styles.avatar}
          />
          <WWView style={styles.userInfo}>
            <WWText style={styles.userName}>{"userName"}</WWText>
            <WWText style={styles.userRole}>{"userRole"}</WWText>
          </WWView>
          <WWView style={styles.rightArrowWrapper}>
            <IconComponent.RightArrow height={20} width={20} />
          </WWView>
        </Pressable>
      </WWView>
    </WWView>
  );
};

export default Header;
