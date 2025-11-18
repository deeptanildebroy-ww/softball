// icon component for back
import * as React from "react";
import Svg, { Path, SvgProps } from "react-native-svg";

interface DrawerMenuIconProps extends SvgProps {
    stroke?: string;
    fill?: string;
}
const DrawerMenuIcon = ({ stroke = "rgb(0, 0, 0)", fill= "#15AE99", ...props }: DrawerMenuIconProps) => (
    <Svg
    fill={fill}
    width="30px"
    height="30px"
    viewBox="0 0 24 24"
    id="menu"
    data-name="Flat Line"
    {...props}
  >
    <Path
      id="primary"
      d="M3,12H21M9,18H21M3,6H15"
      fill="none"
      stroke="rgb(0, 0, 0)"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
    />
  </Svg>
);
export default DrawerMenuIcon;