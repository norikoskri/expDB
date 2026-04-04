import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "キャリア壁打ち - ikumadoキャリア図鑑",
  description: "キャリアと育児の両立に悩むあなたへ。40人のリアルなキャリアストーリーをもとに、AI壁打ち相手と対話できるアプリ",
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
              <a href="/" className="text-2xl font-bold text-primary-600">
                キャリア壁打ち
              </a>
              <p className="text-sm text-gray-500">ikumadoキャリア図鑑</p>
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
