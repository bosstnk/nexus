import Image from "next/image";
import heroImage from "@/assets/auth-hero.jpeg";
import logo from "@/assets/logo.png";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex flex-1 lg:h-dvh lg:flex-none">
      <aside className="relative hidden w-2/5 shrink-0 flex-col justify-between overflow-hidden p-10 text-inverse lg:flex">
        <Image
          src={heroImage}
          alt=""
          fill
          loading="eager"
          // แผงสูงแต่ภาพกว้าง ภาพจึงกว้างจริงราว 1.9 เท่าของความสูงจอ
          // จอเล็กซ่อนรูปไว้ จึงให้โหลดขนาดเล็กสุด
          sizes="(min-width: 1024px) 190vh, 1px"
          className="object-cover object-[65%_center]"
        />
        <div className="absolute inset-0 bg-linear-to-t from-foreground/90 via-foreground/30 via-55% to-transparent" />

        {/* โลโก้มีพื้นหลังสีขาว จึงวางบนแผ่นขาว */}
        <div className="relative self-start rounded-lg bg-surface px-3 py-2">
          <Image src={logo} alt="Nexus" className="h-8 w-auto" />
        </div>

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
      </aside>

      <main className="flex min-w-0 flex-1 flex-col gap-10 bg-surface p-6 sm:p-10 lg:overflow-y-auto xl:p-20">
        <Image
          src={logo}
          alt="Nexus"
          className="h-8 w-auto self-start lg:hidden"
        />
        {children}
      </main>
    </div>
  );
}
