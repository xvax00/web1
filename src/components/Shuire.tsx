import type { DiffPart } from "@/lib/diff";

/** 朱入れ：直した文章の中に、削った言葉と足した言葉を赤で示す */
export function Shuire({ parts }: { parts: DiffPart[] }) {
  return (
    <span className="shuire">
      {parts.map(({ type, text }, index) => {
        if (type === "removed") return <del key={index}>{text}</del>;
        if (type === "added") return <ins key={index}>{text}</ins>;
        return <span key={index}>{text}</span>;
      })}
    </span>
  );
}
