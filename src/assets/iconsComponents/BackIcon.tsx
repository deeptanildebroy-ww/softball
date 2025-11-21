// icon component for back
import * as React from "react";
import Svg, { G, Path, SvgProps } from "react-native-svg";

const BackIcon = (props:SvgProps) => (
    <Svg
        width="25px"
        height="25px"
        viewBox="0 0 1024 1024"
        {...props}
    >
        <Path fill="#ffffff" d="M224 480h640a32 32 0 110 64H224a32 32 0 010-64z" />
        <Path
            fill="#ffffff"
            d="M237.248 512l265.408 265.344a32 32 0 01-45.312 45.312l-288-288a32 32 0 010-45.312l288-288a32 32 0 1145.312 45.312L237.248 512z"
        />
    </Svg>
);
export default BackIcon;
