import test from "node:test";
import assert from "node:assert/strict";
import { deliveryDelay, preparationDelay, pragueClock, inDeliveryWindow, deliverMessages } from "./delivery.mjs";
test("Prague window follows summer/winter and includes exact boundaries", () => {
  assert.deepEqual(pragueClock(new Date("2026-07-01T17:50:00Z")), {
    date: "2026-07-01",
    hour: 19,
    minute: 50,
  });
  assert.deepEqual(pragueClock(new Date("2026-12-01T18:50:00Z")), {
    date: "2026-12-01",
    hour: 19,
    minute: 50,
  });
  for (const [hour, minute, expected] of [
    [18, 59, false],
    [10, 17, false],
    [19, 0, false],
    [19, 49, false],
    [19, 50, true],
    [20, 0, true],
    [23, 22, true],
    [23, 59, true],
    [0, 0, false],
  ])
    assert.equal(inDeliveryWindow({ hour, minute }), expected);
});
test("prepare early, send at 19:50 or immediately if late, skip after midnight", () => {
  for (const date of ["2026-03-29T17:50:00Z", "2026-10-25T18:50:00Z"]) {
    const at = Date.parse(date);
    assert.equal(preparationDelay(new Date(at - 127 * 60000)), 125 * 60000);
    assert.equal(deliveryDelay(new Date(at - 1234)), 1234);
    assert.equal(deliveryDelay(new Date(at)), 0);
    assert.equal(preparationDelay(new Date(at + 3 * 3600000)), 0);
    assert.equal(deliveryDelay(new Date(at + 250 * 60000)), null);
  }
});
function fakeDatabase() {
  const deliveries = new Set(),
    removed = [];
  return {
    deliveries,
    removed,
    from(table) {
      const filters = {};
      return {
        select() {
          return this;
        },
        eq(k, v) {
          filters[k] = v;
          return this;
        },
        maybeSingle() {
          return { data: deliveries.has(filters.token_id) ? {} : null };
        },
        upsert(row) {
          deliveries.add(row.token_id);
          return { data: null };
        },
        delete() {
          return {
            eq: (_k, id) => {
              removed.push(id);
              return { data: null };
            },
          };
        },
      };
    },
  };
}
test("FCM retries only failed devices, removes expired tokens, force resends same message", async () => {
  const db = fakeDatabase(),
    calls = [];
  let fail = true;
  const messaging = {
    async send(payload) {
      calls.push(payload);
      if (payload.token === "expired")
        throw { code: "messaging/registration-token-not-registered" };
      if (payload.token === "retry" && fail)
        throw { code: "messaging/internal-error" };
    },
  };
  const args = {
    db,
    messaging,
    messages: [{ id: "m1" }],
    tokens: [
      { id: "a", token: "ok" },
      { id: "b", token: "retry" },
      { id: "c", token: "expired" },
    ],
  };
  assert.deepEqual(await deliverMessages(args), { sent: 1, failed: 1 });
  assert.deepEqual(db.removed, ["c"]);
  fail = false;
  assert.deepEqual(
    await deliverMessages({ ...args, tokens: args.tokens.slice(0, 2) }),
    { sent: 1, failed: 0 },
  );
  assert.equal(calls.filter((p) => p.token === "ok").length, 1);
  assert.deepEqual(
    await deliverMessages({ ...args, tokens: [args.tokens[0]], force: true }),
    { sent: 1, failed: 0 },
  );
  assert.equal(calls.at(-1).data.tag, "love-m1");
  assert.equal("notification" in calls[0], false);
});
