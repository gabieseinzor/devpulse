import { describe, it, expect } from "vitest";
import { normalizeCveItem, useCveFeed } from "../composables/useCveFeed";

describe("normalizeCveItem", () => {
  it("keeps a valid entry", () => {
    const result = normalizeCveItem({
      id: "CVE-2026-10421",
      title: "Test",
      cvss: 9.8,
      stack: "Vue",
    });
    expect(result.id).toBe("CVE-2026-10421");
    expect(result.cvss).toBe(9.8);
  });

  it("rejects a malformed id", () => {
    const result = normalizeCveItem({ id: "CVE-2026-9", title: "Test" });
    expect(result).toBeNull();
  });

  it("sets cvss to 0 when the score is out of range", () => {
    const result = normalizeCveItem({
      id: "CVE-2026-10421",
      title: "Test",
      cvss: 42,
    });
    expect(result.cvss).toBe(0);
  });

  it("falls back to 'Autre' for an unknown stack", () => {
    const result = normalizeCveItem({
      id: "CVE-2026-10421",
      title: "Test",
      stack: "Java",
    });
    expect(result.stack).toBe("Autre");
  });
});

describe("useCveFeed", () => {
  it("filters by search text", () => {
    const { filteredCves, search } = useCveFeed();
    search.value = "service";
    expect(filteredCves.value.length).toBe(1);
  });

  it("combines search and severity", () => {
    const { filteredCves, search, severity } = useCveFeed();
    search.value = "service";
    severity.value = "Critique";
    expect(filteredCves.value.length).toBe(0);
  });

  it("counts critical CVE and updates when filters change", () => {
    const { criticalCount, search } = useCveFeed();
    expect(criticalCount.value).toBe(1);
    search.value = "zzz";
    expect(criticalCount.value).toBe(0);
  });
});
