import * as React from "react";
import Svg, { Path, Defs, LinearGradient, Stop, SvgProps } from "react-native-svg";
const CardTriangleOrange = (props: SvgProps) => (
    <Svg
        width={162}
        height={114}
        viewBox="0 0 162 114"
        fill="none"
        {...props}
    >
        <Path
            opacity={0.15}
            d="M103.006 85.4978L131.651 39.5159C134.491 34.96 129.738 29.7923 123.102 30.2114L56.0949 34.453C49.4546 34.8721 45.9087 40.5671 49.7095 44.7039L88.0713 86.4442C91.8721 90.5776 100.171 90.0538 103.006 85.4978Z"
            fill="url(#paint0_linear_613_1279)"
        />
        <Path
            opacity={0.15}
            d="M105.035 106.319L159.883 17.9314C165.32 9.17382 156.219 -0.759616 143.513 0.0459727L15.2101 8.19931C2.49544 9.0049 -4.29427 19.9518 2.98348 27.9038L76.4374 108.138C83.7151 116.083 99.6063 115.076 105.035 106.319Z"
            fill="url(#paint1_linear_613_1279)"
        />
        <Path
            opacity={0.15}
            d="M130.803 71.0603L159.448 25.0784C162.288 20.5225 157.534 15.3548 150.899 15.7739L83.8918 20.0155C77.2515 20.4346 73.7055 26.1296 77.5064 30.2664L115.868 72.0067C119.669 76.1401 127.968 75.6163 130.803 71.0603Z"
            fill="url(#paint2_linear_613_1279)"
        />
        <Defs>
            <LinearGradient
                id="paint0_linear_613_1279"
                x1={134.603}
                y1={63.1995}
                x2={48.6641}
                y2={42.7211}
                gradientUnits="userSpaceOnUse"
            >
                <Stop stopColor="white" stopOpacity={0} />
                <Stop offset={1} stopColor="#FF7300" stopOpacity={0.5} />
            </LinearGradient>
            <LinearGradient
                id="paint1_linear_613_1279"
                x1={165.534}
                y1={63.4565}
                x2={0.913311}
                y2={24.3808}
                gradientUnits="userSpaceOnUse"
            >
                <Stop stopColor="white" stopOpacity={0} />
                <Stop offset={1} stopColor="#FF7300" stopOpacity={0.5} />
            </LinearGradient>
            <LinearGradient
                id="paint2_linear_613_1279"
                x1={162.4}
                y1={48.762}
                x2={76.461}
                y2={28.2836}
                gradientUnits="userSpaceOnUse"
            >
                <Stop stopColor="white" stopOpacity={0} />
                <Stop offset={1} stopColor="#FF7300" stopOpacity={0.5} />
            </LinearGradient>
        </Defs>
    </Svg>
);
export default CardTriangleOrange;
