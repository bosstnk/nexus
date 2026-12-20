import { useId, type ComponentProps, type ReactNode } from "react";
import { inputBase } from "./Input";

type TextFieldProps = ComponentProps<"input"> & {
  label: string;
  icon: ReactNode;
  suffix?: ReactNode;
};

export default function TextField({
  label,
  icon,
  suffix,
  ...props
}: TextFieldProps) {
  const id = useId();

  return (
    <div className="flex flex-col gap-1 text-foreground-muted">
      <label htmlFor={id} className="text-body-2 font-medium">
        {label}
      </label>
      <div className="relative">
        {/* pointer-events-none ให้กดโดนไอคอนแล้วทะลุไปที่ช่องกรอก */}
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
          {icon}
        </span>
        <input
          id={id}
          className={`${inputBase} h-12.5 w-full px-11 placeholder:text-foreground-muted`}
          {...props}
        />
        <span className="absolute inset-y-0 right-3 flex items-center">
          {suffix}
        </span>
      </div>
    </div>
  );
}
