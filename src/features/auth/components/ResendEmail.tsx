"use client";

import { useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import { resendConfirmation, type ResendResult } from "../actions";

// ต้องตรงกับ max_frequency ใน supabase/config.jsonc
const WAIT_SECONDS = 60;

export default function ResendEmail({ email }: { email: string }) {
  // เริ่มนับทันที เพราะเพิ่งส่งอีเมลไปตอนสมัคร
  const [remaining, setRemaining] = useState(WAIT_SECONDS);
  const [result, setResult] = useState<ResendResult | null>(null);
  const [isSending, setIsSending] = useState(false);
  const isWaiting = remaining > 0;

  useEffect(() => {
    if (!isWaiting) return;
    // เทียบกับเวลาจริง เพราะ browser ชะลอตัวจับเวลาตอนสลับไปแท็บอื่น
    const deadline = Date.now() + WAIT_SECONDS * 1000;
    const timer = setInterval(() => {
      const secondsLeft = Math.ceil((deadline - Date.now()) / 1000);
      setRemaining(Math.max(secondsLeft, 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [isWaiting]);

  async function resend() {
    setIsSending(true);
    try {
      const newResult = await resendConfirmation(email);
      setResult(newResult);
      if (newResult.ok) setRemaining(WAIT_SECONDS);
    } catch {
      // เน็ตหลุดระหว่างส่ง
      setResult({ ok: false, message: "ส่งอีเมลไม่สำเร็จ ลองใหม่อีกครั้ง" });
    }
    setIsSending(false);
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        variant="outline"
        disabled={isSending || isWaiting}
        onClick={resend}
      >
        {isWaiting
          ? `ส่งอีเมลอีกครั้งใน ${remaining} วินาที`
          : isSending
            ? "กำลังส่งอีเมล..."
            : "ส่งอีเมลอีกครั้ง"}
      </Button>
      {result && (
        <p
          className={`text-center text-body-3 ${result.ok ? "text-primary" : "text-danger"}`}
        >
          {result.message}
        </p>
      )}
    </div>
  );
}
