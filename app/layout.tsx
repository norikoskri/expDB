import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "sodan - 体験談ベースのAI相談アプリ",
  description: "悩みを具体化し、体験談をもとにしたAI相談相手と対話できるアプリケーション",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="antialiased min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm border-b">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <Link href="/" className="text-2xl font-bold text-primary-600">
                sodan
              </Link>
              <div className="flex gap-6">
                <Link href="/" className="text-gray-700 hover:text-primary-600 transition-colors">
                  相談する
                </Link>
                <Link href="/manage" className="text-gray-700 hover:text-primary-600 transition-colors">
                  体験談管理
                </Link>
              </div>
            </div>
          </div>
        </nav>
        <main>
          {children}
        </main>
      </body>
    </html>
  );
}
