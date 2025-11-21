import * as React from "react";
import Svg, { Path, Defs, LinearGradient, Stop, SvgProps } from "react-native-svg";
const CardTriangle = (props: SvgProps) => (
    <Svg
        width={202}
        height={206}
        viewBox="0 0 202 206"
        fill="none"
        // xmlns="http://www.w3.org/2000/svg"
        {...props}
    >
        <Path
            d="M128.846 154.801L164.677 71.5479C168.228 63.2991 162.283 53.9427 153.982 54.7015L70.1658 62.3812C61.8597 63.14 57.4242 73.451 62.1785 80.941L110.164 156.514C114.918 163.998 125.299 163.05 128.846 154.801Z"
            fill="url(#paint0_linear_543_597)"
        />
        <Path
            d="M131.384 192.496L199.992 32.4658C206.793 16.6097 195.408 -1.37533 179.515 0.0832363L19.0258 14.8453C3.12146 16.3039 -5.37154 36.1239 3.73193 50.5214L95.6127 195.79C104.716 210.176 124.594 208.352 131.384 192.496Z"
            fill="url(#paint1_linear_543_597)"
        />
        <Path
            d="M163.616 128.66L199.447 45.4073C202.999 37.1585 197.053 27.8021 188.753 28.5609L104.936 36.2406C96.6302 36.9994 92.1947 47.3104 96.949 54.8004L144.934 130.374C149.689 137.857 160.07 136.909 163.616 128.66Z"
            fill="url(#paint2_linear_543_597)"
        />
        <Defs>
            <LinearGradient
                id="paint0_linear_543_597"
                x1={168.368}
                y1={114.428}
                x2={57.7645}
                y2={96.2198}
                gradientUnits="userSpaceOnUse"
            >
                <Stop stopColor="white" stopOpacity={0} />
                <Stop offset={1} stopColor="white" stopOpacity={0.2} />
            </LinearGradient>
            <LinearGradient
                id="paint1_linear_543_597"
                x1={207.061}
                y1={114.892}
                x2={-4.76313}
                y2={80.1545}
                gradientUnits="userSpaceOnUse"
            >
                <Stop stopColor="white" stopOpacity={0} />
                <Stop offset={1} stopColor="white" stopOpacity={0.2} />
            </LinearGradient>
            <LinearGradient
                id="paint2_linear_543_597"
                x1={203.139}
                y1={88.2878}
                x2={92.535}
                y2={70.0792}
                gradientUnits="userSpaceOnUse"
            >
                <Stop stopColor="white" stopOpacity={0} />
                <Stop offset={1} stopColor="white" stopOpacity={0.2} />
            </LinearGradient>
        </Defs>
    </Svg>
);
export default CardTriangle;
