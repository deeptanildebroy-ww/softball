import * as React from "react";
import Svg, { Path, SvgProps } from "react-native-svg";

interface ThreeArrowIconProps extends SvgProps {
  size?: number;
  strokeColor?: string;
  strokeWidth?: number;
  opacities?: [number, number, number]; // For the three paths
  showPaths?: [boolean, boolean, boolean];
}

const ThreeArrowIcon: React.FC<ThreeArrowIconProps> = ({
  size = 22,
  strokeColor = "white",
  strokeWidth = 2,
  opacities = [0.5, 0.2, 1.0],
  showPaths = [true, true, true],
  ...props
}) => {
  const pathData = [
    "M9 7L13 11L9 15",
    "M16 7L20 11L16 15",
    "M2 7L6 11L2 15"
  ];

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 22 22"
      fill="none"
      {...props}
    >
      {showPaths[0] && (
        <Path
          opacity={opacities[0]}
          d={pathData[0]}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {showPaths[1] && (
        <Path
          opacity={opacities[1]}
          d={pathData[1]}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {showPaths[2] && (
        <Path
          opacity={opacities[2]}
          d={pathData[2]}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </Svg>
  );
};

export default ThreeArrowIcon;
