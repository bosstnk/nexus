"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type NavLinkProps = {
  href: string;
  children: ReactNode;
};

export default function NavLink({ href, children }: NavLinkProps) {
  const isActive = usePathname() === href;

  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={`rounded-lg px-3 py-2 text-body-1 focus-visible:outline-2 focus-visible:outline-primary ${isActive ? "bg-primary-soft text-primary-ink" : "hover:bg-raised"}`}
    >
      {children}
    </Link>
  );
}