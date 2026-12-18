import type { ComponentProps } from "react";
import { inputClass } from "./Input";

export default function Select({
  className = "",
  ...props
}: ComponentProps<"select">) {
  return <select className={`${inputClass} ${className}`} {...props} />;
}
