"use client";
import { useActionState } from "react";
import login from "../actions";

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(login, null);
  return (
    <form action={formAction} className="flex w-80 flex-col gap-4">
      <label className="flex flex-col gap-1">
        อีเมล
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          defaultValue={state?.email}
          className="rounded border px-3 py-2"
        />
      </label>
      <label className="flex flex-col gap-1">
        รหัสผ่าน
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="rounded border px-3 py-2"
        />
      </label>
      {state && <p role="alert">{state.error}</p>}
      <button
        type="submit"
        className="rounded border px-3 py-2"
        disabled={pending}
      >
        {pending ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
      </button>
    </form>
  );
}
