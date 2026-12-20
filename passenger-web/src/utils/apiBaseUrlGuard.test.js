import assert from "node:assert/strict";
import test from "node:test";
import { assertProductionApiBaseUrl } from "./apiBaseUrlGuard.js";

const build = (value) => () => assertProductionApiBaseUrl({ command: "build", mode: "production", value });

test("production build stops when VITE_API_BASE_URL is missing or blank", () => {
  assert.throws(build(undefined), /VITE_API_BASE_URL is not set/);
  assert.throws(build(""), /VITE_API_BASE_URL is not set/);
  assert.throws(build("   "), /VITE_API_BASE_URL is not set/);
});

test("production build accepts an https API address", () => {
  assert.doesNotThrow(build("https://safarix-api.onrender.com/api/v1"));
});

test("production build rejects plain http except for localhost", () => {
  assert.throws(build("http://safarix-api.onrender.com/api/v1"), /must use https/);
  assert.doesNotThrow(build("http://127.0.0.1:5000/api/v1"));
  assert.doesNotThrow(build("http://localhost:5000/api/v1"));
});

test("production build rejects values that are not full addresses", () => {
  assert.throws(build("safarix-api.onrender.com/api/v1"), /full address/);
  assert.throws(build("/api/v1"), /full address/);
});

test("development server and non-production modes are not affected", () => {
  assert.doesNotThrow(() => assertProductionApiBaseUrl({ command: "serve", mode: "development", value: "" }));
  assert.doesNotThrow(() => assertProductionApiBaseUrl({ command: "build", mode: "staging", value: "" }));
});
