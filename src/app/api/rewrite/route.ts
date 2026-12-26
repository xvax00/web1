import { streamText } from "@/lib/gemini";
import {
  buildRewritePrompt,
  parseRewriteInput,
  REWRITE_SYSTEM_INSTRUCTION,
} from "@/lib/prompts/rewrite";

// 画面から POST /api/rewrite が呼ばれると、この関数がサーバー側で動く
export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const result = parseRewriteInput(body);
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: 400 });
  }

  return streamText({
    systemInstruction: REWRITE_SYSTEM_INSTRUCTION,
    prompt: buildRewritePrompt(result.input),
    signal: request.signal,
  });
}
