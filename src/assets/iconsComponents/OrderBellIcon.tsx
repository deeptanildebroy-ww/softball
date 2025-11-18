// icon component for Open Eye
import * as React from "react";
import Svg, { Path, SvgProps } from "react-native-svg";

const OrderBellIcon = (props: SvgProps) => (
    <Svg
        width={17}
        height={13}
        viewBox="0 0 17 13"
        fill="none"
        {...props}
    >
        <Path
            d="M16.15 8.9375C16.15 5.17969 13.1691 2.07919 9.35 1.67294V0H7.65V1.67294C3.83095 2.07919 0.85 5.17969 0.85 8.9375V10.5625H16.15V8.9375ZM0 11.375H17V13H0V11.375Z"
            fill="white"
        />
    </Svg>
);
export default OrderBellIcon;