"use client";

import { useState, type ComponentProps } from "react";
import { EyeIcon, LockIcon } from "./icons";
import TextField from "./TextField";

type PasswordFieldProps = Omit<
  ComponentProps<typeof TextField>,
  "type" | "icon" | "suffix"
>;

export default function PasswordField(props: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <TextField
      {...props}
      type={isVisible ? "text" : "password"}
      icon={<LockIcon />}
      suffix={
        <button
          type="button"
          onClick={() => setIsVisible(!isVisible)}
          aria-label={isVisible ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
          className="cursor-pointer rounded-lg hover:text-foreground-secondary focus-visible:outline-2 focus-visible:outline-primary"
        >
          <EyeIcon off={isVisible} />
        </button>
      }
    />
  );
}
