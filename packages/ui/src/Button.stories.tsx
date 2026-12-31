import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Button } from "./Button";

const meta = {
  component: Button,
  args: {
    children: "참여하기",
    className:
      "rounded-lg bg-primary-100 px-4 py-3 text-body-sb-16 text-white disabled:bg-gray-200",
    disabled: false,
    onClick: fn(),
  },
  argTypes: {
    children: { control: "text" },
    className: { control: "text" },
    disabled: { control: "boolean" },
  },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Secondary: Story = {
  args: {
    children: "취소",
    className:
      "rounded-lg bg-gray-100 px-4 py-3 text-body-sb-16 text-gray-900 disabled:text-gray-400",
  },
};
