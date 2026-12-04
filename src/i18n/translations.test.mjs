import assert from "node:assert/strict";
import { test } from "node:test";

import { localizeKnownText, translate } from "./translations.ts";

test("provides Tamil and English labels with dynamic text", () => {
  assert.equal(translate("ta", "login.title"), "உள்நுழைக");
  assert.equal(translate("en", "login.title"), "Sign in");
  assert.equal(translate("ta", "home.welcome", { name: "Manoj" }), "வணக்கம், Manoj");
  assert.equal(
    translate("ta", "bag.truck", { number: "TN30CH0818" }),
    "லாரி TN30CH0818",
  );
  assert.equal(
    localizeKnownText("Welcome, Manoj", "ta"),
    "வணக்கம், Manoj",
  );
});
