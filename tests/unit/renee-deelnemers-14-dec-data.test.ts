import { describe, expect, it } from "vitest";

import {
  RENEE_SESSION_PARTICIPANTS,
  participantsBlocked,
  participantsReadyForProvision,
} from "../../scripts/renee-deelnemers-14-dec-data";

describe("renee session participants fixture", () => {
  it("marks Sahar and Renée blocked without inventing emails", () => {
    const blocked = participantsBlocked();
    const names = blocked.map((p) => p.name);
    expect(names).toEqual(expect.arrayContaining(["Sahar Mokamel", "Renée Rutten"]));
    expect(blocked.every((p) => !p.email)).toBe(true);
  });

  it("keeps Ron/Ronald as needs_decision with provisional mapping notes", () => {
    const ron = RENEE_SESSION_PARTICIPANTS.find((p) => p.name === "Ron Krielen");
    const ronald = RENEE_SESSION_PARTICIPANTS.find((p) => p.name === "Ronald van Litsenburg");
    expect(ron).toMatchObject({
      status: "needs_decision",
      teamName: "LEV-groep centraal",
      email: "ron.krielen@levgroep.nl",
    });
    expect(ronald).toMatchObject({
      status: "needs_decision",
      role: "admin",
      teamName: null,
      email: "ronald.vanlitsenburg@levgroep.nl",
    });
  });

  it("exposes ready+provisional rows for provision helper (still require email)", () => {
    const readyish = participantsReadyForProvision();
    expect(readyish.every((p) => Boolean(p.email))).toBe(true);
    expect(readyish.some((p) => p.name === "Sahar Mokamel")).toBe(false);
  });
});
