import type { FormEvent, ReactNode } from "react";

type SheetProps = {
  onSubmit: (event: FormEvent) => void;
  /** 左の面：元になる文章 */
  source: ReactNode;
  /** 中央の柱：AIへの指示と実行ボタン */
  controls: ReactNode;
  /** 右の面：結果 */
  result: ReactNode;
};

/** 1枚の原稿用紙。左の文章が、中央の指示を通って、右の結果になる */
export function Sheet({ onSubmit, source, controls, result }: SheetProps) {
  return (
    <div className="grid rounded-md bg-paper lg:min-h-[max(32rem,calc(100dvh-13rem))] lg:grid-cols-[minmax(0,1fr)_13.5rem_minmax(0,1fr)]">
      {/* contents: フォームの中の2つを、そのまま用紙のマス目に並べる */}
      <form onSubmit={onSubmit} className="contents">
        <div className="p-5 sm:p-7">{source}</div>
        <div className="flex flex-col gap-6 border-y border-rule px-5 py-6 sm:px-7 lg:border-x lg:border-y-0 lg:px-5">
          {/* 魚尾：原稿用紙の中央にある、二つ折りの目印 */}
          <svg
            aria-hidden="true"
            viewBox="0 0 24 14"
            className="hidden w-6 self-center fill-rule lg:block"
          >
            <path d="M0 0h24v14L12 5 0 14z" />
          </svg>
          {controls}
        </div>
      </form>
      <div className="p-5 sm:p-7">{result}</div>
    </div>
  );
}
