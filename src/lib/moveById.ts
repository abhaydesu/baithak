/** Moves the item with `id` to where `overId` sits, shifting the rest along. */
export function moveById<T extends { id: string }>(items: T[], id: string, overId: string): T[] {
  const from = items.findIndex((x) => x.id === id);
  const to = items.findIndex((x) => x.id === overId);
  if (from < 0 || to < 0 || from === to) return items;
  const out = [...items];
  const [moved] = out.splice(from, 1);
  out.splice(to, 0, moved);
  return out;
}
