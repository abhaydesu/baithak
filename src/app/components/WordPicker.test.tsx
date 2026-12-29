import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import WordPicker from "./WordPicker";

afterEach(cleanup);

const packs = [
  { title: "Easy", items: [{ text: "Sholay", detail: "Two friends" }, { text: "Don", detail: "Eleven countries" }] },
  { title: "Hard", items: [{ text: "Swades", detail: "NASA" }] },
];
const word = () => document.querySelector(".picker-word")!.textContent;

describe("WordPicker", () => {
  it("goes through everything before repeating, and never repeats twice running", () => {
    render(<WordPicker packs={packs} noun="movie" />);
    fireEvent.click(screen.getByText("Pick a movie"));
    const seen = [word()];
    for (let i = 0; i < 2; i++) {
      fireEvent.click(screen.getByText("Another movie"));
      seen.push(word());
    }
    expect(new Set(seen).size).toBe(3);
    fireEvent.click(screen.getByText("Another movie"));
    expect(word()).not.toBe(seen[2]);
  });

  it("keeps the hint hidden until asked, and copes with a pack of one", () => {
    render(<WordPicker packs={packs} noun="movie" detailLabel="Hint" />);
    fireEvent.change(screen.getByLabelText("Choose a pack"), { target: { value: "1" } });
    expect(word()).toBe("Swades");
    expect(screen.queryByText("Hint: NASA")).toBeNull();
    fireEvent.click(screen.getByText("Show hint"));
    expect(screen.getByText("Hint: NASA")).toBeTruthy();
    fireEvent.click(screen.getByText("Another movie"));
    expect(word()).toBe("Swades");
  });
});
