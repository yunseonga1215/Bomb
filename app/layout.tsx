import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BLAST YARD — 파괴 실험장",
  description: "20종의 가상 장비로 벽돌과 표적을 파괴하는 아케이드 게임",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ko"><body>{children}</body></html>;
}
