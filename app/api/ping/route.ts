import { NextResponse } from "next/server";
import { TritonError, tritonFetch } from "@/lib/triton";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: { model?: string; prompt?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const model = body.model?.trim();
  if (!model) {
    return NextResponse.json({ error: "Missing 'model' in body" }, { status: 400 });
  }
  const prompt = body.prompt?.trim() || "ping";

  try {
    const upstream = await tritonFetch("/v1/chat/completions", {
      method: "POST",
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: prompt }],
        max_tokens: 32,
        temperature: 0,
      }),
    });
    const text = await upstream.text();
    if (!upstream.ok) {
      return NextResponse.json(
        { ok: false, status: upstream.status, error: text.slice(0, 2000) },
        { status: 200 },
      );
    }
    const json = JSON.parse(text) as {
      choices?: Array<{ message?: { content?: string } }>;
      usage?: unknown;
    };
    const reply = json.choices?.[0]?.message?.content ?? "";
    return NextResponse.json({ ok: true, reply, usage: json.usage ?? null });
  } catch (err) {
    if (err instanceof TritonError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status });
    }
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
