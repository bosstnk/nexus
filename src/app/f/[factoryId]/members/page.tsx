import RequestCard from "@/features/members/components/RequestCard";
import { notFound } from "next/navigation";
import { getMembership } from "@/features/factories/queries";
import { getMembers, getPendingRequests } from "@/features/members/queries";
import MemberCard from "@/features/members/components/MemberCard";
import { getUserId } from "@/features/auth/queries";

export default async function FactoryMembersPage({
  params,
}: PageProps<"/f/[factoryId]/members">) {
  const { factoryId } = await params;
  const membership = await getMembership(factoryId);
  if (membership?.role !== "admin") notFound();
  const requests = await getPendingRequests(factoryId);
  const members = await getMembers(factoryId);
  const userId = await getUserId();

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <section className="flex flex-col gap-4">
        <h2 className="text-headline-5">คำขอเข้าใช้งาน</h2>
        {requests.length === 0 ? (
          <p className="text-body-1 text-foreground-secondary">
            ไม่มีคำขอที่รออนุมัติ
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {requests.map((request) => (
              <RequestCard key={request.id} request={request} />
            ))}
          </ul>
        )}
      </section>
      <section className="flex flex-col gap-4">
        <h2 className="text-headline-5">สมาชิก</h2>
        <ul className="flex flex-col gap-3">
          {members.map((member) => (
            <MemberCard
              key={member.user_id}
              factoryId={factoryId}
              member={member}
              isMe={member.user_id === userId}
            />
          ))}
        </ul>
      </section>
    </div>
  );
}
