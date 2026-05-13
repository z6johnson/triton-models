"use client";

import { useCallback, useEffect, useState } from "react";

type Model = { id: string; owned_by: string; created: number | null };

type PingState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ok"; reply: string }
  | { status: "err"; detail: string };

export default function Page() {
  const [models, setModels] = useState<Model[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState("");
  const [prompt, setPrompt] = useState("ping");
  const [pings, setPings] = useState<Record<string, PingState>>({});

  const fetchModels = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/models", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || `HTTP ${res.status}`);
        setModels([]);
      } else {
        setModels(data.models ?? []);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchModels();
  }, [fetchModels]);

  const ping = async (modelId: string) => {
    setPings((p) => ({ ...p, [modelId]: { status: "loading" } }));
    try {
      const res = await fetch("/api/ping", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: modelId, prompt }),
      });
      const data = await res.json();
      if (!res.ok || data.ok === false) {
        const detail =
          data.error || data.detail || `HTTP ${data.status ?? res.status}`;
        setPings((p) => ({ ...p, [modelId]: { status: "err", detail } }));
      } else {
        setPings((p) => ({
          ...p,
          [modelId]: { status: "ok", reply: data.reply || "(empty response)" },
        }));
      }
    } catch (e) {
      setPings((p) => ({
        ...p,
        [modelId]: {
          status: "err",
          detail: e instanceof Error ? e.message : String(e),
        },
      }));
    }
  };

  const filtered = models.filter((m) =>
    m.id.toLowerCase().includes(filter.trim().toLowerCase()),
  );

  return (
    <main>
      <h1>UCSD TRITON AI — model probe</h1>
      <p className="subtitle">
        Discover which models your TRITON key can reach, and ping each one to
        confirm the hub will actually serve a request.
      </p>

      <div className="banner">
        Set <code>TRITON_API_KEY</code> (and optionally{" "}
        <code>TRITON_BASE_URL</code>) as Vercel environment variables. The key
        stays server-side; the browser never sees it.
      </div>

      {error && <div className="banner err">{error}</div>}

      <div className="toolbar">
        <button onClick={fetchModels} disabled={loading}>
          {loading ? "Loading…" : "Refresh models"}
        </button>
        <input
          type="text"
          placeholder="Filter model ids…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        <input
          type="text"
          placeholder="Ping prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />
      </div>

      {!loading && models.length > 0 && (
        <p className="muted">
          {filtered.length} of {models.length} model(s) shown.
        </p>
      )}

      {filtered.map((m) => {
        const state = pings[m.id] ?? { status: "idle" };
        return (
          <div key={m.id} className="card">
            <div className="card-row">
              <span className="model-id">{m.id}</span>
              <span className="muted">owned_by: {m.owned_by || "—"}</span>
              <button
                className="secondary"
                onClick={() => ping(m.id)}
                disabled={state.status === "loading"}
              >
                {state.status === "loading" ? "Pinging…" : "Ping"}
              </button>
            </div>
            {state.status === "ok" && (
              <div className="status ok">OK — {state.reply}</div>
            )}
            {state.status === "err" && (
              <div className="status err">{state.detail}</div>
            )}
          </div>
        );
      })}

      {!loading && models.length === 0 && !error && (
        <p className="muted">No models returned.</p>
      )}
    </main>
  );
}
