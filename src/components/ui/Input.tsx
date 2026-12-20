import type { ComponentProps } from "react";

// กรอบและสีของช่องกรอกทุกแบบ ขนาดกำหนดแยก
export const inputBase =
  "rounded-lg border border-line-strong bg-surface text-body-1 text-foreground transition-colors focus:border-primary focus:outline-2 focus:outline-primary/20";

// ใช้ร่วมกับ Select
export const inputClass = `h-10 px-3 ${inputBase}`;

export default function Input({
  className = "",
  ...props
}: ComponentProps<"input">) {
  return <input className={`${inputClass} ${className}`} {...props} />;
}