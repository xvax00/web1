import { streamText } from "@/lib/gemini";
import {
  buildSummaryPrompt,
  parseSummaryInput,
  SUMMARY_SYSTEM_INSTRUCTION,
} from "@/lib/prompts/summary";

// 画面から POST /api/summarize が呼ばれると、この関数がサーバー側で動く
export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const result = parseSummaryInput(body);
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: 400 });
  }

  return streamText({
    systemInstruction: SUMMARY_SYSTEM_INSTRUCTION,
    prompt: buildSummaryPrompt(result.input),
    signal: request.signal,
  });
}
