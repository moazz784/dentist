import { describe, expect, it } from "vitest";
import { createLocalDraftId } from "../localCaseDrafts";

describe("local case draft ids", () => {
  it("creates distinct local draft identifiers without calling them case ids", () => {
    const first = createLocalDraftId();
    const second = createLocalDraftId();

    expect(first).toMatch(/^draft-/);
    expect(second).toMatch(/^draft-/);
    expect(second).not.toBe(first);
  });
});
