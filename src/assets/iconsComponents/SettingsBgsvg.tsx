import * as React from "react";
import Svg, { Path, Defs, LinearGradient, Stop, SvgProps } from "react-native-svg";
const SVGComponent = (props: SvgProps) => (
    <Svg
        width={202}
        height={65}
        viewBox="0 0 202 65"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        {...props}
    >
        <Path
            opacity={0.35}
            d="M128.509 48.2628L164.247 22.3084C167.789 19.7368 161.859 16.8199 153.58 17.0565L69.9826 19.4506C61.6982 19.6872 57.2743 22.9017 62.0162 25.2367L109.876 48.7969C114.618 51.1301 124.972 50.8344 128.509 48.2628Z"
            fill="url(#paint0_linear_634_558)"
        />
        <Path
            opacity={0.35}
            d="M131.041 60.0114L199.47 10.1213C206.253 5.17814 194.898 -0.428764 179.046 0.0259492L18.9761 4.62808C3.11331 5.0828 -5.35752 11.2618 3.72218 15.7502L95.3631 61.0382C104.443 65.523 124.269 64.9546 131.041 60.0114Z"
            fill="url(#paint1_linear_634_558)"
        />
        <Path
            opacity={0.35}
            d="M163.189 40.1104L198.926 14.156C202.469 11.5845 196.539 8.66757 188.26 8.90412L104.662 11.2983C96.3779 11.5349 91.954 14.7493 96.6959 17.0844L144.556 40.6446C149.298 42.9777 159.652 42.682 163.189 40.1104Z"
            fill="url(#paint2_linear_634_558)"
        />
        <Defs>
            <LinearGradient
                id="paint0_linear_634_558"
                x1={167.929}
                y1={35.6765}
                x2={79.2297}
                y2={-11.0408}
                gradientUnits="userSpaceOnUse"
            >
                <Stop stopColor="white" stopOpacity={0} />
                <Stop offset={1} stopColor="#1890EA" />
            </LinearGradient>
            <LinearGradient
                id="paint1_linear_634_558"
                x1={206.52}
                y1={35.8179}
                x2={36.396}
                y2={-53.4382}
                gradientUnits="userSpaceOnUse"
            >
                <Stop stopColor="white" stopOpacity={0} />
                <Stop offset={1} stopColor="#1890EA" />
            </LinearGradient>
            <LinearGradient
                id="paint2_linear_634_558"
                x1={202.608}
                y1={27.5242}
                x2={113.909}
                y2={-19.1931}
                gradientUnits="userSpaceOnUse"
            >
                <Stop stopColor="white" stopOpacity={0} />
                <Stop offset={1} stopColor="#1890EA" />
            </LinearGradient>
        </Defs>
    </Svg>
);
export default SVGComponent;
