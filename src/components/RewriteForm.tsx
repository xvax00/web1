"use client";

import { useMemo, useState } from "react";
import { Choice, SourceText, SubmitButtons } from "@/components/FormParts";
import { ResultPanel, TextButton } from "@/components/ResultPanel";
import { Sheet } from "@/components/Sheet";
import { Shuire } from "@/components/Shuire";
import { useGenerate } from "@/hooks/useGenerate";
import { diffText } from "@/lib/diff";
import {
  REWRITE_MAX_CHARS,
  REWRITE_PURPOSES,
  type RewritePurpose,
  splitRewriteResult,
} from "@/lib/prompts/rewrite";

export function RewriteForm() {
  const [text, setText] = useState("");
  const [purpose, setPurpose] = useState<RewritePurpose>("proofread");
  // 実行した時点の文章。後から入力欄を書き換えても、朱入れの比較元は変わらない
  const [submittedText, setSubmittedText] = useState("");
  const [showsMarks, setShowsMarks] = useState(true);
  const { result, error, fallbackModel, isLoading, generate, stop } =
    useGenerate("/api/rewrite");
  const { rewritten, changes } = splitRewriteResult(result);

  // 文章が最後までそろってから、元の文章と比べる
  const isComplete = !isLoading && !error && changes !== "";
  const parts = useMemo(
    () => (isComplete ? diffText(submittedText.trimEnd(), rewritten) : null),
    [isComplete, submittedText, rewritten],
  );

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmittedText(text);
    generate({ text, purpose });
  }

  return (
    <Sheet
      onSubmit={handleSubmit}
      source={
        <SourceText
          id="rewrite-source"
          label="直したい文章"
          placeholder="下書きやメールの文章を貼り付けてください"
          maxChars={REWRITE_MAX_CHARS}
          value={text}
          onChange={setText}
        />
      }
      controls={
        <>
          <Choice
            legend="目的"
            name="purpose"
            options={REWRITE_PURPOSES}
            value={purpose}
            onChange={setPurpose}
          />
          <SubmitButtons
            label="文章を直す"
            loadingLabel="直しています…"
            disabled={text.trim() === "" || text.length > REWRITE_MAX_CHARS}
            isLoading={isLoading}
            onStop={stop}
          />
        </>
      }
      result={
        <ResultPanel
          title="直した文章"
          text={rewritten}
          display={parts && showsMarks ? <Shuire parts={parts} /> : undefined}
          placeholder="「文章を直す」を押すと、ここに直した文章が出ます"
          error={error}
          fallbackModel={fallbackModel}
          isLoading={isLoading}
          actions={
            parts && (
              <TextButton onClick={() => setShowsMarks(!showsMarks)}>
                {showsMarks ? "清書を見る" : "朱入れを見る"}
              </TextButton>
            )
          }
        >
          {isComplete && !parts && (
            <p className="mt-4 text-sm leading-6 text-muted">
              文章が長いため、朱入れは表示できません。
            </p>
          )}
          {changes && (
            <div className="mt-6">
              <h3 className="mb-2 text-sm font-bold">主な変更点</h3>
              <p className="text-sm leading-7 wrap-anywhere whitespace-pre-wrap">
                {changes}
              </p>
            </div>
          )}
        </ResultPanel>
      }
    />
  );
}
