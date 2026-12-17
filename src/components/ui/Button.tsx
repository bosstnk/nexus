import type { ComponentProps } from "react";

export default function Button({
  type = "button",
  className = "",
  children,
  ...props
}: ComponentProps<"button">) {
  return (
    <button
      type={type}
      className={`h-10 cursor-pointer rounded-lg bg-primary px-4 text-body-1 font-medium text-inverse transition-colors hover:bg-primary-hover active:bg-primary-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-50 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
