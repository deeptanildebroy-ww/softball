import React, { useEffect, useState } from 'react';
import { headerStyles } from './Style';
import { WWAnimatedView, WWBlankSpace, WWButton, WWPressable, WWText, WWView } from '../../components';
import { IconComponent, ImageName } from '../../../assets';
import { hp, useStylesheet, wp } from '../../../controller';
import { ColorName, useColor } from '../../../model';
import { useDimensions } from '../../../hooks';
import LinearGradient from 'react-native-linear-gradient';
import { FontSize } from '../../../constants';
import { FontFamily } from '../../../assets/fonts';
import { useNavigation } from '@react-navigation/native';
import { Image } from 'react-native';
import TabBar from '../../components/ui/WWTopBar';

type HeaderProps = {
  title?: string;
  isHeaderPickShow?: boolean;
  onClickFilter?: () => void;
  filterBoxText?: string;
  isBack?: boolean;
  backPress ? : () => void;
  selectedTabData?: string
  onTabPress?: (tab: string) => void;
  reOrderBoxText?: string;
  onReorderIconClick?: () => void
};

const Header: React.FC<HeaderProps> = ({
  title,
  isHeaderPickShow = false,
  onClickFilter,
  filterBoxText = "Substitutions & line-up changes",
  isBack = false,
  backPress,
  selectedTabData = 'activeLineUp',
  onTabPress,
  reOrderBoxText,
  onReorderIconClick
}) => {
  const styles = useStylesheet(headerStyles);
  const colors = useColor();
  const dimension = useDimensions();
  const navigation = useNavigation();

  const [selectedTabDataLoc, setSelectedTabDataLoc] = useState(selectedTabData);

  useEffect(() => {
    setSelectedTabDataLoc(selectedTabData);
  }, [selectedTabData]);

  // for apply tab
  const onApplyTab = (type: string) => {
    setSelectedTabDataLoc(type);
    if (onTabPress) {
      onTabPress(type);
    }
  }

  return (
    <WWView style={styles.container}>
      <LinearGradient
        colors={["#586EF6", "#3850E4", "#233ACC"]}
        useAngle={true}
        angle={90}
        angleCenter={{ x: 0.5, y: 0.5 }}
        style={{
          // paddingTop: hp(7),
          // paddingBottom: hp(5),
          justifyContent: "center",
          alignItems: 'center',
          borderBottomLeftRadius: 30,
          borderBottomRightRadius: 30
        }}
      >
        <WWView style={{ height: hp(6) }} />
        {isHeaderPickShow && (
          <WWView style={{ position: 'absolute', right: '30%' }}>
            <IconComponent.HeaderPick />
          </WWView>
        )}

        <WWView style={{ flexDirection: "row", width: '100%', paddingHorizontal: 15, justifyContent: "center", alignItems: 'center' }}>
          {isBack && (
            <WWPressable
              onPress={() => {
                if (backPress) {
                  backPress?.()
                }
                else {
                  navigation.goBack()
                }
              }}
              style={{
                backgroundColor: "#687bf1ff",
                borderRadius: 100,
                alignSelf: "center",
                justifyContent: "center",
                alignItems: "center",
                height: 45,
                width: 45
              }}
            >
              <IconComponent.BackIcon />
            </WWPressable>
          )}

          {title && (
            <WWView style={{ flex: 1, justifyContent: 'center', alignItems: "center" }}>
              <WWText
                style={{
                  fontSize: FontSize.Size.large_1x,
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

        {onTabPress && (
          <WWView
            style={{
              paddingVertical: 10,
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              paddingHorizontal: 10,
              borderRadius: 20,
              flexDirection: 'row',
              marginHorizontal: '5%',
              marginTop: 10
            }}
          >
            <WWView style={{ flex: 1 }}>
              <WWAnimatedView>
                <WWButton
                  label='ACTIVE LINE-UP'
                  type={selectedTabDataLoc === 'activeLineUp' ? 'filled' : 'transparent'}
                  style={selectedTabDataLoc === 'activeLineUp' ? { backgroundColor: '#ffffff', borderColor: "#ffffff" } : {}}
                  labelStyle={{ color: selectedTabDataLoc === 'activeLineUp' ? '#5166EA' : '#FFFFFF', textAlign: 'center' }}
                  onPress={() => onApplyTab('activeLineUp')}
                />
              </WWAnimatedView>
            </WWView>
            <WWBlankSpace width={wp(2)} />
            <WWView style={{ flex: 1 }}>
              <WWAnimatedView>
                <WWButton
                  label='HISTORY'
                  type={selectedTabDataLoc === 'history' ? 'filled' : 'transparent'}
                  style={selectedTabDataLoc === 'history' ? { backgroundColor: '#ffffff', borderColor: "#ffffff" } : {}}
                  labelStyle={{ color: selectedTabDataLoc === 'history' ? '#5166EA' : '#FFFFFF', textAlign: 'center' }}
                  onPress={() => onApplyTab('history')}
                />
              </WWAnimatedView>
            </WWView>
          </WWView>
        )}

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

        {onReorderIconClick && (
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
                {reOrderBoxText}
              </WWText>
            </WWView>

            <WWView style={{ justifyContent: 'center', alignItems: "center", marginLeft: 10 }}>
              <WWPressable
                onPress={onReorderIconClick}
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 10,
                  backgroundColor: colors?.white,
                  borderRadius: 12
                }}
              >
                <IconComponent.EditIcon width={18} height={18} fill={"#233ACC"} />
              </WWPressable>
            </WWView>
          </WWView>
        )}

        <TabBar />
        <WWView style={{ height: hp(4) }} />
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
