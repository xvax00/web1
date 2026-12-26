import type { Metadata } from "next";
import { Navigation } from "@/components/Navigation";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "AIライティングツール", template: "%s | AIライティングツール" },
  description: "要約や校正などを行う、自分専用のAIツール",
};

// すべてのページに共通する枠（メニューと注意書き）
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className="antialiased">
      <body>
        <div className="mx-auto max-w-[88rem] px-3 pt-5 pb-8 sm:px-8 sm:pt-8">
          <Navigation />
          <main>{children}</main>
          <p className="mt-5 max-w-4xl text-sm leading-6">
            <strong>機密情報や個人情報は入力しないでください。</strong>
            入力した文章はGoogleに送信され、製品の改善に使われたり、担当者に読まれたりすることがあります。実名や社名は「Aさん」「B社」などに置き換えてください。
          </p>
        </div>
      </body>
    </html>
  );
}
