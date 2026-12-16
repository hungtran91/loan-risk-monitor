import { describe, expect, it } from "vitest";
import { DEFAULT_THEME, parseTheme } from "./theme";

describe("parseTheme", () => {
  it("keeps a stored light or dark choice", () => {
    expect(parseTheme("light")).toBe("light");
    expect(parseTheme("dark")).toBe("dark");
  });
  it("falls back to the default for anything else", () => {
    expect(parseTheme(null)).toBe(DEFAULT_THEME);
    expect(parseTheme("blue")).toBe(DEFAULT_THEME);
  });
});
