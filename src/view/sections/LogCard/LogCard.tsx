// LogCard.tsx
import React from 'react';
import { View, Image, Text, StyleSheet } from 'react-native';
import { FontFamily } from "../../../assets/fonts";
import { FontSize } from "../../../constants";
import { success, info, target, swap } from '../../../assets/images';
import { WWText, WWView } from '../../components';
import { BluecardsvgIcon, CardTriangleOrange } from '../../../assets/iconsComponents';
import CardTriangleGreen from '../../../assets/iconsComponents/CardTriangleGreen';
import { hp } from '../../../controller';
import { ColorName, useColor } from '../../../model';

type LogType = "target" | "info" | "swap" | "success"

export interface GameLogItem {
  id: string,
  type: LogType;
  log: string;
  timestamp: string;
}

const iconMap = {
  success,
  info,
  swap,
  target,
};

const LogCard: React.FC<{ item: GameLogItem; index: number }> = ({ item, index }) => {
  // Compose conditional styles (no inline)
  const cardStyles = [
    styles.logcard,
    item.type === "success" && styles.highlightedCard
  ].filter(Boolean);
  const color = useColor();

  return (
    <WWView style={cardStyles}>
      <WWView style={styles.imagecontainer}>
        <Image
          source={iconMap[item.type]}
          style={styles.iconImage}
        />
      </WWView>
      <WWView style={styles.textContainer}>
        <WWText style={styles.descriptionText} color={color?.[ColorName.grey4]}>
          {item.log}
        </WWText>
      </WWView>

      <WWView style={styles.svgContainer}>
        {item.type != "success" ? <CardTriangleOrange /> : <CardTriangleGreen />}
      </WWView>
      <WWText style={styles.timeText}>
        {new Date(item.timestamp).toLocaleTimeString(undefined, { hour12: false })}
      </WWText>
    </WWView>
  );
};

export default LogCard;

// Stylesheet at the bottom of the file
const styles = StyleSheet.create({
  logcard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    // paddingHorizontal: 12,
    paddingHorizontal: hp(1.5),
    // paddingVertical: 15,
    paddingVertical: hp(2),
    marginBottom: 12,
    gap: 10,
    borderColor: "#B7E0FF",
    borderWidth: 1,
    overflow: "hidden"
  },
  highlightedCard: {
    backgroundColor: "#E3FFE6", // Highlight for the first item
  },
  imagecontainer: {
    height: 45,
    width: 45,
    borderRadius: 45,
    // backgroundColor: "#E8F2FF",
    justifyContent: "center",
    alignItems: "center",
  },
  iconImage: {
    height: "100%",
    width: "100%",
    resizeMode: "contain",
  },
  textContainer: {
    flex: 1,
    paddingHorizontal: 10,
  },
  descriptionText: {
    fontSize: FontSize.Size.small_3x,
    fontWeight: "500",
    fontFamily: FontFamily.INTER.MEDIUM,
  },
  timeText: {
    fontSize: FontSize.Size.small_2x,
    color: "#777",
    fontFamily: FontFamily.INTER.REGULAR,
    fontWeight: 900,
    alignSelf: "flex-start"
  },
  svgContainer: {
    position: 'absolute',
    right: -50,
    top: -10,
    bottom: 0,
    justifyContent: 'center',
  },
});
