// icon component for Dashboard
import * as React from "react";
import Svg, { Path, Rect, SvgProps } from "react-native-svg";

const VegIcon = (props: SvgProps) => (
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
            stroke="#4CAF50"
            strokeWidth={1.12102}
        />
        <Rect
            x={4.48438}
            y={4.48438}
            width={6.72611}
            height={6.72611}
            rx={3.36306}
            fill="#4CAF50"
        />
    </Svg>
);
export default VegIcon;