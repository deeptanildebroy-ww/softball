// icon component for Close Eye
import * as React from "react";
import Svg, { Defs, LinearGradient, Path, Stop, SvgProps } from "react-native-svg";

const HeaderPick = (props: SvgProps) => (
    <Svg
        width={100}
        height={80}
        viewBox="0 0 188 142"
        fill="none"
        {...props}
    >
        <Path
            d="M63.8671 3.13065C6.86898 20.9404 -27.8642 128.689 29.1339 141.156C63.8671 148.753 70.9919 103 103.053 85.9478C127.099 73.1589 154.708 81.4933 175.192 71.6982C224.174 48.2756 120.865 -14.6791 63.8671 3.13065Z"
            fill="url(#paint0_linear_401_48971)"
        />
        <Defs>
            <LinearGradient
                id="paint0_linear_401_48971"
                x1={162.5}
                y1={8.00001}
                x2={11.0021}
                y2={142.002}
                gradientUnits="userSpaceOnUse"
            >
                <Stop stopColor="#233ACC" />
                <Stop offset={1} stopColor="#586EF6" />
            </LinearGradient>
        </Defs>
    </Svg>
);
export default HeaderPick;