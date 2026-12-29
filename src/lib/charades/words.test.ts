import { describe, expect, it } from "vitest";

import { STORAGE_KEYS } from "@/lib/storageKeys";
import { useCharades } from "@/store/charadesStore";
import { charadesCategories, normalize, withNewCategories } from "./words";

describe("charades word bank", () => {
  it("has plenty at every level, with no repeats", () => {
    const all = charadesCategories.flatMap((c) => Object.values(c.words).flat().map(normalize));
    expect(all.filter((w, i) => all.indexOf(w) !== i)).toEqual([]);
    expect(all.length).toBeGreaterThan(700);
    for (const c of charadesCategories.filter((c) => c.id !== "south")) {
      for (const level of Object.values(c.words)) expect(level.length).toBeGreaterThanOrEqual(10);
    }
  });
});

describe("new categories in saved settings", () => {
  const older = ["bollywood", "hollywood", "south", "filmy", "songs", "tv", "people", "actions", "desi", "animals", "cricket"];

  it("turns them on only for someone who had everything on", () => {
    expect(withNewCategories([...older, "custom"])).toEqual([...older, "custom", "jobs", "situations", "things"]);
    expect(withNewCategories(["bollywood", "songs"])).toEqual(["bollywood", "songs"]);
  });

  it("upgrades an old Charades save", async () => {
    const settings = { ...useCharades.getState().settings, categories: older, roundSeconds: 90 };
    localStorage.setItem(STORAGE_KEYS.charades, JSON.stringify({ version: 1, state: { settings } }));
    await useCharades.persist.rehydrate();
    expect(useCharades.getState().settings.categories).toContain("situations");
    expect(useCharades.getState().settings.roundSeconds).toBe(90);
  });
});
