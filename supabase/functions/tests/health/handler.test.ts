// Slice 0 Edge Function layer (S0-FR-020, DL-45): calls the handler directly, no server needed.
import { assertEquals } from '@std/assert';

import EdgeFunction from '../../health/index.ts';

Deno.test('GET returns 200 and {"ok":true}', async () => {
  const res = await EdgeFunction.fetch(new Request('http://localhost/health'));

  assertEquals(res.status, 200);
  assertEquals(res.headers.get('content-type'), 'application/json');
  assertEquals(await res.json(), { ok: true });
});

Deno.test('any other method returns 405 and {"ok":false}', async () => {
  for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
    const res = await EdgeFunction.fetch(new Request('http://localhost/health', { method }));

    assertEquals(res.status, 405, `${method} should be rejected`);
    assertEquals(res.headers.get('allow'), 'GET');
    assertEquals(await res.json(), { ok: false });
  }
});
