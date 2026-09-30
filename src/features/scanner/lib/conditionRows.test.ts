import { describe, it, expect } from "vitest";

import { buildConditionRows } from "./conditionRows";
import type { ScanResultDomain } from "@/features/scanner/types/scanner";

function makeResult(overrides: Partial<ScanResultDomain> = {}): ScanResultDomain {
  return {
    id: 1,
    verdict: "ok",
    riskLevel: "safe",
    analysisText: "",
    triggeredConditions: [],
    ...overrides,
  };
}

const ALL = { celiac: true, diabetes: true, lactose: true };

describe("buildConditionRows", () => {
  it("marks every active condition ok when nothing was triggered", () => {
    const rows = buildConditionRows(makeResult(), ALL);
    expect(rows.map((r) => r.state)).toEqual(["ok", "ok", "ok"]);
    expect(rows[0]?.detail).toBe("Sin problemas detectados");
  });

  it("flags the triggered condition", () => {
    const rows = buildConditionRows(
      makeResult({
        verdict: "no",
        riskLevel: "contains",
        triggeredConditions: ["celiac"],
      }),
      ALL,
    );
    expect(rows.find((r) => r.key === "celiac")?.state).toBe("no");
  });

  it("returns no rows when the verdict is unknown", () => {
    const rows = buildConditionRows(
      makeResult({ verdict: "unknown", riskLevel: "unknown" }),
      ALL,
    );
    expect(rows).toEqual([]);
  });

  it("returns no rows when the risk level is unknown", () => {
    const rows = buildConditionRows(makeResult({ riskLevel: "unknown" }), ALL);
    expect(rows).toEqual([]);
  });
});
