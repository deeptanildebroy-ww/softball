import React from 'react';
import { headerStyles } from './Style';
import { WWPressable, WWText, WWView } from '../../components';
import { IconComponent, ImageName } from '../../../assets';
import { hp, useStylesheet } from '../../../controller';
import { useColor } from '../../../model';
import { useDimensions } from '../../../hooks';
import LinearGradient from 'react-native-linear-gradient';
import { FontSize } from '../../../constants';
import { FontFamily } from '../../../assets/fonts';
import { useNavigation } from '@react-navigation/native';
import { Image } from 'react-native';

type HeaderProps = {
  title?: string;
  isHeaderPickShow?: boolean;
  onClickFilter?: () => void;
  filterBoxText?: string;
  isBack?: boolean;
};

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

  return (
    <WWView style={styles.container}>
      <LinearGradient
        colors={["#586EF6", "#3850E4", "#233ACC"]}
        useAngle={true}
        angle={90}
        angleCenter={{ x: 0.5, y: 0.5 }}
        style={{
          paddingTop: hp(7),
          paddingBottom: hp(5),
          justifyContent: "center",
          alignItems: 'center',
          borderBottomLeftRadius: 30,
          borderBottomRightRadius: 30
        }}
      >
        {isHeaderPickShow && (
          <WWView style={{ position: 'absolute', right: '30%' }}>
            <IconComponent.HeaderPick />
          </WWView>
        )}

        <WWView style={{ flexDirection: "row", width: '100%', paddingHorizontal: 15, justifyContent: "center", alignItems: 'center' }}>
          {isBack && (
            <WWPressable
              onPress={() => navigation.goBack()}
              style={{
                backgroundColor: "#687bf1ff",
                borderRadius: 100,
                alignSelf: "center",
                justifyContent: "center",
                alignItems: "center",
                height: 50,
                width: 50
              }}
            >
              <IconComponent.BackIcon />
            </WWPressable>
          )}

          {title && (
            <WWView style={{ flex: 1, justifyContent: 'center', alignItems: "center" }}>
              <WWText
                style={{
                  fontSize: FontSize.Size.extraLarge_1x,
                  color: colors?.white,
                  fontFamily: FontFamily.OSWALD.SEMI_BOLD
                }}
              >
                {title}
              </WWText>
            </WWView>
          )}
          {isBack && <WWView style={{ flex: 0.15 }} />}
        </WWView>

        {onClickFilter && (
          <WWView
            style={{
              paddingVertical: 5,
              backgroundColor: '#5166EA',
              paddingHorizontal: 10,
              borderRadius: 20,
              flexDirection: 'row',
              marginHorizontal: '5%',
              marginTop: 10
            }}
          >
            <WWView style={{ flex: 1, justifyContent: 'center' }}>
              <WWText
                style={{
                  fontSize: FontSize.Size.small_5x,
                  color: colors?.white,
                  fontFamily: FontFamily.OSWALD.SEMI_BOLD
                }}
              >
                {filterBoxText}
              </WWText>
            </WWView>

            <WWView style={{ justifyContent: 'center', alignItems: "center", marginLeft: 10 }}>
              <WWPressable
                onPress={onClickFilter}
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 10,
                  backgroundColor: colors?.white,
                  borderRadius: 12
                }}
              >
                <IconComponent.FilterIcon />
              </WWPressable>
            </WWView>
          </WWView>
        )}
      </LinearGradient>

      <WWView style={{ marginHorizontal: 30, top: -18 }}>
        {/* <IconComponent.HeaderCurve width={dimension.screenWidth - 60} /> */}
        <Image
          source={ImageName.HeaderCurve}
          style={{ width: "100%", resizeMode: 'contain', height: 20 }}
        />
      </WWView>
    </WWView>
  );
};

export default Header;


// usage 

{/* <Header
  title={"Create Line-Up"}
  isHeaderPickShow
  // onClickFilter={()=>{}}
/> */}
// Usage example:
// <Header
//   title={"Create Line-Up"}
//   isHeaderPickShow
//   isBack
//   onClickFilter={() => console.log('Filter clicked')}
// />
