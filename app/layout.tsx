import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Eddie AI Studio",
  description: "Eddie AI 工作室个人作品网站，展示 AI 影像、自动化工作流与个人品牌项目。"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
