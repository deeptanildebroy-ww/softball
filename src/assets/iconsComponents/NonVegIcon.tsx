// icon component for Dashboard
import * as React from "react";
import Svg, { Path, Rect, SvgProps } from "react-native-svg";

const NonVegIcon = (props: SvgProps) => (
    <Svg
        width={20}
        height={20}
        viewBox="0 0 16 16"
        fill="none"
        {...props}
    >
        <Rect
            x={0.560584}
            y={0.560584}
            width={14.5732}
            height={14.5732}
            rx={1.56051}
            fill="white"
            stroke="#FD3454"
            strokeWidth={1.12102}
        />
        <Path
            d="M7.22827 4.32109C7.53619 3.78776 8.30599 3.78776 8.61391 4.32109L11.3852 9.12109C11.6931 9.65443 11.3082 10.3211 10.6924 10.3211H5.14981C4.53397 10.3211 4.14907 9.65443 4.45699 9.12109L7.22827 4.32109Z"
            fill="#FD3454"
        />
    </Svg>
);
export default NonVegIcon;