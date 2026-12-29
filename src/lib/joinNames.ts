/** "Asha", "Asha and Ravi", "Asha, Ravi and Zoya". */
export function joinNames(names: string[]) {
  if (names.length < 2) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/** For a headline: past three names, "Asha, Ravi and 8 others". */
export const shortNames = (names: string[]) =>
  names.length > 3 ? `${names.slice(0, 2).join(", ")} and ${names.length - 2} others` : joinNames(names);
