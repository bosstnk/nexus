import { roleNames } from "@/features/factories/roleNames";
import type { Member } from "../queries";

type MemberCardProps = {
  member: Member;
  isMe: boolean;
};

export default function MemberCard({ member, isMe }: MemberCardProps) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-surface p-4">
      <div>
        <p className="text-body-1 font-medium">
          {member.profiles.full_name}
          {isMe && " (คุณ)"}
        </p>
        <p className="text-body-2 text-foreground-muted">
          {member.profiles.email}
        </p>
      </div>
      <span className="rounded-full bg-success-light px-3 py-1 text-body-2 text-success-dark">
        {roleNames[member.role]}
      </span>
    </li>
  );
}
