import type { Metadata } from "next";
import { BottomNav } from "@/components/bottom-nav";
import { cookies } from "next/headers";
import "./globals.css";

export const metadata: Metadata = {
  title: "吃饭记录",
  description: "我和女朋友的吃饭记录网页"
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const cookieStore = await cookies();
  const hasSession = !!cookieStore.get("meal_user")?.value;
  return (
    <html lang="zh-CN">
      <body>
        <main className="mx-auto min-h-screen max-w-md px-4 pb-20 pt-4">{children}</main>
        {hasSession ? <BottomNav /> : null}
      </body>
    </html>
  );
}
