import "server-only"; // ブラウザ側のコードから誤って読み込むとエラーになる（APIキーの保護）
import { ApiError, FinishReason, GoogleGenAI } from "@google/genai";

/** 使用するモデル。上から順に試し、混雑で使えないときだけ次へ進む */
const MODELS = ["gemini-3.8-flash", "gemini-3.5-flash-lite"];

/** この時間内に文章が届き始めなければ、次のモデルに切り替える */
const FIRST_TEXT_TIMEOUT_MS = 20_000;

type GenerateParams = {
  /** AIの役割や守ってほしいルール */
  systemInstruction: string;
  /** 実際に処理してほしい内容 */
  prompt: string;
  /** ブラウザ側で中止されたときに、生成も止めるための合図 */
  signal: AbortSignal;
};

function errorResponse(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

/** 混雑や一時的な障害のエラーかどうか */
function isTemporaryError(error: unknown) {
  return error instanceof ApiError && error.status >= 500;
}

/** Geminiから返ったエラーを、画面に出す日本語メッセージに変換する */
function toErrorResponse(error: unknown) {
  if (error instanceof ApiError) {
    console.error(`Gemini API error (${error.status}):`, error.message);

    if (error.status === 429) {
      return errorResponse(
        "無料枠の利用上限に達しました。しばらく待つか、翌日にもう一度お試しください。",
        429,
      );
    }
    // キーが間違っている場合は、401/403のほかに400で返ることもある
    if (
      error.status === 401 ||
      error.status === 403 ||
      error.message.includes("API key")
    ) {
      return errorResponse(
        "APIキーが正しくないようです。.env.local の GEMINI_API_KEY を確認してください。",
        500,
      );
    }
    if (error.status === 404) {
      return errorResponse(
        "指定したモデルが見つかりません。src/lib/gemini.ts のモデル名を確認してください。",
        500,
      );
    }
    if (error.status >= 500) {
      return errorResponse(
        "Geminiが混み合っています。少し待ってからもう一度お試しください。",
        503,
      );
    }
  } else {
    console.error("Gemini request failed:", error);
  }
  return errorResponse("文章の生成に失敗しました。もう一度お試しください。", 500);
}

/**
 * Geminiに文章を生成させ、できた部分から順に送るレスポンスを返す。
 * 要約以外の機能（校正・メール・ブログ）でも、この関数を使い回す。
 */
export async function streamText({
  systemInstruction,
  prompt,
  signal,
}: GenerateParams): Promise<Response> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return errorResponse(
      "APIキーが設定されていません。.env.local に GEMINI_API_KEY を設定し、アプリを再起動してください。",
      500,
    );
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      // 同じモデルでの自動再試行は止める（既定では最大5回送られ、無料枠を余計に使う）
      retryOptions: { attempts: 1 },
    },
  });

  let finishReason: FinishReason | undefined;

  async function* generate(model: string, abortSignal: AbortSignal) {
    const chunks = await ai.models.generateContentStream({
      model,
      contents: prompt,
      config: { systemInstruction, abortSignal },
    });
    for await (const chunk of chunks) {
      finishReason = chunk.candidates?.[0]?.finishReason ?? finishReason;
      if (chunk.text) yield chunk.text;
    }
  }

  // 送信を始めた後はエラー番号を変えられないため、最初の1つが届くまで待つ
  let modelIndex = 0;
  let texts: ReturnType<typeof generate>;
  let current: IteratorResult<string, void>;
  while (true) {
    const hasNextModel = modelIndex < MODELS.length - 1;
    const timeout = new AbortController();
    const timer = hasNextModel
      ? setTimeout(() => timeout.abort(), FIRST_TEXT_TIMEOUT_MS)
      : undefined;
    // 「画面での中止」と「時間切れ」のどちらでも止まるようにする
    texts = generate(
      MODELS[modelIndex],
      AbortSignal.any([signal, timeout.signal]),
    );
    try {
      current = await texts.next();
      break;
    } catch (error) {
      const canSwitch = isTemporaryError(error) || timeout.signal.aborted;
      if (signal.aborted || !hasNextModel || !canSwitch) {
        return toErrorResponse(error);
      }
      console.warn(`${MODELS[modelIndex]} is busy. Trying the next model.`);
      modelIndex += 1;
    } finally {
      clearTimeout(timer);
    }
  }
  if (current.done) {
    console.error("Gemini returned no text. finishReason:", finishReason);
    return errorResponse(
      "AIが文章を返しませんでした。入力内容を変えてお試しください。",
      422,
    );
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        if (!current.done) {
          controller.enqueue(encoder.encode(current.value));
          current = await texts.next();
          if (!current.done) return;
        }
        if (finishReason === FinishReason.STOP) {
          controller.close();
        } else {
          // 長さ制限や安全フィルターなどで、文章が途中までしかない場合
          console.error("Gemini stopped early. finishReason:", finishReason);
          controller.error(new Error("Generation stopped early"));
        }
      } catch (error) {
        if (!signal.aborted) console.error("Gemini stream failed:", error);
        controller.error(error);
      }
    },
    async cancel() {
      await texts.return();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
      // 予備のモデルを使ったことを画面に伝える
      ...(modelIndex > 0 && { "X-Fallback-Model": MODELS[modelIndex] }),
    },
  });
}
