import * as React from "react";
import Svg, { Circle, Path } from "react-native-svg";
const StarBackground = (props) => (
  <Svg
    width={232}
    height={130}
    viewBox="0 0 232 130"
    fill="none"
    {...props}
  >
    <Circle cx={91} cy={4} r={3.5} stroke="#acb5c1" />
    <Circle opacity={0.4} cx={229} cy={83} r={2.5} stroke="#acb5c1" />
    <Circle cx={4} cy={68} r={3.5} stroke="#acb5c1" />
    <Circle cx={218} cy={90} r={3.5} stroke="#66d3f5" />
    <Path
      d="M11.497 33.291v6.417M8.29 36.499h6.417m202.79 19.792v6.417m-3.208-3.209h6.417M38.181 62.82l-5.362 5.362m0-5.362 5.362 5.362"
      stroke="#455465"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="m29.769 56.232-4.538 4.537m0-4.538 4.538 4.538"
      stroke="#66d3f5"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={0.4}
    />
    <Path
      d="m216.594 119.406-6.188 6.187m0-6.187 6.188 6.187"
      stroke="#455465"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={0.4}
    />
    <Path
      d="m209.769 113.232-4.538 4.537m0-4.537 4.538 4.537"
      stroke="#455465"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="m205.769 39.232-4.538 4.537m0-4.538 4.538 4.538"
      stroke="#66d3f5"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={0.4}
    />
    <Path
      d="M41 9.375a.687.687 0 0 1 .688.688v4.124a.687.687 0 1 1-1.376 0v-4.124A.687.687 0 0 1 41 9.375m0 13.75a.687.687 0 0 1 .688.688v4.125a.687.687 0 1 1-1.376 0v-4.125a.687.687 0 0 1 .688-.688M50.625 19a.687.687 0 0 1-.687.688h-4.126a.687.687 0 1 1 0-1.375h4.126a.687.687 0 0 1 .687.687m-13.75 0a.687.687 0 0 1-.687.688h-4.126a.687.687 0 1 1 0-1.375h4.126a.687.687 0 0 1 .687.687m-2.681-6.806a.69.69 0 0 1 .972 0l2.919 2.917a.688.688 0 0 1-.972.973l-2.92-2.918a.69.69 0 0 1 0-.972m9.722 9.722a.687.687 0 0 1 .973 0l2.917 2.918a.687.687 0 0 1-.972.972l-2.918-2.918a.687.687 0 0 1 0-.972m3.89-9.72a.687.687 0 0 1 0 .97l-2.917 2.919a.688.688 0 0 1-.973-.972l2.918-2.918a.687.687 0 0 1 .972 0m-9.722 9.72a.687.687 0 0 1 0 .973l-2.918 2.917a.687.687 0 0 1-.972-.972l2.917-2.918a.687.687 0 0 1 .973 0"
      fill="#66d3f5"
    />
  </Svg>
);
export default StarBackground;
