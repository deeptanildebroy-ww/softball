// import * as React from "react";
// import Svg, { Path, Defs, LinearGradient, Stop, SvgProps } from "react-native-svg";
// const CardTriangleGreen = (props: SvgProps) => (
//     <Svg
//         width={202}
//         height={146}
//         viewBox="0 0 202 146"
//         fill="none"
//         {...props}
//     >
//         <Path
//             opacity={0.2}
//             d="M131.384 136.338L199.992 22.9943C206.793 11.7641 195.408 -0.974096 179.515 0.0589532L19.0258 10.5144C3.12146 11.5475 -5.37154 25.5853 3.73193 35.7825L95.6127 138.671C104.716 148.86 124.594 147.568 131.384 136.338Z"
//             fill="url(#paint0_linear_629_552)"
//         />
//         <Defs>
//             <LinearGradient
//                 id="paint0_linear_629_552"
//                 x1={207.061}
//                 y1={81.3736}
//                 x2={0.608259}
//                 y2={33.5718}
//                 gradientUnits="userSpaceOnUse"
//             >
//                 <Stop stopColor="white" stopOpacity={0} />
//                 <Stop offset={1} stopColor="#4BB857" stopOpacity={0.5} />
//             </LinearGradient>
//         </Defs>
//     </Svg>
// );
// export default CardTriangleGreen;


import * as React from "react";
import Svg, { Path, Defs, LinearGradient, Stop, SvgProps } from "react-native-svg";
const CardTriangleGreen = (props: SvgProps) => (
    <Svg
        width={202}
        height={146}
        viewBox="0 0 202 146"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        {...props}
    >
        <Path
            opacity={0.2}
            d="M128.846 109.64L164.677 50.6753C168.228 44.8329 162.283 38.2061 153.982 38.7436L70.1658 44.1828C61.8597 44.7202 57.4242 52.0231 62.1785 57.3281L110.164 110.854C114.918 116.154 125.299 115.483 128.846 109.64Z"
            fill="url(#paint0_linear_634_559)"
        />
        <Path
            opacity={0.2}
            d="M131.384 136.338L199.992 22.9943C206.793 11.7641 195.408 -0.974096 179.515 0.0589532L19.0258 10.5144C3.12146 11.5475 -5.37154 25.5853 3.73193 35.7825L95.6127 138.671C104.716 148.86 124.594 147.568 131.384 136.338Z"
            fill="url(#paint1_linear_634_559)"
        />
        <Path
            opacity={0.2}
            d="M163.616 91.1266L199.447 32.1616C202.999 26.3193 197.053 19.6925 188.753 20.2299L104.936 25.6691C96.6302 26.2066 92.1947 33.5095 96.949 38.8144L144.934 92.3401C149.689 97.6407 160.07 96.9689 163.616 91.1266Z"
            fill="url(#paint2_linear_634_559)"
        />
        <Defs>
            <LinearGradient
                id="paint0_linear_634_559"
                x1={168.368}
                y1={81.046}
                x2={60.5899}
                y2={55.994}
                gradientUnits="userSpaceOnUse"
            >
                <Stop stopColor="white" stopOpacity={0} />
                <Stop offset={1} stopColor="#4BB857" stopOpacity={0.5} />
            </LinearGradient>
            <LinearGradient
                id="paint1_linear_634_559"
                x1={207.061}
                y1={81.3736}
                x2={0.608259}
                y2={33.5718}
                gradientUnits="userSpaceOnUse"
            >
                <Stop stopColor="white" stopOpacity={0} />
                <Stop offset={1} stopColor="#4BB857" stopOpacity={0.5} />
            </LinearGradient>
            <LinearGradient
                id="paint2_linear_634_559"
                x1={203.139}
                y1={62.5323}
                x2={95.3604}
                y2={37.4803}
                gradientUnits="userSpaceOnUse"
            >
                <Stop stopColor="white" stopOpacity={0} />
                <Stop offset={1} stopColor="#4BB857" stopOpacity={0.5} />
            </LinearGradient>
        </Defs>
    </Svg>
);
export default CardTriangleGreen;
