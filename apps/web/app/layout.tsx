import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "読書記録 | My Reading Room",
  description: "読んだ本・読みたい本を管理する、おうち読書ログ",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
