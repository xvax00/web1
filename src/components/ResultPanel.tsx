"use client";

import { type ReactNode, useState } from "react";

type ResultPanelProps = {
  title: string;
  /** 結果の文章。コピーボタンでは、いつもこの文章をコピーする */
  text: string;
  /** 文章の見せ方を変えたいときに渡す（朱入れなど）。なければ text をそのまま出す */
  display?: ReactNode;
  placeholder: string;
  error: string;
  fallbackModel: string;
  isLoading: boolean;
  /** コピーボタンの隣に置く操作 */
  actions?: ReactNode;
  /** 結果の下に追加で表示したいもの */
  children?: ReactNode;
};

/** 見出しの横に置く、文字だけのボタン */
export function TextButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="underline underline-offset-4 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
    >
      {children}
    </button>
  );
}

/** 生成結果の表示欄。どの機能の画面でも使い回す */
export function ResultPanel({
  title,
  text,
  display,
  placeholder,
  error,
  fallbackModel,
  isLoading,
  actions,
  children,
}: ResultPanelProps) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
    setTimeout(() => setCopyState("idle"), 2000);
  }

  return (
    <section aria-label={title} className="flex h-full flex-col">
      <div className="mb-2 flex min-h-6 items-baseline justify-between gap-4 text-sm">
        <h2 className="font-bold">{title}</h2>
        {text && !isLoading && (
          <div className="flex gap-5">
            {actions}
            <TextButton onClick={handleCopy}>
              {copyState === "idle" && "コピー"}
              {copyState === "copied" && "コピーしました"}
              {copyState === "failed" && "コピーできませんでした"}
            </TextButton>
          </div>
        )}
      </div>
      {error && (
        <p
          role="alert"
          className="mb-4 border-l-4 border-shu py-1 pl-4 text-sm leading-6 text-shu"
        >
          {error}
        </p>
      )}
      <div
        aria-busy={isLoading}
        className="manuscript min-h-72 flex-1 wrap-anywhere whitespace-pre-wrap"
      >
        {display ?? text}
        {!text && (
          <span className="text-muted">
            {isLoading ? "考えています…" : placeholder}
          </span>
        )}
      </div>
      {children}
      {fallbackModel && (
        <p className="mt-4 text-sm leading-6 text-muted">
          いつものモデルが混み合っているため、軽量版（{fallbackModel}）で作成しました。
        </p>
      )}
    </section>
  );
}
