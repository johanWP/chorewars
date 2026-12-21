// Slice 0 (JOH-157): a trivial function so the Edge Function test layer has something to test.
// No product behavior, no database access, no secrets. Contract: specs/001-slice-0-foundations/
// contracts/health-function.md

function json(body: { ok: boolean }, status: number, headers: HeadersInit = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', ...headers },
  });
}

export function handler(req: Request): Response {
  if (req.method !== 'GET') {
    return json({ ok: false }, 405, { allow: 'GET' });
  }
  return json({ ok: true }, 200);
}

// `{ fetch }` is Supabase's documented shape, so tests can call the handler without starting a server.
export default { fetch: handler };
