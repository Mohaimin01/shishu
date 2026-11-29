import { describe, it, expect } from "vitest";
import { familyClusters, familyOf, planDose, dayIndexNow, FAMILY_OF } from "./dose";

const concepts = [
  { id: "water", rank: 1 }, { id: "food", rank: 2 }, { id: "house", rank: 3 },
  { id: "dog", rank: 4 }, { id: "red", rank: 5 },
];

describe("familyClusters", () => {
  it("groups the 14 bundled languages into families, first-use order", () => {
    const cs = familyClusters(["bn", "es", "hi", "en", "ur", "pt"]);
    expect(cs.map((c) => c.family)).toEqual(["indic", "romance", "germanic"]);
    expect(cs[0].langs).toEqual(["bn", "hi", "ur"]);
    expect(cs[1].langs).toEqual(["es", "pt"]);
    expect(cs[2].langs).toEqual(["en"]);
  });
  it("keeps every language in a family of its own when all are siblings", () => {
    expect(familyClusters(["bn", "hi", "ur"])).toEqual([{ family: "indic", langs: ["bn", "hi", "ur"] }]);
  });
  it("unknown or custom languages land in 'other'", () => {
    expect(familyOf("tlh")).toBe("other");
    expect(familyClusters(["xx", "yy"])).toEqual([{ family: "other", langs: ["xx", "yy"] }]);
  });
  it("covers exactly the 14 bundled languages", () => {
    expect(Object.keys(FAMILY_OF).sort()).toEqual(
      ["ar","bn","de","en","es","fr","hi","id","ja","pt","ru","tr","ur","zh"].sort(),
    );
  });
});

describe("planDose", () => {
  it("picks the next unlearned meanings by rank", () => {
    const plan = planDose(concepts, new Set(["water", "food"]), ["bn", "es"], 2);
    expect(plan.items).toEqual([
      { conceptId: "house", rank: 3 }, { conceptId: "dog", rank: 4 },
    ]);
  });
  it("respects perDay = 0 and empty language lists", () => {
    expect(planDose(concepts, new Set(), [], 3).items.map((i) => i.conceptId)).toEqual(["water", "food", "house"]);
    expect(planDose(concepts, new Set(), ["bn"], 0).items).toEqual([]);
    expect(planDose(concepts, new Set(), [], 3).focus).toBeNull();
  });
  it("rotates the focus family one family per day", () => {
    const langs = ["bn", "hi", "es", "pt", "zh"];
    const day0 = planDose(concepts, new Set(), langs, 1, 0);
    const day1 = planDose(concepts, new Set(), langs, 1, 1);
    const day3 = planDose(concepts, new Set(), langs, 1, 3);
    expect(day0.focus?.family).toBe("indic");
    expect(day1.focus?.family).toBe("romance");
    expect(day3.focus?.family).toBe("indic");
    expect(planDose(concepts, new Set(), langs, 1, 2).focus?.family).toBe("sinitic");
  });
  it("plan is pure — same inputs, same plan", () => {
    const a = planDose(concepts, new Set(["dog"]), ["en", "de"], 5, 7);
    const b = planDose(concepts, new Set(["dog"]), ["en", "de"], 5, 7);
    expect(a).toEqual(b);
  });
});

describe("dayIndexNow", () => {
  it("advances one per UTC-day and is a whole number", () => {
    expect(dayIndexNow(0)).toBe(0);
    expect(dayIndexNow(86_400_000)).toBe(1);
    expect(Number.isInteger(dayIndexNow(123_456_789))).toBe(true);
  });
});
