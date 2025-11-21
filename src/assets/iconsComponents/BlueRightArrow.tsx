import * as React from "react";
import Svg, { Path, Defs, RadialGradient, Stop, SvgProps } from "react-native-svg";
const SVGComponent = (props: SvgProps) => (
    <Svg
        width={35}
        height={35}
        viewBox="0 0 35 35"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        {...props}
    >
        <Path
            d="M35 17.5C35 7.83502 27.165 0 17.5 0C7.83502 0 0 7.83502 0 17.5C0 27.165 7.83502 35 17.5 35C27.165 35 35 27.165 35 17.5Z"
            fill="url(#paint0_radial_401_54826)"
        />
        <Path
            d="M17.5 24.5L24.5 17.5M24.5 17.5L17.5 10.5M24.5 17.5L10.5 17.5"
            stroke="white"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
        <Defs>
            <RadialGradient
                id="paint0_radial_401_54826"
                cx={0}
                cy={0}
                r={1}
                gradientUnits="userSpaceOnUse"
                gradientTransform="translate(17.5) rotate(90) scale(34.9632 74.8402)"
            >
                <Stop stopColor="#6E83FF" />
                <Stop offset={0.653602} stopColor="#344BDD" />
                <Stop offset={1} stopColor="#162CB8" />
            </RadialGradient>
        </Defs>
    </Svg>
);
export default SVGComponent;
