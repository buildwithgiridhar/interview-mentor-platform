import { ZodType } from "zod";
import { genAI, GEMINI_MODEL } from "../../config/gemini";
import { ApiError } from "../../utils/apiError";

interface GenerateStructuredParams<T> {
  systemInstruction: string;
  prompt: string;
  /** Gemini's JSON-schema-like response shape (Type.OBJECT, Type.STRING, etc.) */
  responseSchema: Record<string, unknown>;
  /** Validates/parses the parsed JSON — the actual safety net, since Gemini's
   *  schema adherence is usually good but not guaranteed. */
  zodSchema: ZodType<T>;
}

const REQUEST_TIMEOUT_MS = 20_000;

// Wraps a Gemini call in the JSON-mode/schema contract our services rely on.
// Handles the two things that reliably go wrong with LLM calls in practice:
// the network/API call itself failing, and the model returning content that
// doesn't parse or doesn't match what we asked for.
export async function generateStructured<T>({
  systemInstruction,
  prompt,
  responseSchema,
  zodSchema,
}: GenerateStructuredParams<T>): Promise<T> {
  let lastError: unknown;

  // One retry with a stricter reminder covers the common case where the
  // model wraps JSON in prose or a markdown fence despite responseMimeType.
  for (let attempt = 0; attempt < 2; attempt++) {
    const effectivePrompt =
      attempt === 0
        ? prompt
        : `${prompt}\n\nIMPORTANT: Return ONLY valid JSON matching the schema. No markdown, no commentary.`;

    try {
      const response = await withTimeout(
        genAI.models.generateContent({
          model: GEMINI_MODEL,
          contents: effectivePrompt,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema,
          },
        }),
        REQUEST_TIMEOUT_MS
      );

      const rawText = response.text;
      if (!rawText) {
        lastError = new Error("Empty response from Gemini");
        continue;
      }

      const parsed = safeJsonParse(rawText);
      if (parsed === undefined) {
        lastError = new Error(`Model returned non-JSON output: ${rawText.slice(0, 200)}`);
        continue;
      }

      const result = zodSchema.safeParse(parsed);
      if (!result.success) {
        lastError = result.error;
        continue;
      }

      return result.data;
    } catch (err) {
      lastError = err;
      // Rate limit / quota errors won't be fixed by an immediate retry —
      // fail fast with a clear message instead of burning the retry.
      if (isRateLimitError(err)) {
        throw ApiError.badRequest(
          "The AI service is temporarily rate-limited. Please wait a moment and try again."
        );
      }
    }
  }

  console.error("[gemini] generateStructured failed after retries:", lastError);
  throw new ApiError(
    502,
    "The AI service returned an unexpected response. Please try again."
  );
}

function safeJsonParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    // Fallback: some models occasionally wrap JSON in a markdown code fence
    // even when told not to — strip it and try once more before giving up.
    const stripped = text.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "");
    try {
      return JSON.parse(stripped);
    } catch {
      return undefined;
    }
  }
}

function isRateLimitError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const message = err.message.toLowerCase();
  return message.includes("429") || message.includes("rate limit") || message.includes("quota");
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`Gemini request timed out after ${ms}ms`)), ms)
    ),
  ]);
}
