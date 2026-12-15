import { test } from "node:test";
import assert from "node:assert/strict";
import { CONNECTION_OPTIONS, emptyAccountDetails, parseAccountDetails } from "./account-details";

const valid = { ...emptyAccountDetails, connection_to_genocide: "Survivor", age: "42", current_location: "Kigali, Rwanda" };

test("welcome details accept a private optional perpetrator self-description", () => {
  const result = parseAccountDetails({ ...valid, connection_to_genocide: "Perpetrator of genocide" });
  assert.ok(CONNECTION_OPTIONS.includes("Perpetrator of genocide"));
  assert.ok("data" in result && result.data);
  assert.equal(result.data.connection_to_genocide, "Perpetrator of genocide");
});

test("welcome details require age and current location", () => {
  assert.ok("error" in parseAccountDetails({ ...valid, age: "" }));
  assert.ok("error" in parseAccountDetails({ ...valid, current_location: "" }));
});

test("welcome details reject ages above 120 and invalid telephone characters", () => {
  assert.ok("error" in parseAccountDetails({ ...valid, age: "121" }));
  assert.ok("error" in parseAccountDetails({ ...valid, phone: "+250 abc" }));
});
