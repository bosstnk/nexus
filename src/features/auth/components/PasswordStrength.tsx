import { CheckIcon } from "@/components/ui/icons";
import { passwordRules } from "../schema";

// ตำแหน่งในรายการคือจำนวนกฎที่ผ่าน ตั้งแต่ 0 ถึง 4 ข้อ
const levels = [
  { label: "", bar: "", text: "" },
  { label: "อ่อนมาก", bar: "bg-danger", text: "text-danger" },
  { label: "อ่อน", bar: "bg-warning", text: "text-warning-dark" },
  { label: "ปานกลาง", bar: "bg-info", text: "text-info-dark" },
  { label: "แข็งแกร่ง", bar: "bg-primary", text: "text-primary" },
];

type PasswordStrengthProps = { password: string };

export default function PasswordStrength({ password }: PasswordStrengthProps) {
  const rules = passwordRules.map((rule) => ({
    label: rule.label,
    isMet: rule.pattern.test(password),
  }));
  const metCount = rules.filter((rule) => rule.isMet).length;
  const level = levels[metCount];

  return (
    <div className="flex flex-col gap-2 text-body-3">
      <div className="flex items-center gap-10">
        <div className="flex grow gap-1">
          {rules.map((rule, index) => (
            <span
              key={rule.label}
              className={`h-1 grow rounded-full transition-colors ${index < metCount ? level.bar : "bg-raised-strong"}`}
            />
          ))}
        </div>
        {/* h-4.5 จองที่ไว้ตอนยังไม่มีข้อความ */}
        <span className={`h-4.5 min-w-16 text-right font-medium ${level.text}`}>
          {level.label}
        </span>
      </div>
      <ul className="flex flex-wrap gap-x-3.5 gap-y-2">
        {rules.map((rule) => (
          <li
            key={rule.label}
            className={`flex items-center gap-1 transition-colors ${rule.isMet ? "text-primary-ink" : "text-foreground-muted"}`}
          >
            <span
              className={`flex size-3 items-center justify-center rounded-full transition-colors ${rule.isMet ? "bg-primary" : "bg-line-strong"}`}
            >
              {rule.isMet && <CheckIcon className="size-2 text-inverse" />}
            </span>
            {rule.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
