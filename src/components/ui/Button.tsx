import type { ComponentProps } from "react";

const variants = {
  primary:
    "bg-primary text-inverse hover:bg-primary-hover active:bg-primary-active",
  outline:
    "border border-line-strong bg-surface text-foreground hover:bg-raised active:bg-raised-strong",
};

type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof variants;
};

export default function Button({
  type = "button",
  variant = "primary",
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`h-10 cursor-pointer rounded-lg px-4 text-body-1 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
