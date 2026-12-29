import { expect, it } from "vitest";

import { moveById } from "./moveById";

const list = ["a", "b", "c", "d"].map((id) => ({ id }));
const ids = (xs: { id: string }[]) => xs.map((x) => x.id).join("");

it("moves an item to another one's place, in both directions", () => {
  expect(ids(moveById(list, "a", "c"))).toBe("bcad");
  expect(ids(moveById(list, "d", "b"))).toBe("adbc");
  expect(ids(list)).toBe("abcd");
});

it("leaves the list alone for unknown ids or no move", () => {
  expect(moveById(list, "a", "a")).toBe(list);
  expect(moveById(list, "x", "a")).toBe(list);
  expect(moveById(list, "a", "x")).toBe(list);
});
