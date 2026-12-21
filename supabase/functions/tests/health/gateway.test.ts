// Slice 0 Edge Function layer (S0-FR-020, S0-FR-021, DL-45): calls the function through the local
// Supabase gateway, the same path the app uses. Never points at the dev project.
//
// Needs a running local Supabase. `npm run fn:test` (scripts/fn-test.sh) sets the two variables
// below from `supabase status`; no key is ever written in the repo.
import { assertEquals } from '@std/assert';

const url = Deno.env.get('SUPABASE_URL');
const anonKey = Deno.env.get('SUPABASE_ANON_KEY');

if (!url || !anonKey) {
  throw new Error('SUPABASE_URL and SUPABASE_ANON_KEY are required. Run `npm run fn:test`.');
}

// Safety: these tests must only ever talk to a local stack.
const host = new URL(url).hostname;
if (host !== '127.0.0.1' && host !== 'localhost') {
  throw new Error(`Refusing to run against a non-local Supabase URL (${host}).`);
}

Deno.test('the gateway serves GET /functions/v1/health', async () => {
  const res = await fetch(`${url}/functions/v1/health`, {
    headers: { authorization: `Bearer ${anonKey}` },
  });

  assertEquals(res.status, 200);
  assertEquals(await res.json(), { ok: true });
});

Deno.test('the gateway rejects a call with no key', async () => {
  const res = await fetch(`${url}/functions/v1/health`);
  await res.body?.cancel();

  assertEquals(res.status, 401);
});
