"use client";

import { usePathname } from "next/navigation";

// layout รับข้อความจากหน้าไม่ได้ จึงดูเองว่าอยู่หน้าไหน
export default function AuthHeadline() {
  if (usePathname() === "/signup") {
    return (
      <div className="relative max-w-lg">
        <p className="text-headline-3">
          ร่วมเป็นส่วนหนึ่งของทีม
          <br />
          ก้าวไปข้างหน้าด้วยกัน
        </p>
        <p className="mt-3 text-body-1 text-inverse/80">
          เชื่อมต่อกับทีม เข้าถึงข้อมูลที่ต้องใช้ และเดินหน้าไปพร้อมกัน
        </p>
      </div>
    );
  }

  return (
    <div className="relative max-w-lg">
      <p className="text-headline-3">One Team, One View</p>
      <p className="mt-2 text-headline-4 text-inverse/90">
        เข้าถึงข้อมูล ติดตามงาน และมองเห็นภาพรวม
        <br />
        การทำงานได้ในที่เดียว
      </p>
      <p className="mt-3 text-body-1 text-inverse/80">
        ข้อมูลครบถ้วน ชัดเจน เพื่อการตัดสินใจที่แม่นยำ
      </p>
    </div>
  );
}
