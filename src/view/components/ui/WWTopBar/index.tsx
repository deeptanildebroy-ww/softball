import React, { useEffect, useState } from 'react';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { Image } from 'react-native';
import { tabBarStyles } from './Style';
import { WWAnimatedView, WWText, WWView } from '../../atoms';
import { WWPressable } from '../WWPressable';
import { WWButton } from '../WWButton';
import { WWBlankSpace } from '../WWBlankSpace';
import { useColor } from '../../../../model';
import { useDimensions } from '../../../../hooks';
import { IconComponent, ImageName } from '../../../../assets';
import { hp, useStylesheet, wp } from '../../../../controller';
import { FontSize } from '../../../../constants';
import { FontFamily } from '../../../../assets/fonts';

type SelectedTabDataType = "activeLineUp" | "history"
type TabBarProps = {
  title?: string;
  isHeaderPickShow?: boolean;
  onClickFilter?: () => void;
  filterBoxText?: string;
  isBack?: boolean;
  selectedTabData?: SelectedTabDataType;
  onTabPress?: (tabType: SelectedTabDataType) => void;
};

const TabBar: React.FC<TabBarProps> = ({
  title,
  isHeaderPickShow = false,
  onClickFilter,
  filterBoxText = "Substitutions & line-up changes",
  isBack = false,
  selectedTabData = "activeLineUp",
  onTabPress
}) => {
  const styles = useStylesheet(tabBarStyles);
  const colors = useColor();
  const dimension = useDimensions();
  const navigation = useNavigation();
  const [selectedTabDataLoc, setSelectedTabDataLoc] = useState(selectedTabData);

  useEffect(() => {
    setSelectedTabDataLoc(selectedTabData);
  }, [selectedTabData]);

  // for apply tab
  const onApplyTab = (type: SelectedTabDataType) => {
    setSelectedTabDataLoc(type);
    if (onTabPress) {
      onTabPress(type);
    }
  }


  return (
    <WWView style={styles.container}>
      {/* <LinearGradient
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
      > */}
      <>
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

        {onTabPress && (
          <WWView
            style={{
              paddingVertical: 5,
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
              backgroundColor: '#6b7be4ff',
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
        </>
      {/* </LinearGradient> */}

      {/* <WWView style={{ marginHorizontal: 30, top: -19 }}>
        <Image
          source={ImageName.HeaderCurve}
          style={{ width: "100%", resizeMode: 'contain', height: 20 }}
        />
      </WWView> */}
    </WWView>
  );
};

export default TabBar;


// usage
