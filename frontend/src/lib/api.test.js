import { publicApi } from "./api";

jest.mock("./supabaseClient", () => ({
  supabase: { auth: { getSession: async () => ({ data: { session: null } }) } },
}));

// Fake transport: answers every request with the given body and content type.
const respondWith = (data, contentType) => async (config) => ({
  data,
  status: 200,
  statusText: "OK",
  headers: { "content-type": contentType },
  config,
  request: {},
});

// Load a fresh copy of api.js with REACT_APP_BACKEND_URL set to `value`.
function loadApiWithBackendUrl(value) {
  const saved = process.env.REACT_APP_BACKEND_URL;
  if (value === undefined) delete process.env.REACT_APP_BACKEND_URL;
  else process.env.REACT_APP_BACKEND_URL = value;
  let mod;
  jest.isolateModules(() => {
    mod = require("./api");
  });
  if (saved === undefined) delete process.env.REACT_APP_BACKEND_URL;
  else process.env.REACT_APP_BACKEND_URL = saved;
  return mod;
}

test("uses same-origin /api when REACT_APP_BACKEND_URL is not set", () => {
  expect(loadApiWithBackendUrl(undefined).publicApi.defaults.baseURL).toBe("/api");
});

test("uses REACT_APP_BACKEND_URL when set, without a double slash", () => {
  expect(loadApiWithBackendUrl("https://api.example.com/").publicApi.defaults.baseURL).toBe(
    "https://api.example.com/api"
  );
});

test("rejects an HTML page returned in place of JSON", async () => {
  const html = "<!doctype html><html><body>app</body></html>";
  await expect(
    publicApi.get("/quizzes", { adapter: respondWith(html, "text/html; charset=utf-8") })
  ).rejects.toThrow(/did not return JSON/);
});

test("passes JSON responses through unchanged", async () => {
  const quizzes = [{ id: "q1", title: "Rotation basics" }];
  const { data } = await publicApi.get("/quizzes", {
    adapter: respondWith(quizzes, "application/json"),
  });
  expect(data).toEqual(quizzes);
});
