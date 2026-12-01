import { describe, expect, it } from "vitest";

import {
  RENEE_SESSION_PARTICIPANTS,
  participantsAdmins,
  participantsBlocked,
  participantsReadyForProvision,
} from "../../scripts/renee-deelnemers-14-dec-data";

describe("renee session participants fixture (go-live locked)", () => {
  it("has Renée and Sahar as ready admins with emails", () => {
    const renee = RENEE_SESSION_PARTICIPANTS.find((p) => p.name === "Renée Rutten");
    const sahar = RENEE_SESSION_PARTICIPANTS.find((p) => p.name === "Sahar Mokamel");
    expect(renee).toMatchObject({
      email: "r.rutten@wijzer-oirschot.nl",
      role: "admin",
      status: "ready",
    });
    expect(sahar).toMatchObject({
      email: "sahar.mokamel@levgroep.nl",
      role: "admin",
      status: "ready",
    });
  });

  it("marks Ron and Ronald as ready org admins", () => {
    const ron = RENEE_SESSION_PARTICIPANTS.find((p) => p.name === "Ron Krielen");
    const ronald = RENEE_SESSION_PARTICIPANTS.find((p) => p.name === "Ronald van Litsenburg");
    expect(ron).toMatchObject({ role: "admin", status: "ready" });
    expect(ronald).toMatchObject({ role: "admin", status: "ready" });
  });

  it("exposes four admins and no blocked rows with missing email", () => {
    expect(participantsAdmins()).toHaveLength(4);
    expect(participantsBlocked()).toHaveLength(0);
    expect(participantsReadyForProvision().every((p) => Boolean(p.email))).toBe(true);
  });
});
