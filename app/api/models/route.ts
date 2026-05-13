import { NextResponse } from "next/server";
import { TritonError, tritonFetch } from "@/lib/triton";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const upstream = await tritonFetch("/v1/models");
    const text = await upstream.text();
    if (!upstream.ok) {
      return NextResponse.json(
        { error: `Upstream ${upstream.status}`, detail: text.slice(0, 2000) },
        { status: upstream.status },
      );
    }
    const data = JSON.parse(text) as {
      data?: Array<{ id: string; owned_by?: string; created?: number }>;
    };
    const models = (data.data ?? [])
      .map((m) => ({ id: m.id, owned_by: m.owned_by ?? "", created: m.created ?? null }))
      .sort((a, b) => a.id.localeCompare(b.id));
    return NextResponse.json({ models });
  } catch (err) {
    if (err instanceof TritonError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
