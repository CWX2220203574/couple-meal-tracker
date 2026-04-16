"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/", label: "记录" },
  { href: "/stats", label: "统计" },
  { href: "/profile", label: "我的" }
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed bottom-0 left-0 right-0 mx-auto max-w-md border-t border-amber-100 bg-[#fffaf4] px-4 py-2">
      <div className="flex justify-between">
        {tabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className={`rounded-lg px-4 py-2 text-sm ${
              pathname === tab.href ? "bg-amber-100 text-amber-900" : "text-neutral-600"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
