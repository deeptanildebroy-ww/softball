import * as React from "react";
import Svg, { Path, SvgProps } from "react-native-svg";
const KebabIcon = (props: SvgProps) => (
    <Svg
        width={22}
        height={22}
        viewBox="0 0 22 22"
        fill={props.fill || "white"}
        // xmlns="http://www.w3.org/2000/svg"
        {...props}
    >
        <Path
            d="M11 6C11.5523 6 12 5.55228 12 5C12 4.44772 11.5523 4 11 4C10.4477 4 10 4.44772 10 5C10 5.55228 10.4477 6 11 6Z"
            stroke={props.stroke || "white"}
            strokeWidth={1.9}
            strokeLinecap="round"
            strokeLinejoin="round"
        />
        <Path
            d="M11 12C11.5523 12 12 11.5523 12 11C12 10.4477 11.5523 10 11 10C10.4477 10 10 10.4477 10 11C10 11.5523 10.4477 12 11 12Z"
            stroke={props.stroke || "white"}
            strokeWidth={1.9}
            strokeLinecap="round"
            strokeLinejoin="round"
        />
        <Path
            d="M11 18C11.5523 18 12 17.5523 12 17C12 16.4477 11.5523 16 11 16C10.4477 16 10 16.4477 10 17C10 17.5523 10.4477 18 11 18Z"
            stroke={props.stroke || "white"}
            strokeWidth={1.9}
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </Svg>
);
export default KebabIcon;
