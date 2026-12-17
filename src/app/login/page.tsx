import LoginForm from "@/features/auth/components/LoginForm";

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-xl border border-line bg-surface p-8">
        <p className="text-body-2 font-medium text-primary">Nexus</p>
        <h1 className="mt-1 text-headline-4">เข้าสู่ระบบ</h1>
        <LoginForm />
      </div>
    </main>
  );
}