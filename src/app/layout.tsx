import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SNS投稿分析ダッシュボード",
  description: "気になったSNS投稿を登録し、詐欺/釣り/スパムの傾向を分析するツール",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <header className="border-b border-black/10 dark:border-white/10">
          <nav className="max-w-5xl mx-auto flex items-center gap-6 px-4 py-3 text-sm">
            <span className="font-semibold">SNS投稿分析</span>
            <Link href="/" className="hover:underline">
              ダッシュボード
            </Link>
            <Link href="/posts" className="hover:underline">
              投稿一覧
            </Link>
            <Link
              href="/posts/new"
              className="ml-auto rounded-md bg-black text-white dark:bg-white dark:text-black px-3 py-1.5 hover:opacity-80"
            >
              + 投稿を登録
            </Link>
          </nav>
        </header>
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-6">
          {children}
        </main>
      </body>
    </html>
  );
}
