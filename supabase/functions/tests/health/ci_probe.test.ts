// Deliberate failure for the CI gate check (JOH-158 T032). Never merge.
import { assertEquals } from '@std/assert';

Deno.test('deliberate edge function failure', () => {
  assertEquals(1, 2);
});
