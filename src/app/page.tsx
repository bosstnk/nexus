import { logout } from "@/features/auth/actions";
import { getUserName } from "@/features/auth/queries";

export default async function Home() {
  const user = await getUserName();

  return (
    <div>
      <h1 className="text-2xl">สวัสดี {user}</h1>
      <button className="px-2 py-1 bg-black text-white" onClick={logout}>
        logout
      </button>
    </div>
  );
}
