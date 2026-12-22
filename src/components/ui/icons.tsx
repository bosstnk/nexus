import type { ComponentProps } from "react";

type IconProps = ComponentProps<"svg">;

// ขนาดคุมด้วย size-* และสีคุมด้วย text-* เพราะเส้นใช้ currentColor
function Icon({ className = "size-6", children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
      {...props}
    >
      {children}
    </svg>
  );
}

export function MailIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="2" y="3.5" width="14" height="11" rx="2" />
      <path d="M2.5 4.5 9 9.5l6.5-5" />
    </Icon>
  );
}

export function LockIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="3.5" y="8" width="11" height="7" rx="1.5" />
      <path d="M6 8V5.5a3 3 0 0 1 6 0V8" />
    </Icon>
  );
}

export function UserIcon(props: IconProps) {
  return (
    <Icon viewBox="0 0 24 24" strokeWidth={2} {...props}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 4-7 8-7s8 3 8 7" />
    </Icon>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <Icon viewBox="0 0 12 12" strokeWidth={2} {...props}>
      <path d="M2.5 6.2 5 8.5l4.5-5" />
    </Icon>
  );
}

export function EyeIcon({ off, ...props }: IconProps & { off: boolean }) {
  return (
    <Icon {...props}>
      <path d="M1.5 9S4.5 3.5 9 3.5 16.5 9 16.5 9 13.5 14.5 9 14.5 1.5 9 1.5 9Z" />
      <circle cx="9" cy="9" r="2.25" />
      {off && <path d="M2 2l14 14" />}
    </Icon>
  );
}
