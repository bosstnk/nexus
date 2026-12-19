import type { ComponentProps } from "react";

const variants = {
  primary:
    "bg-primary text-inverse hover:bg-primary-hover active:bg-primary-active",
  outline:
    "border border-line-strong bg-surface text-foreground hover:bg-raised active:bg-raised-strong",
  danger: "bg-danger text-inverse hover:bg-danger-dark active:bg-danger-dark",
};

type Variant = keyof typeof variants;

type ButtonProps = ComponentProps<"button"> & { variant?: Variant };

// ใช้กับ <Link> ที่อยากให้หน้าตาเหมือนปุ่ม
export function buttonClass(variant: Variant = "primary") {
  return `inline-flex h-10 cursor-pointer items-center justify-center rounded-lg px-4 text-body-1 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-50 ${variants[variant]}`;
}

export default function Button({
  type = "button",
  variant,
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${buttonClass(variant)} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
