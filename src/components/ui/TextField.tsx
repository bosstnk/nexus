import { useId, type ComponentProps, type ReactNode } from "react";
import { inputBase } from "./Input";

type TextFieldProps = ComponentProps<"input"> & {
  label: string;
  icon: ReactNode;
  suffix?: ReactNode;
  error?: string;
};

export default function TextField({
  label,
  icon,
  suffix,
  error,
  ...props
}: TextFieldProps) {
  const id = useId();

  return (
    <div className="relative flex flex-col gap-1 text-foreground-muted">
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
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${inputBase} h-12.5 w-full px-11 placeholder:text-foreground-muted aria-invalid:border-danger aria-invalid:outline-danger/20`}
          {...props}
        />
        <span className="absolute inset-y-0 right-3 flex items-center">
          {suffix}
        </span>
      </div>
      {/* absolute เพื่อไม่ดันปุ่มข้างล่างเลื่อนหนีตอนกำลังกด ฟอร์มต้องเว้นระยะไว้เอง */}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="absolute top-full mt-1 text-body-3 text-danger"
        >
          {error}
        </p>
      )}
    </div>
  );
}
