import type { ComponentProps } from "react";

export default function Input({
  className = "",
  ...props
}: ComponentProps<"input">) {
  return (
    <input
      className={`h-10 rounded-lg border border-line-strong bg-surface px-3 text-body-1 text-foreground transition-colors focus:border-primary focus:outline-2 focus:outline-primary/20 ${className}`}
      {...props}
    />
  );
}
