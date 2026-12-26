import { useRef, useState } from "react";

/**
 * サーバーに文章の生成を頼み、届いた分から順に受け取る処理。
 * どの機能の画面でも使い回す。
 */
export function useGenerate(endpoint: string) {
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [fallbackModel, setFallbackModel] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  async function generate(input: Record<string, string>) {
    const abort = new AbortController();
    abortRef.current = abort;
    setResult("");
    setError("");
    setFallbackModel("");
    setIsLoading(true);

    let started = false;
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
        signal: abort.signal,
      });
      if (!response.ok || !response.body) {
        const data = await response.json().catch(() => null);
        setError(data?.error ?? "生成に失敗しました。もう一度お試しください。");
        return;
      }
      setFallbackModel(response.headers.get("X-Fallback-Model") ?? "");

      // 届いた分から順に、画面の文章へつなげていく
      const reader = response.body
        .pipeThrough(new TextDecoderStream())
        .getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        started = true;
        setResult((previous) => previous + value);
      }
    } catch {
      if (abort.signal.aborted) return; // 自分で中止したときはエラーにしない
      setError(
        started
          ? "生成が途中で止まりました。下の文章は未完成です。もう一度お試しください。"
          : "アプリに接続できませんでした。起動しているか確認してください。",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return {
    result,
    error,
    fallbackModel,
    isLoading,
    generate,
    stop: () => abortRef.current?.abort(),
  };
}
