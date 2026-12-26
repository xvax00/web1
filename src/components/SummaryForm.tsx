"use client"; // ボタン操作や入力を扱うので、ブラウザ側で動かす

import { useState } from "react";
import { Choice, SourceText, SubmitButtons } from "@/components/FormParts";
import { ResultPanel } from "@/components/ResultPanel";
import { Sheet } from "@/components/Sheet";
import { useGenerate } from "@/hooks/useGenerate";
import {
  SUMMARY_FORMATS,
  SUMMARY_LENGTHS,
  SUMMARY_MAX_CHARS,
  type SummaryFormat,
  type SummaryLength,
} from "@/lib/prompts/summary";

export function SummaryForm() {
  // 値が変わると、画面が自動で描き直される
  const [text, setText] = useState("");
  const [length, setLength] = useState<SummaryLength>("medium");
  const [format, setFormat] = useState<SummaryFormat>("bullets");
  const { result, error, fallbackModel, isLoading, generate, stop } =
    useGenerate("/api/summarize");

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault(); // フォーム送信によるページの再読み込みを防ぐ
    generate({ text, length, format });
  }

  return (
    <Sheet
      onSubmit={handleSubmit}
      source={
        <SourceText
          id="summary-source"
          label="要約したい文章"
          placeholder="記事や長い文章を貼り付けてください"
          maxChars={SUMMARY_MAX_CHARS}
          value={text}
          onChange={setText}
        />
      }
      controls={
        <>
          <Choice
            legend="長さ"
            name="length"
            options={SUMMARY_LENGTHS}
            value={length}
            onChange={setLength}
          />
          <Choice
            legend="形式"
            name="format"
            options={SUMMARY_FORMATS}
            value={format}
            onChange={setFormat}
          />
          <SubmitButtons
            label="要約する"
            loadingLabel="要約しています…"
            disabled={text.trim() === "" || text.length > SUMMARY_MAX_CHARS}
            isLoading={isLoading}
            onStop={stop}
          />
        </>
      }
      result={
        <ResultPanel
          title="要約"
          text={result}
          placeholder="「要約する」を押すと、ここに要約が出ます"
          error={error}
          fallbackModel={fallbackModel}
          isLoading={isLoading}
        />
      }
    />
  );
}
