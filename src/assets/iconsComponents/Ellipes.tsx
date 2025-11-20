import * as React from "react";
import Svg, { Circle, Defs, RadialGradient, Stop, SvgProps } from "react-native-svg";
const SVGComponent = (props: SvgProps) => (
    <Svg
        width={10}
        height={10}
        viewBox="0 0 10 10"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        {...props}
    >
        <Circle cx={5} cy={5} r={5} fill="url(#paint0_radial_401_54026)" />
        <Defs>
            <RadialGradient
                id="paint0_radial_401_54026"
                cx={0}
                cy={0}
                r={1}
                gradientUnits="userSpaceOnUse"
                gradientTransform="translate(5) rotate(90) scale(9.98947 21.3829)"
            >
                <Stop stopColor="#6E83FF" />
                <Stop offset={0.653602} stopColor="#344BDD" />
                <Stop offset={1} stopColor="#162CB8" />
            </RadialGradient>
        </Defs>
    </Svg>
);
export default SVGComponent;
