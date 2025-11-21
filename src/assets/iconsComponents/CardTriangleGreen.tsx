import * as React from "react";
import Svg, { Path, Defs, LinearGradient, Stop, SvgProps } from "react-native-svg";
const CardTriangleGreen = (props: SvgProps) => (
    <Svg
        width={202}
        height={146}
        viewBox="0 0 202 146"
        fill="none"
        {...props}
    >
        <Path
            opacity={0.2}
            d="M131.384 136.338L199.992 22.9943C206.793 11.7641 195.408 -0.974096 179.515 0.0589532L19.0258 10.5144C3.12146 11.5475 -5.37154 25.5853 3.73193 35.7825L95.6127 138.671C104.716 148.86 124.594 147.568 131.384 136.338Z"
            fill="url(#paint0_linear_629_552)"
        />
        <Defs>
            <LinearGradient
                id="paint0_linear_629_552"
                x1={207.061}
                y1={81.3736}
                x2={0.608259}
                y2={33.5718}
                gradientUnits="userSpaceOnUse"
            >
                <Stop stopColor="white" stopOpacity={0} />
                <Stop offset={1} stopColor="#4BB857" stopOpacity={0.5} />
            </LinearGradient>
        </Defs>
    </Svg>
);
export default CardTriangleGreen;
