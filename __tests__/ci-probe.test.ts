// Deliberate failure for the CI gate check (JOH-158 T032). Never merge.
test('deliberate unit failure', () => {
  expect(1).toBe(2);
});
