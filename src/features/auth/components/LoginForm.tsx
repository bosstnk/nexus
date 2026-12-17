"use client";
import { useActionState } from "react";
import login from "../actions";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(login, null);
  return (
    <form action={formAction} className="mt-6 flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-body-2 text-foreground-secondary">
        อีเมล
        <Input
          name="email"
          type="email"
          required
          autoComplete="email"
          defaultValue={state?.email}
        />
      </label>
      <label className="flex flex-col gap-1 text-body-2 text-foreground-secondary">
        รหัสผ่าน
        <Input
          name="password"
          type="password"
          required
          autoComplete="current-password"
        />
      </label>
      {state && (
        <p role="alert" className="rounded-lg bg-danger-light px-3 py-2 text-body-2 text-danger-dark">
          {state.error}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
      </Button>
    </form>
  );
}
