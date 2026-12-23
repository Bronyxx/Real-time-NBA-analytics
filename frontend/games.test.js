import test from "node:test";
import assert from "node:assert/strict";
import { shift, phase, label, getGames, name } from "./games.js";

test("calendar shifts cross year and leap day boundaries", () => {
  assert.equal(shift("2026-12-31", 1), "2027-01-01");
  assert.equal(shift("2024-03-01", -1), "2024-02-29");
});
test("final and postponed statuses override the live flag", () => {
  assert.equal(phase({ status: "Final/OT", isLive: true }), "Final");
  assert.equal(phase({ status: "Postponed", isLive: false }), "Other");
  assert.equal(phase({ status: "Halftime", isLive: true }), "Live");
});
test("tipoff timestamps use Eastern time and unknown teams retain their codes", () => {
  assert.equal(label({ status: "2026-12-23T00:30:00Z" }), "7:30 PM ET");
  assert.equal(name("SEA"), "SEA");
});
test("reads the gateway envelope and rejects an API failure", async (t) => {
  const mock = t.mock.method(globalThis, "fetch", async (url) => {
    assert.equal(url, "/api/users/players/games?date=2026-12-23&limit=100");
    return Response.json({ data: [{ id: 33 }], nextCursor: null });
  });
  assert.deepEqual(await getGames("2026-12-23"), [{ id: 33 }]);
  mock.mock.mockImplementation(async () => new Response(null, { status: 429 }));
  await assert.rejects(getGames("2026-12-23"), /Too many requests/);
});
