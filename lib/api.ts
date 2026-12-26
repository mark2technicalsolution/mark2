import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

type ReadResult<T> = { ok: true; data: T } | { ok: false; response: NextResponse };

function failure(code: string, error: string, status: number): ReadResult<never> {
  return { ok: false, response: NextResponse.json({ error, code }, { status }) };
}

async function readBytes(req: NextRequest, maxBytes: number): Promise<ReadResult<Buffer<ArrayBuffer>>> {
  const tooLarge = () => failure("PAYLOAD_TOO_LARGE", "Request body is too large", 413);
  if (Number(req.headers.get("content-length")) > maxBytes) return tooLarge();
  const reader = req.body?.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (reader) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return tooLarge();
      }
      chunks.push(value);
    }
    return { ok: true, data: Buffer.concat(chunks, size) };
  } catch {
    return failure("INVALID_BODY", "Could not read request body", 400);
  } finally {
    reader?.releaseLock();
  }
}

const jsonObject = z.record(z.string(), z.unknown());

export async function readJsonWithLimit<T = Record<string, unknown>>(
  req: NextRequest, maxBytes = 16 * 1024,
): Promise<ReadResult<T>> {
  const bytes = await readBytes(req, maxBytes);
  if (!bytes.ok) return bytes;
  try {
    const parsed = jsonObject.safeParse(JSON.parse(bytes.data.toString("utf8")));
    if (parsed.success) return { ok: true, data: parsed.data as T };
  } catch {
    // Parse failures share the same public response as invalid root types.
  }
  return failure("INVALID_JSON", "Expected a JSON object.", 400);
}

export async function readFormWithLimit(req: NextRequest, maxBytes: number): Promise<ReadResult<FormData>> {
  const bytes = await readBytes(req, maxBytes);
  if (!bytes.ok) return bytes;
  try {
    const body = new Response(bytes.data, { headers: { "Content-Type": req.headers.get("content-type") ?? "" } });
    return { ok: true, data: await body.formData() };
  } catch {
    return failure("INVALID_FORM", "Invalid form data", 400);
  }
}
