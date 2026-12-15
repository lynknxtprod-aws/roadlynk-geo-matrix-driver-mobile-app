import assert from "node:assert/strict";
import { test } from "node:test";

import { findPhotoUrl } from "./photoUrl.ts";

const origin = "http://localhost:3000";

test("reads the link from common upload responses", () => {
  assert.equal(findPhotoUrl({ urls: ["https://cdn.example/a.jpg"] }, origin), "https://cdn.example/a.jpg");
  assert.equal(findPhotoUrl({ success: true, data: [{ id: "x1", url: "https://cdn.example/b.jpg" }] }, origin), "https://cdn.example/b.jpg");
  assert.equal(findPhotoUrl({ data: { photos: [{ fileName: "c.jpg", location: "https://cdn.example/c.jpg" }] } }, origin), "https://cdn.example/c.jpg");
  assert.equal(findPhotoUrl(["https://cdn.example/d.jpg"], origin), "https://cdn.example/d.jpg");
});

test("makes a server path absolute", () => {
  assert.equal(findPhotoUrl({ data: { url: "/uploads/e.jpg" } }, origin), "http://localhost:3000/uploads/e.jpg");
});

test("returns null without a link", () => {
  assert.equal(findPhotoUrl({ success: true, message: "Uploaded" }, origin), null);
  assert.equal(findPhotoUrl(null, origin), null);
});
