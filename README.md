# TRITON AI Model Probe

A lightweight Next.js app for testing your **UCSD TRITON AI** API key against the
hub at `https://tritonai-api.ucsd.edu`. It lists the models your key can see
and lets you ping each one with a small chat completion to confirm it actually
responds (a model can show up in `/v1/models` but still reject your key).

The TRITON API key stays server-side as a Vercel environment variable — the
browser never sees it.

## Local development

```bash
cp .env.example .env.local
# edit .env.local and paste your TRITON_API_KEY
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy to Vercel

1. Push this repo to GitHub (or import directly).
2. Create a new Vercel project from the repo (framework auto-detects as Next.js).
3. Add environment variables in **Settings → Environment Variables**:
   - `TRITON_API_KEY` — your UCSD TRITON key
   - `TRITON_BASE_URL` — optional, defaults to `https://tritonai-api.ucsd.edu`
4. Deploy.

## How it works

- `GET /api/models` proxies to `${TRITON_BASE_URL}/v1/models` with your key in
  the `Authorization` header and returns the sorted list.
- `POST /api/ping` sends a tiny `chat.completions` request (`max_tokens=32`,
  `temperature=0`) to the chosen model and reports back success or the upstream
  error body.

Both routes run on the Node.js runtime so the API key is never bundled into
client code.
