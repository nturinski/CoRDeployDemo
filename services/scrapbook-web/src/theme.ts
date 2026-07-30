import {
  createLightTheme,
  createDarkTheme,
  type BrandVariants,
  type Theme,
} from "@fluentui/react-components";

const brandRamp: BrandVariants = {
  10: "#FCE8ED",
  20: "#F9D0DB",
  30: "#F5A8BE",
  40: "#F180A1",
  50: "#ED5F87",
  60: "#E74C6F",
  70: "#D93D60",
  80: "#C43456",
  90: "#AE2C4C",
  100: "#982443",
  110: "#821D39",
  120: "#6C1630",
  130: "#561026",
  140: "#400A1D",
  150: "#2A0513",
  160: "#14020A",
};

export const lightTheme: Theme = {
  ...createLightTheme(brandRamp),
  colorNeutralBackground1: "#FEFCFA",
  colorNeutralForeground1: "#2D2A26",
  colorNeutralForeground2: "#8C8580",
  colorNeutralStroke1: "#EDE8E4",
  colorBrandForeground1: "#E74C6F",
  colorBrandBackground: "#E74C6F",
};

export const darkTheme: Theme = {
  ...createDarkTheme(brandRamp),
  colorBrandForeground1: "#F180A1",
  colorBrandForeground2: "#F5A8BE",
};
