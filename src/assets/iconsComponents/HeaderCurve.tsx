// icon component for Close Eye
import * as React from "react";
import Svg, { Path, SvgProps } from "react-native-svg";

const HeaderCurve = (props: SvgProps) => (
    <Svg
        width={371}
        height={20}
        viewBox="0 0 371 20"
        fill="none"
        {...props}
    >
        <Path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M187.122 0C243.593 0 321.359 11.761 366.229 19.4629C367.511 19.6828 368.785 19.8191 370.048 19.8779V19.9121H2.82227C4.53217 19.9089 6.26729 19.7628 8.01465 19.4629C52.8855 11.761 130.651 0 187.122 0ZM0 19.7842C0.931559 19.8688 1.87289 19.9139 2.82227 19.9121H0V19.7842Z"
            fill="white"
        />
    </Svg>
);
export default HeaderCurve;