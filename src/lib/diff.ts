export type DiffPart = { type: "same" | "removed" | "added"; text: string };

/** これより大きい比較は、画面が固まるのを避けるために行わない */
const MAX_CELLS = 9_000_000;

/** 文章を単語ごとに分ける。日本語は空白で区切れないため、ブラウザの辞書を使う */
function toWords(text: string) {
  const segmenter = new Intl.Segmenter("ja", { granularity: "word" });
  return Array.from(segmenter.segment(text), ({ segment }) => segment);
}

/**
 * 2つの文章を比べ、「同じ」「削った」「足した」の並びにする。
 * 共通する単語が最も多く残る並べ方（最長共通部分列）を探す。
 * 文章が長すぎて比べられないときは null を返す。
 */
export function diffText(before: string, after: string): DiffPart[] | null {
  const a = toWords(before);
  const b = toWords(after);
  const width = b.length + 1;
  if ((a.length + 1) * width > MAX_CELLS) return null;

  // common[i][j] = a の i 番目以降と b の j 番目以降で、共通する単語の数
  const common = new Uint16Array((a.length + 1) * width);
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      common[i * width + j] =
        a[i] === b[j]
          ? common[(i + 1) * width + j + 1] + 1
          : Math.max(common[(i + 1) * width + j], common[i * width + j + 1]);
    }
  }

  const parts: DiffPart[] = [];
  let removed = "";
  let added = "";
  let same = "";

  function flushChange() {
    if (removed) parts.push({ type: "removed", text: removed });
    if (added) parts.push({ type: "added", text: added });
    removed = "";
    added = "";
  }

  function flushSame() {
    if (!same) return;
    // 変更に挟まれた1〜2文字だけの一致は、変更に含めたほうが読みやすい
    if ((removed || added) && same.length <= 2 && !same.includes("\n")) {
      removed += same;
      added += same;
    } else {
      flushChange();
      parts.push({ type: "same", text: same });
    }
    same = "";
  }

  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      same += a[i];
      i++;
      j++;
      continue;
    }
    flushSame();
    const removeNext =
      j >= b.length ||
      (i < a.length &&
        common[(i + 1) * width + j] >= common[i * width + j + 1]);
    if (removeNext) removed += a[i++];
    else added += b[j++];
  }
  flushChange();
  if (same) parts.push({ type: "same", text: same });
  return parts;
}
