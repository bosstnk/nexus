import type { ComponentProps } from "react";

// ใช้ร่วมกับ Select
export const inputClass =
  "h-10 rounded-lg border border-line-strong bg-surface px-3 text-body-1 text-foreground transition-colors focus:border-primary focus:outline-2 focus:outline-primary/20";

export default function Input({
  className = "",
  ...props
}: ComponentProps<"input">) {
  return <input className={`${inputClass} ${className}`} {...props} />;
}