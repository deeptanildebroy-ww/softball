import * as React from "react";
import Svg, { Path, Defs, LinearGradient, Stop, SvgProps } from "react-native-svg";
const SVGComponent = (props: SvgProps) => (
    <Svg
        width={172}
        height={114}
        viewBox="0 0 172 114"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        {...props}
    >
        <Path
            opacity={0.35}
            d="M109.328 85.6915L139.732 39.6071C142.746 35.041 137.7 29.8618 130.657 30.2818L59.5358 34.5329C52.4878 34.9529 48.7241 40.6605 52.7583 44.8066L93.4756 86.6399C97.5098 90.7826 106.319 90.2576 109.328 85.6915Z"
            fill="url(#paint0_linear_563_602)"
        />
        <Path
            opacity={0.35}
            d="M111.484 106.556L169.701 17.9713C175.471 9.19427 165.811 -0.76131 152.325 0.0460752L16.1441 8.2176C2.64867 9.02498 -4.55795 19.9963 3.16668 27.966L81.1309 108.379C88.8555 116.342 105.722 115.333 111.484 106.556Z"
            fill="url(#paint1_linear_563_602)"
        />
        <Path
            opacity={0.35}
            d="M138.838 71.2208L169.241 25.1364C172.255 20.5703 167.21 15.3911 160.167 15.8111L89.0456 20.0622C81.9975 20.4822 78.2338 26.1898 82.2681 30.3359L122.985 72.1692C127.02 76.3119 135.828 75.7869 138.838 71.2208Z"
            fill="url(#paint2_linear_563_602)"
        />
        <Defs>
            <LinearGradient
                id="paint0_linear_563_602"
                x1={142.864}
                y1={63.3435}
                x2={52.2407}
                y2={40.4736}
                gradientUnits="userSpaceOnUse"
            >
                <Stop stopColor="white" stopOpacity={0} />
                <Stop offset={1} stopColor="#1890EA" />
            </LinearGradient>
            <LinearGradient
                id="paint1_linear_563_602"
                x1={175.699}
                y1={63.598}
                x2={2.09509}
                y2={19.9571}
                gradientUnits="userSpaceOnUse"
            >
                <Stop stopColor="white" stopOpacity={0} />
                <Stop offset={1} stopColor="#1890EA" />
            </LinearGradient>
            <LinearGradient
                id="paint2_linear_563_602"
                x1={172.374}
                y1={48.8728}
                x2={81.7504}
                y2={26.0029}
                gradientUnits="userSpaceOnUse"
            >
                <Stop stopColor="white" stopOpacity={0} />
                <Stop offset={1} stopColor="#1890EA" />
            </LinearGradient>
        </Defs>
    </Svg>
);
export default SVGComponent;
