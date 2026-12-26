"use client";

import { ReactNode, useActionState } from "react";
import Button from "@/components/ui/Button";

type AccessButtonProps = {
  action: () => Promise<{ error: string } | null>;
  variant?: "primary" | "outline";
  children: ReactNode;
};

export default function AccessButton({
  action,
  variant,
  children,
}: AccessButtonProps) {
  const [state, formAction, pending] = useActionState(action, null);

  return (
    <form action={formAction} className="flex flex-col items-end gap-2">
      <Button type="submit" variant={variant} disabled={pending}>
        {children}
      </Button>
      {state && <p className="text-body-2 text-danger-dark">{state.error}</p>}
    </form>
  );
}
