# AIライティングツール

Gemini APIの無料枠を使う、自分専用の文章作成ツールです。

## 準備（最初の1回だけ）

1. [Google AI Studio](https://aistudio.google.com/apikey)でAPIキーを作成する
2. `.env.example` をコピーして、`.env.local` という名前のファイルを作る
3. `.env.local` の `GEMINI_API_KEY=` の右側にキーを貼り付けて保存する

`.env.local` はGitの対象外です。キーを人に見せたり、ほかのファイルに書いたりしないでください。

## 使い方

```powershell
npm run dev
```

ブラウザで http://localhost:3000 を開きます。終了するときは `Ctrl + C` を押します。

## 注意

- 無料枠で入力した文章は、Googleの製品改善に使われ、担当者に読まれることがあります。機密情報や個人情報は入力しないでください。
- 回数の上限は[AI Studio](https://aistudio.google.com/rate-limit)で確認できます。

## ファイルの役割

| ファイル | 役割 |
|---|---|
| `src/app/layout.tsx` | 全ページ共通の枠（メニューと注意書き） |
| `src/app/page.tsx`、`src/app/rewrite/page.tsx` | 要約、校正・リライトの各ページ |
| `src/components/SummaryForm.tsx`、`RewriteForm.tsx` | 各機能の入力フォーム |
| `src/components/FormParts.tsx`、`ResultPanel.tsx` | 入力欄、ボタン、結果表示（全機能で共通） |
| `src/components/Sheet.tsx` | 原稿用紙の配置（左：元の文章、中央：指示、右：結果） |
| `src/components/Shuire.tsx`、`src/lib/diff.ts` | 朱入れの表示と、2つの文章を比べる処理 |
| `src/app/globals.css` | 色、書体、罫線などのデザイン |
| `src/components/Navigation.tsx` | 機能を切り替えるメニュー |
| `src/hooks/useGenerate.ts` | サーバーへの依頼と、文章を順に受け取る処理（全機能で共通） |
| `src/app/api/*/route.ts` | 画面からの依頼を受け取る窓口（サーバー側） |
| `src/lib/prompts/*.ts` | 各機能のプロンプトと選択肢 |
| `src/lib/gemini.ts` | Geminiの呼び出し、モデルの切り替え、エラー処理（全機能で共通） |

## 今後の予定

- [x] 要約
- [x] 校正・リライト
- [ ] メール作成
- [ ] ブログ執筆
- [ ] 履歴の保存
