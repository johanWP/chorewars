// Jest has no native SQLite, so the key-value store is kept in memory. Jest uses this automatically.
const values = new Map<string, string>();

export default {
  getItemSync: (key: string): string | null => values.get(key) ?? null,
  setItemSync: (key: string, value: string): void => {
    values.set(key, value);
  },
  clearSync: (): void => {
    values.clear();
  },
};
