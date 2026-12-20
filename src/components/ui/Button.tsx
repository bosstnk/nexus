import type { ComponentProps } from "react";

const variants = {
  primary:
    "bg-primary text-inverse hover:bg-primary-hover active:bg-primary-active",
  outline:
    "border border-line-strong bg-surface text-foreground hover:bg-raised active:bg-raised-strong",
  danger: "bg-danger text-inverse hover:bg-danger-dark active:bg-danger-dark",
};

const sizes = {
  base: "h-10 px-4",
  large: "h-11 px-6",
};

type Variant = keyof typeof variants;
type Size = keyof typeof sizes;

type ButtonProps = ComponentProps<"button"> & {
  variant?: Variant;
  size?: Size;
};

// ใช้กับ <Link> ที่อยากให้หน้าตาเหมือนปุ่ม
export function buttonClass(variant: Variant = "primary", size: Size = "base") {
  return `inline-flex cursor-pointer items-center justify-center rounded-lg text-body-1 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-50 ${sizes[size]} ${variants[variant]}`;
}

export default function Button({
  type = "button",
  variant,
  size,
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${buttonClass(variant, size)} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
