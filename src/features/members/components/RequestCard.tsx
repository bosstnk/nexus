import type { PendingRequest } from "../queries";

const dateFormat = new Intl.DateTimeFormat("th-TH", {
  dateStyle: "medium",
  timeZone: "Asia/Bangkok",
});

export default function RequestCard({ request }: { request: PendingRequest }) {
  return (
    <li className="rounded-xl border border-line bg-surface p-4">
      <p className="text-body-1 font-medium">{request.profiles.full_name}</p>
      <p className="text-body-2 text-foreground-muted">
        {request.profiles.email} · ขอเมื่อ{" "}
        {dateFormat.format(new Date(request.created_at))}
      </p>
    </li>
  );
}
