import type { Metadata } from "next";
import { RewriteForm } from "@/components/RewriteForm";

export const metadata: Metadata = { title: "校正・リライト" };

export default function RewritePage() {
  return (
    <>
      <h1 className="sr-only">校正・リライト</h1>
      <RewriteForm />
    </>
  );
}
