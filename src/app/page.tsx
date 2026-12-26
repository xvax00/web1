import type { Metadata } from "next";
import { SummaryForm } from "@/components/SummaryForm";

export const metadata: Metadata = { title: "文章の要約" };

export default function SummaryPage() {
  return (
    <>
      <h1 className="sr-only">文章の要約</h1>
      <SummaryForm />
    </>
  );
}
