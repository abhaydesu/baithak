/** "Asha", "Asha and Ravi", "Asha, Ravi and Zoya". */
export function joinNames(names: string[]) {
  if (names.length < 2) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}
