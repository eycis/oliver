import test from "node:test";
import assert from "node:assert/strict";
import { commentPrefix, readComment } from "../src/commentAuthor.ts";

test("comments retain their own signature after a name change", () => {
  for (const author of ["Oliver", "Jíťa ❤️", "a".repeat(32)]) {
    const text = "Ahoj: jak se máš?";
    assert.deepEqual(readComment(commentPrefix(author) + text), { author, text });
  }
});
test("legacy signatures and anonymous comments", () => {
  for (const body of ["Jiří: Ahoj", "Jiří:\r\nAhoj"]) {
    assert.deepEqual(readComment(body), { author: "Jiří", text: "Ahoj" });
  }
  for (const text of ["Ahoj", "https://example.com", "V 10:30"]) {
    assert.deepEqual(readComment(commentPrefix("") + text), { author: null, text });
  }
});
