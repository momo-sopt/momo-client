import type { SVGProps } from "react";
const CheckIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={16}
    height={16}
    fill="none"
    viewBox="0 0 16 16"
    aria-hidden="true"
    {...props}
  >
    <path stroke="currentColor" strokeWidth={2} d="m3 8 3 3 7-7" />
  </svg>
);
export default CheckIcon;
