import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const checkIsTypographyToken = (value: string) =>
  /^(title|body|caption)-/.test(value);

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [checkIsTypographyToken],
    },
  },
});

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
